// 骨骼与建模：14 个关节参数 -> 正向运动学 -> 剪影绘制
// 角度约定：0 = 垂直向下，正值 = 朝前。e / k 是肘、膝的弯曲量。
const BONE = { tor: 25, neck: 4, head: 8, ua: 14, la: 14, ul: 18.5, ll: 18.5 };
// 体格：胸、腰、胯、大腿、膝、踝、上臂、肘、腕的半宽
const BODY = { ch: 6, wa: 3.9, hi: 4.3, th: 4.4, kn: 3, an: 1.9, up: 3.4, el: 2.5, wr: 2.1 };
const boneOf = look => look.bone || BONE;
const P0 = { x: 0, y: 0, rot: 0, to: .08, hd: 0, aF: .35, eF: .5, aB: -.3, eB: .7, lF: .3, kF: .3, lB: -.3, kB: .25, w: 1.2, s: 0, tw: 0, g: 1,
  // 来自 3D 动作数据的部分：脊柱弯曲 bn、躯干和各节四肢的透视长度、武器透视长度；pl 是踩地时要扣掉的重心偏移
  bn: 0, ts: 1, a1: 1, a2: 1, b1: 1, b2: 1, l1: 1, l2: 1, m1: 1, m2: 1, wf: 1, pl: .8, pF: 0, pB: 0, pw: 0 }; // pF、pB 是脚掌角度，pw 表示是否采用
const PK = Object.keys(P0);
const pose = o => Object.assign({}, P0, o);
const seq = (...ks) => ks.map(([t, o, e]) => [t, pose(o), e]);
const ease = t => 1 - (1 - t) * (1 - t) * (1 - t);
// 每段关键帧的节奏：默认缓入缓出；hit 先慢后爆发并略微冲过头；out 快出慢停；in 越来越快
const EASE = {
  io: t => t * t * (3 - 2 * t), out: ease, in: t => t * t, lin: t => t,
  hit: t => t < .78 ? 1.05 * Math.pow(t / .78, 2.3) : 1.05 - .05 * EASE.io((t - .78) / .22)
};

// 手写关键帧取样，只在启动时烘焙用
function sampleKeys(clip, u, out) {
  let i = 0; while (i < clip.length - 2 && u > clip[i + 1][0]) i++;
  const a = clip[i], b = clip[Math.min(i + 1, clip.length - 1)];
  const q = b[0] === a[0] ? 1 : EASE[b[2] || 'io'](clamp((u - a[0]) / (b[0] - a[0]), 0, 1));
  for (const k of PK) out[k] = lerp(a[1][k], b[1][k], q);
  return out;
}
// 战斗中用的取样：每个动作都是 180 帧连续姿势，帧与帧之间再插值
const FRAMES = 180;
function sample(clip, u, out) {
  const n = PK.length, x = clamp(u, 0, 1) * (FRAMES - 1), i = Math.min(FRAMES - 2, x | 0), q = x - i, o = i * n;
  for (let k = 0; k < n; k++) { const a = clip[o + k]; out[PK[k]] = a + (clip[o + n + k] - a) * q; }
  return out;
}

function solve(p, len, j, B = BONE) {
  const S = Math.sin, C = Math.cos;
  const set = (n, x, y) => { const o = j[n] || (j[n] = { x: 0, y: 0 }); o.x = x; o.y = y; return o; };
  const hip = set('hip', 0, 0), sh = set('sh', B.tor * p.ts * S(p.to), -B.tor * p.ts * C(p.to)), ua = B.ua * p.a1, la = B.la * p.a2, ub = B.ua * p.b1, lb = B.la * p.b2, uf = B.ul * p.l1, lf = B.ll * p.l2, um = B.ul * p.m1, lm = B.ll * p.m2; len *= p.wf;
  const ha = p.to * .6 + p.hd, hl = B.neck + B.head * .9;
  // tw 是腰部旋转：正值前肩送出、后肩拉回，蓄力时反过来
  const nx = C(p.to), ny = S(p.to), br = (B.br || 0) + p.tw * 5, sF = set('sF', sh.x + nx * br, sh.y + ny * br), sB = set('sB', sh.x - nx * br, sh.y - ny * br);
  set('head', sh.x + hl * S(ha) + nx * (B.hx || 0), sh.y - hl * C(ha) + ny * (B.hx || 0));
  let e = set('eF', sF.x + ua * S(p.aF), sF.y + ua * C(p.aF));
  const hF = set('hF', e.x + la * S(p.aF + p.eF), e.y + la * C(p.aF + p.eF));
  e = set('eB', sB.x + ub * S(p.aB), sB.y + ub * C(p.aB));
  set('hB', e.x + lb * S(p.aB + p.eB), e.y + lb * C(p.aB + p.eB));
  e = set('kF', uf * S(p.lF), uf * C(p.lF)); set('fF', e.x + lf * S(p.lF - p.kF), e.y + lf * C(p.lF - p.kF));
  e = set('kB', um * S(p.lB), um * C(p.lB)); set('fB', e.x + lm * S(p.lB - p.kB), e.y + lm * C(p.lB - p.kB));
  set('tip', hF.x + len * S(p.w), hF.y + len * C(p.w));
  set('mid', hF.x + len * .35 * S(p.w), hF.y + len * .35 * C(p.w));
  const c = C(p.rot), s = S(p.rot);
  if (p.rot) for (const n in j) { const q = j[n], x = q.x; q.x = x * c - q.y * s; q.y = x * s + q.y * c; }
  // 自动落地：最低的关节永远踩在地面上，所以姿势怎么写脚都不会穿地
  const m = Math.max(j.fF.y, j.fB.y, j.kF.y, j.kB.y, hip.y + 5, j.head.y + B.head, j.sh.y + 5);
  for (const n in j) { j[n].x += p.x; j[n].y -= m + p.y; }
  return j;
}
// 两节骨骼 IK，用来把脚踩在固定位置（膝盖总是朝前弯）
function legIK(j, kn, ft, tx, ty, B = BONE) {
  const h = j.hip; let dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy); const mx = B.ul + B.ll - .2;
  if (d > mx) { tx = h.x + Math.sign(dx) * Math.sqrt(Math.max(0, mx * mx - dy * dy)); dx = tx - h.x; d = Math.min(mx, Math.hypot(dx, dy)); } d = Math.max(d, 8);
  const a = Math.acos(clamp((d * d + B.ul * B.ul - B.ll * B.ll) / (2 * d * B.ul), -1, 1)), b = Math.atan2(dy, dx) - a;
  j[kn].x = h.x + Math.cos(b) * B.ul; j[kn].y = h.y + Math.sin(b) * B.ul; j[ft].x = tx; j[ft].y = ty; return tx;
}
// 双手武器：后手用 IK 去抓柄
function ik(j, t, bend, B = BONE) {
  const sh = j.sB, dx = t.x - sh.x, dy = t.y - sh.y, d = clamp(Math.hypot(dx, dy), 4, B.ua + B.la - .1);
  const a = Math.acos(clamp((d * d + B.ua * B.ua - B.la * B.la) / (2 * d * B.ua), -1, 1)), b = Math.atan2(dy, dx) + a * bend;
  j.eB.x = sh.x + Math.cos(b) * B.ua; j.eB.y = sh.y + Math.sin(b) * B.ua;
  const g = Math.atan2(t.y - j.eB.y, t.x - j.eB.x); j.hB.x = j.eB.x + Math.cos(g) * B.la; j.hB.y = j.eB.y + Math.sin(g) * B.la;
}

// 立体转身：给每个关节补上左右方向的厚度，绕身体中轴真正转一圈再投影回画面
// 四肢和武器按透视变短，头、躯干和四肢的粗细不变；镜头略带俯视，所以朝外的低一点、朝里的高一点
const TILT = .2;
function turn3D(j, p, th, look) {
  const q = Object.assign({}, p), c = Math.cos(th), s = Math.sin(th), H = WEAPON[look.wp], two = H.two && p.g > .5, W = (look.body ? look.body.ch : 5) + 1.8, D = {};
  if (two) ik(j, { x: j.hF.x - 6 * Math.sin(p.w - p.rot), y: j.hF.y - 6 * Math.cos(p.w - p.rot) }, -1, boneOf(look));
  const Z = { sF: W, sB: -W, eF: two ? W * .8 : W + 4, eB: two ? -W * .8 : -W - 4, hF: two ? 0 : W + 3, hB: two ? 0 : -W - 3, kF: 4, fF: 5.5, kB: -4, fB: -5.5 }; Z.tip = Z.mid = Z.hF; const ox = j.hip.x;
  for (const n in j) { const o = j[n], x = o.x - ox, z = Z[n] || 0, d = D[n] = x * s + z * c; o.x = ox + x * c - z * s; o.y += d * TILT; }
  const ang = (a, b) => Math.atan2(b.x - a.x, b.y - a.y) + p.rot;
  q.w = ang(j.hF, j.tip); q.wf = Math.max(.1, Math.hypot(j.tip.x - j.hF.x, j.tip.y - j.hF.y) / H.len); q.aB = ang(j.eB, j.hB); q.eB = 0; if (two) q.g = 0;
  q.to = Math.atan2(j.sh.x - j.hip.x, j.hip.y - j.sh.y) - p.rot; q.bn = p.bn * c; q.hd = p.hd * c; q.pw = 0; q.tc = Math.abs(c) < .4 ? .4 * (Math.sign(c) || 1) : c; q.th = th; q.wb = D.tip < 0; return q;
}
function cap(c, a, b, r1, r2) { // 粗细渐变的肢体
  const t = Math.atan2(b.y - a.y, b.x - a.x), h = Math.PI / 2;
  c.moveTo(a.x + Math.cos(t + h) * r1, a.y + Math.sin(t + h) * r1);
  c.arc(a.x, a.y, r1, t + h, t + h * 3); c.arc(b.x, b.y, r2, t - h, t + h); c.closePath();
}
// 一条连续的肢体：关节处走曲线，粗细像肌肉一样渐变，不再是两截拼起来
function ribbon(c, q) {
  const n = q.length, nr = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }), h = Math.PI / 2;
  const t0 = Math.atan2(nr[0][1], nr[0][0]), t1 = Math.atan2(nr[n - 1][1], nr[n - 1][0]);
  c.moveTo(q[0][0] + nr[0][1] * q[0][2], q[0][1] - nr[0][0] * q[0][2]);
  // 边缘用中点曲线相连，放大看也没有折角
  const side = (s, i) => [q[i][0] + s * nr[i][1] * q[i][2], q[i][1] - s * nr[i][0] * q[i][2]], curve = (s, a, b, d) => { for (let i = a; i !== b; i += d) { const u = side(s, i), v = side(s, i + d), e = i + d === b; c.quadraticCurveTo(u[0], u[1], (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); if (e) c.lineTo(v[0], v[1]); } };
  curve(1, 0, n - 1, 1);
  c.arc(q[n - 1][0], q[n - 1][1], q[n - 1][2], t1 - h, t1 + h);
  curve(-1, n - 1, 0, -1);
  c.arc(q[0][0], q[0][1], q[0][2], t0 + h, t0 + h * 3); c.closePath();
}
function limb(c, a, m, b, ra, rm, rb) {
  const L = (p, q, t) => [lerp(p.x, q.x, t), lerp(p.y, q.y, t)], p = L(a, m, .66), q = L(m, b, .34), z = t => [0, 1].map(i => { const k = i ? m.y : m.x; return (1 - t) * (1 - t) * p[i] + 2 * (1 - t) * t * k + t * t * q[i]; });
  ribbon(c, [[a.x, a.y, ra], [...L(a, m, .36), ra * .97], [...p, lerp(ra, rm, .72)], [...z(.3), rm * 1.02], [...z(.7), rm], [...q, rm * 1.06], [...L(m, b, .62), lerp(rm, rb, .5)], [b.x, b.y, rb]]);
}
function blob(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
function poly(c, ...p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }

// 武器：沿 +x 方向画，原点在握把
const INK = '#0a080d';
const WEAPON = {
  // 样版图的武器都是纯黑，外面只留一圈很淡的纸色，叠在身体前面才分得清
  gsword: { len: 40, two: 1, d(c, k, look) { if (look && look.mail) return generalBlade(c, k); edge(c, k, () => { c.moveTo(-8, -1.3); c.lineTo(3.6, -1.3); c.lineTo(3.2, -6.4); c.lineTo(5.8, -6.6); c.lineTo(6.4, -3.3); c.lineTo(36, -3.5); c.lineTo(44, 1.4); c.lineTo(36, 3.7); c.lineTo(6.4, 3.4); c.lineTo(6, 6.6); c.lineTo(3.4, 6.5); c.lineTo(3.6, 1.3); c.lineTo(-8, 1.3); c.lineTo(-9.4, 0); }); } },
  // 霜鸣：银白直剑，墨黑剑柄，剑脊一线淡青
  jian: { len: 46, d(c, k, look) {
    if (look && look.robe) return moonBlade(c, k); if (look && look.dragon) return dragonBlade(c, k, look.dragon);
    const s = k[7] === 'S', B = () => { c.beginPath(); c.moveTo(4, -1.9); c.lineTo(43, -1.5); c.lineTo(50, 0); c.lineTo(43, 1.5); c.lineTo(4, 1.9); c.closePath(); }, H = () => { c.beginPath(); c.moveTo(-10, -1.2); c.lineTo(3, -1.3); c.lineTo(3.2, -4.4); c.lineTo(5.6, -3.4); c.lineTo(5.6, 3.4); c.lineTo(3.2, 4.4); c.lineTo(3, 1.3); c.lineTo(-10, 1.2); c.closePath(); };
    if (s) { c.fillStyle = k.slice(0, 7); B(); c.fill(); H(); c.fill(); return; }
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5; B(); c.stroke(); c.fillStyle = '#f4f8f8'; c.fill(); c.strokeStyle = '#86c9c9'; c.lineWidth = .9; c.beginPath(); c.moveTo(6, .2); c.lineTo(44, .2); c.stroke();
    c.strokeStyle = PAPER; c.lineWidth = 1; H(); c.stroke(); c.fillStyle = INK; c.fill(); c.strokeStyle = '#9ed6d3'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-13, 3.4); c.moveTo(-10, 0); c.lineTo(-14.4, 1.2); c.stroke();
  } },
  // 凌霄的长剑：银白剑身，深铜护手，缠红柄
  long: { len: 48, two: 1, d(c, k, look) { if (look && look.dragon) return dragonBlade(c, k, look.dragon); lingBlade(c, k); } },
  bow: { len: 6, d() { } },
fist: { len: 8, both: 1, d() { } },
  dagger: { len: 25, both: 1, d(c, k, look) { if (look && look.shade) return dye(look.shade, () => shadeBlade(c, k, look.shade === 'oni')); edge(c, k, () => { c.moveTo(-5, -1.3); c.lineTo(2.6, -1.3); c.lineTo(2.4, -3.6); c.lineTo(4.4, -3.6); c.lineTo(4.6, -1.8); c.quadraticCurveTo(17, -3.4, 27, 4.6); c.quadraticCurveTo(15, 2.2, 4.6, 2); c.lineTo(4.4, 3.8); c.lineTo(2.4, 3.8); c.lineTo(2.6, 1.3); c.lineTo(-5, 1.3); }); } },
  club: { len: 30, d(c) { c.fillStyle = INK; poly(c, -5, -1.5, 12, -2, 30, -6, 34, 0, 30, 6, 12, 2, -5, 1.5); poly(c, 20, -4, 23, -10, 26, -5); poly(c, 20, 4, 23, 10, 26, 5); } },
  spear: { len: 58, two: 1, d(c, k) { c.fillStyle = INK; c.fillRect(-30, -1.3, 78, 2.6); poly(c, 44, -5, 62, 0, 44, 5, 48, 0); c.fillStyle = k; poly(c, 47, .6, 62, 0, 45, 4.6); } },
  ebow: { len: 6, d() { } },
  sshield: { len: 26, d(c) { c.fillStyle = INK; c.fillRect(-4, -1.4, 10, 2.8); poly(c, 6, -2.6, 26, -2, 30, 0, 26, 2, 6, 2.6); } },
  claw: { len: 14, both: 1, d(c) { c.fillStyle = INK; poly(c, 0, -3, 12, -6, 5, -1); poly(c, 0, -1, 14, 0, 0, 2); poly(c, 0, 1, 12, 6, 0, 4); } },
  hammer: { len: 54, two: 1, d(c, k) { c.fillStyle = INK; c.fillRect(-20, -2, 66, 4); poly(c, 38, -17, 60, -14, 60, 14, 38, 17); c.fillStyle = k; c.globalAlpha *= .8; c.fillRect(58, -12, 2.5, 24); c.fillRect(42, -5, 12, 1.4); c.fillRect(44, 4, 10, 1.4); c.globalAlpha /= .8; } },
  halberd: { len: 66, two: 1, d(c, k) { c.fillStyle = INK; c.fillRect(-34, -1.7, 92, 3.4); c.beginPath(); c.moveTo(42, 0); c.quadraticCurveTo(44, 20, 68, 18); c.quadraticCurveTo(58, 10, 58, 0); c.fill(); poly(c, 54, -3, 76, 0, 54, 3); poly(c, 46, 0, 42, -13, 52, 0); c.strokeStyle = k; c.lineWidth = 1.6; c.beginPath(); c.moveTo(43, 4); c.quadraticCurveTo(46, 20, 68, 18); c.stroke(); } },
  fblade: { len: 46, both: 1, d(c, k) { c.fillStyle = INK; c.fillRect(-7, -2, 12, 4); poly(c, 4, -7, 16, -4, 24, -8, 34, -4, 50, -9, 38, 5, 24, 3, 14, 7, 4, 7); c.fillStyle = k; poly(c, 6, 4, 14, 5, 24, 1, 38, 3, 50, -9, 39, 6, 24, 4.4, 14, 8); } }
};
const PAPER = 'rgba(255,241,215,.55)';
function edge(c, k, fn) { const solid = k[7] === 'S'; c.beginPath(); fn(); c.closePath(); if (!solid) { c.strokeStyle = PAPER; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = solid ? k.slice(0, 7) : INK; c.fill(); }
function blob2(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

// 每个角色的“模型”：体格、头部造型、围巾、武器
function drawHead(c, h, look) {
  c.fillStyle = look.tint || INK; const x = h.x, y = h.y, sw = h.sw || 0;
  switch (look.hd) {
    case 'ball': break;
    case 'sage': // 白发高束，鬓角垂一缕
      c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = '#f2f5f3'; c.lineWidth = 1.5;
      if (look.robe || look.dragon) { c.beginPath(); c.arc(-9.4, -11.6, 4.3, 0, TAU); c.stroke(); c.fill(); } else { c.beginPath(); c.moveTo(-5.4, -7); c.quadraticCurveTo(-5.5, -14.6, -10.2, -14.2); c.quadraticCurveTo(-15, -12.4, -12, -7.4); c.quadraticCurveTo(-10.4, -4.6, -8, -4.4); c.closePath(); c.stroke(); c.fill(); }
      c.beginPath(); c.moveTo(6.6, -6.2); c.quadraticCurveTo(1.6, -11.4, -4, -9.6); c.quadraticCurveTo(-10.2, -7.2, -10, .4); c.quadraticCurveTo(-9.9, 4.6, -7.4, 7.4); c.quadraticCurveTo(-6.6, 2.6, -3.8, .2); c.quadraticCurveTo(-3.2, 4.4, -1.4, 7.6); c.quadraticCurveTo(-1.6, 0, 1.2, -3.2); c.quadraticCurveTo(3.4, -5.4, 6.6, -6.2); c.closePath(); c.stroke(); c.fill();
      c.strokeStyle = look.sash; c.lineWidth = 2.3; c.beginPath(); c.moveTo(-9.6, -5.2); c.lineTo(-4.8, -9); c.stroke(); if (look.dragon) dragonPin(c, look.dragon); break;
    case 'ling': lingHair(c, sw); break;
    case 'mane': c.beginPath(); c.moveTo(x + 8, y - 4); c.quadraticCurveTo(x + 4, y - 16, x - 3, y - 19); c.lineTo(x - 3, y - 13); c.quadraticCurveTo(x - 9, y - 19, x - 16, y - 17); c.lineTo(x - 11, y - 10); c.quadraticCurveTo(x - 18, y - 11, x - 24, y - 5); c.lineTo(x - 15, y - 2); c.quadraticCurveTo(x - 22, y + 3, x - 22, y + 11); c.quadraticCurveTo(x - 12, y + 10, x - 3, y + 7); c.closePath(); c.fill(); c.fillStyle = look.col; poly(c, x + 8.6, y + 1, x + 15, y + 4, x + 8, y + 5); break;
    case 'ox': for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x + m * 5, y - 5); c.quadraticCurveTo(x + m * 19, y - 4, x + m * 20, y - 21); c.quadraticCurveTo(x + m * 13, y - 13, x + m * 1, y - 9); c.closePath(); c.fill(); } poly(c, x + 2, y - 3, x + 13, y + 2, x + 12, y + 8, x + 3, y + 8); c.strokeStyle = look.col; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 11.5, y + 8, 2.6, 0, TAU); c.stroke(); break;
    case 'plume': phxHead(c, look.phx); break;
    case 'tail': c.beginPath(); c.moveTo(x - 2, y - 7); c.quadraticCurveTo(x - 2, y - 13.5, x - 8, y - 14); c.lineTo(x - 5.6, y - 12); c.quadraticCurveTo(x - 10, y - 13, x - 14 + sw, y - 9 + sw * 4); c.lineTo(x - 9.4, y - 9.6); c.quadraticCurveTo(x - 9, y - 7, x - 6, y - 5); c.fill(); c.strokeStyle = look.cc; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 3, y - 9); c.lineTo(x - 7.4, y - 5.6); c.stroke(); break;
    case 'feather': c.beginPath(); c.moveTo(x - 10, y - 2.4); c.quadraticCurveTo(x - 8, y - 11, x + 1, y - 10.4); c.quadraticCurveTo(x + 7, y - 9, x + 13, y - 3); c.closePath(); c.fill(); c.fillStyle = look.col; c.beginPath(); c.moveTo(x - 4, y - 8); c.quadraticCurveTo(x - 9, y - 22 + sw * 3, x - 20, y - 22 + sw * 8); c.quadraticCurveTo(x - 11, y - 15 + sw * 4, x - 7, y - 6); c.fill(); break;
    case 'knot': c.beginPath(); c.moveTo(x - 1, y - 8.6); c.quadraticCurveTo(x - 4, y - 14, x - 8.5, y - 13.4); c.quadraticCurveTo(x - 12.4, y - 10, x - 7.4, y - 5); c.fill(); c.beginPath(); c.moveTo(x - 8, y - 12.6); c.quadraticCurveTo(x - 15, y - 12 + sw * 5, x - 18, y - 4 + sw * 13); c.quadraticCurveTo(x - 12.5, y - 8 + sw * 5, x - 7, y - 8.6); c.fill(); break;
    case 'helm': poly(c, x - 9, y - 1, x - 8, y - 8, x - 1, y - 11, x + 7, y - 8, x + 11, y + 1, x + 5, y + 1); c.fillStyle = look.col; c.beginPath(); c.moveTo(x - 3, y - 10); c.quadraticCurveTo(x - 12, y - 26 + sw * 4, x - 24, y - 15 + sw * 14); c.quadraticCurveTo(x - 14, y - 16 + sw * 5, x - 8, y - 6); c.fill(); break;
    case 'hair': c.beginPath(); c.moveTo(x + 7, y - 6); c.quadraticCurveTo(x - 3, y - 15, x - 9, y - 5); c.quadraticCurveTo(x - 20, y - 2 + sw * 6, x - 25 + Math.abs(sw) * 2, y + 13 + sw * 17); c.quadraticCurveTo(x - 14, y + 5 + sw * 6, x - 6, y + 6); c.fill(); c.fillStyle = look.col; poly(c, x - 11, y - 5, x - 7, y - 9, x - 6, y - 2); poly(c, x - 3, y - 8, x - 6, y - 19, x + 1, y - 9); break;
    case 'spike': poly(c, x - 9, y + 2, x - 16, y - 4, x - 9, y - 5, x - 13, y - 14, x - 4, y - 9, x - 3, y - 18, x + 3, y - 9, x + 9, y - 13, x + 8, y - 3); c.fillStyle = look.col; c.fillRect(x - 9, y - 4, 17.5, 2.6); c.beginPath(); c.moveTo(x - 8, y - 4); c.quadraticCurveTo(x - 17, y - 5 + sw * 7, x - 24, y + 3 + sw * 15); c.quadraticCurveTo(x - 17, y - 1 + sw * 7, x - 8, y - 1); c.fill(); break;
    case 'hood': c.beginPath(); c.moveTo(x + 9, y - 3); c.quadraticCurveTo(x + 2, y - 15, x - 8, y - 9); c.lineTo(x - 17, y - 11); c.quadraticCurveTo(x - 11, y + 2, x - 8, y + 10); c.lineTo(x + 3, y + 9); c.fill(); c.fillStyle = look.col; c.fillRect(x - 6, y + 2.6, 14, 1.8); break;
    case 'ears': poly(c, x - 7, y - 4, x - 12, y - 17, x - 1, y - 8); poly(c, x + 1, y - 7, x + 5, y - 17, x + 8, y - 4); break;
    case 'hat': poly(c, x - 17, y - 2, x - 1, y - 16, x + 17, y - 2); break;
    case 'bucket': poly(c, x - 9, y + 3, x - 9, y - 9, x, y - 13, x + 9, y - 9, x + 10, y + 3); break;
    case 'fuse': c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + 2, y - 17, x + 9, y - 16); c.stroke(); break;
    case 'troll': poly(c, x - 8, y - 4, x - 15, y - 9, x - 7, y - 9); poly(c, x + 3, y + 5, x + 13, y + 3, x + 12, y - 3, x + 9, y + 1); poly(c, x - 8, y - 5, x - 2, y - 12, x + 4, y - 8, x + 9, y - 8, x + 8, y - 2); break;
    case 'general': poly(c, x - 11, y + 4, x - 9, y - 8, x, y - 12, x + 9, y - 7, x + 12, y); c.fillStyle = look.col; poly(c, x - 2, y - 10, x - 11, y - 26, x + 1, y - 15, x + 15, y - 25, x + 6, y - 9); break;
    case 'demon': poly(c, x - 8, y - 3, x - 21, y - 14, x - 18, y - 27, x - 11, y - 14, x - 2, y - 8); poly(c, x + 2, y - 8, x + 12, y - 13, x + 20, y - 25, x + 19, y - 11, x + 8, y - 2); c.fillStyle = look.col; poly(c, x - 18, y - 27, x - 17, y - 19, x - 15, y - 20); poly(c, x + 20, y - 25, x + 16, y - 18, x + 19, y - 17); break;
  }
}

// 剑搭在肩后：剑身从头后面穿过去，不挡脸
const slung = (j, p) => { const dx = j.tip.x - j.hF.x, dy = j.tip.y - j.hF.y; return dx < -4 && dy < 0 && Math.abs(j.hF.x - j.head.x) < 22 && j.hF.y > j.head.y - 10; };
function drawBody(c, j, p, look, o = {}) {
  const t = look.th || 1, wp = WEAPON[look.wp], ink = o.solid || look.ink || INK, k = look.col, B = look.body || BODY, z = look.body ? 1 : t;
  const gr = p.g === undefined ? 1 : p.g; // 0 单手持剑，1 双手握柄，中间平滑过渡
  if (wp.two && !o.noIK && gr > .02) ik(j, { x: lerp(j.hB.x, j.hF.x - 6 * Math.sin(p.w - p.rot), gr), y: lerp(j.hB.y, j.hF.y - 6 * Math.cos(p.w - p.rot), gr) }, -1, boneOf(look));
  const weap = (h, a, q = 1) => { c.save(); c.translate(h.x, h.y); c.rotate(a); if (q < .999) c.scale(q, 1); wp.d(c, o.solid ? (o.solid.length === 4 ? '#ffffff' : o.solid) + 'S' : k, look); c.restore(); };
  const wa = Math.PI / 2 - p.w + p.rot;
  if (wp.both) { let a = Math.PI / 2 - (p.aB + p.eB) + p.rot + (look.wp === 'dagger' ? -.5 : 0); const L = wp.len + 3; if (look.wp === 'dagger' && j.hB.y < 0 && j.hB.y + L * Math.sin(a) > -1) { const q = Math.asin(clamp((-1 - j.hB.y) / L, -1, 1)); a = Math.cos(a) < 0 ? Math.PI - q : q; } weap(j.hB, a); }
  if (look.quiver && !o.solid) { c.save(); c.translate(j.sh.x, j.sh.y); c.rotate(p.to + p.rot - .5); c.fillStyle = INK; c.beginPath(); c.moveTo(-9, -5); c.lineTo(-4, -6); c.lineTo(-3, 17); c.lineTo(-7.5, 17); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); for (const q of [-8, -6.4, -4.8]) { c.moveTo(q, -4); c.lineTo(q - 1, -13); } c.stroke(); c.fillStyle = k; for (const q of [-9, -7.4, -5.8]) c.fillRect(q - .8, -14, 1.7, 4.4); c.restore(); }
  const wb = p.wb || look.wp === 'long' && slung(j, p); if (wb) weap(j.hF, wa, p.wf);
  // 全身并成一个轮廓：先描一圈细光，再整体填黑，内部不会露出接缝
  const nx = Math.cos(p.to + p.rot), ny = Math.sin(p.to + p.rot), tl = (p.bn || 0) * 4 * boneOf(look).tor, at = (u, f) => { f += tl * Math.max(0, u * (1 - u)); return [lerp(j.hip.x, j.sh.x, u) + nx * f, lerp(j.hip.y, j.sh.y, u) + ny * f]; };
  const foot = (f, kn, ft) => { const a = Math.atan2(f.y - kn.y, f.x - kn.x) - Math.PI / 2, q = lerp(a * .55 * clamp((-1.5 - f.y) / 6, 0, 1), (ft || 0) + p.rot, p.pw || 0), C = Math.cos(q), S = Math.sin(q), fc = p.tc || 1, Z = z * (look.hero ? 1.2 : 1.08), m = (x, y) => [f.x + (x * fc * C - (y - 2.2) * S) * Z, f.y + .7 * z + (x * fc * S + (y - 2.2) * C) * Z], w = B.an; c.moveTo(...m(-w * .8, -1.6)); c.lineTo(...m(w, -1.9)); c.quadraticCurveTo(...m(w + 1.6, -.1), ...m(5.8, .7)); c.quadraticCurveTo(...m(8.8, 1.3), ...m(8.4, 2.2)); c.lineTo(...m(-w - .6, 2.2)); c.quadraticCurveTo(...m(-w - 1.5, .8), ...m(-w * .8, -1.6)); c.closePath(); };
  const robe = look.robe && robeShape(j, p, at); if (look.ling === 1) lingBack(c, j, p, at, o.solid);
  if (robe) robeBack(c, robe, o.solid); if (look.mail) mailBack(c, j, p, at, o.solid); if (look.shade) shadeBack(c, j, p, at, o.solid, look.shade); if (look.blaze) blazeBack(c, j, p, at, o.solid); if (look.dragon) dragonBack(c, j, p, at, o.solid, look.dragon); if (look.phx) phxBack(c, j, p, at, o.solid, look.phx, B);
  c.beginPath();
  limb(c, j.sB, j.eB, j.hB, B.up * z, B.el * z, B.wr * z); blob(c, j.hB.x, j.hB.y, (B.fi || B.wr * 1.28) * z);
  limb(c, j.hip, j.kB, j.fB, B.th * z, B.kn * z, B.an * z); foot(j.fB, j.kB, p.pB);
  ribbon(c, [[...at(-.1, 0), B.hi * .92 * z], [...at(.12, -.2), B.hi * z], [...at(.36, -.5), B.wa * z], [...at(.72, .5), B.ch * .98 * z], [...at(.92, .3), B.ch * .9 * z], [...at(1.06, 0), B.ch * .6 * z]]);
  ribbon(c, [[j.sh.x, j.sh.y, B.ch * .5 * z], [lerp(j.sh.x, j.head.x, .5), lerp(j.sh.y, j.head.y, .5), 2.5 * z], [j.head.x, j.head.y, 2.8 * z]]);
  if (B.del) { const d = B.del * z; for (const q of [j.sB, j.sF]) ribbon(c, [[...at(.72, 0), d], [(q.x + at(1, 0)[0]) / 2, (q.y + at(1, 0)[1]) / 2, d], [q.x, q.y, d * .92]]); }
  const hr = boneOf(look).head * (look.hs || 1); if (look.oval) { const ha = p.rot + p.to * .3 + p.hd * .6 + .1; c.moveTo(j.head.x + Math.cos(ha) * hr * .9, j.head.y + Math.sin(ha) * hr * .9); c.ellipse(j.head.x, j.head.y, hr * .9, hr * 1.1, ha, 0, TAU); } else blob(c, j.head.x, j.head.y, hr);
  limb(c, j.hip, j.kF, j.fF, B.th * 1.04 * z, B.kn * 1.03 * z, B.an * z); foot(j.fF, j.kF, p.pF);
  limb(c, j.sF, j.eF, j.hF, B.up * 1.05 * z, B.el * z, B.wr * z); blob(c, j.hF.x, j.hF.y, (B.fi || B.wr * 1.28) * z);
  if (!o.solid) { const g = c.globalAlpha; c.lineJoin = 'round'; c.strokeStyle = look.rim; c.lineWidth = 1.5; if (look.body) c.globalAlpha = g * .55; c.stroke(); c.globalAlpha = g; }
  c.fillStyle = ink; c.fill();
  const arm = () => { c.beginPath(); limb(c, j.sF, j.eF, j.hF, B.up * 1.05 * z, B.el * z, B.wr * z); blob(c, j.hF.x, j.hF.y, (B.fi || B.wr * 1.28) * z); };
  if (robe) robeFront(c, robe, j, p, at, o.solid, ink, arm); if (look.mail) mailFront(c, j, p, at, B, o.solid, arm, ink); if (look.shade) shadeFront(c, j, p, at, B, o.solid, arm, ink, look); if (look.blaze) { blazeFront(c, j, p, at, B, o.solid, arm, ink, look, o.lit || 0); if (!o.solid) { c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, hr); c.fill(); } }
  if (look.phx) { phxFront(c, j, p, at, B, o.solid, arm, ink, look); c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, hr); c.fill(); }
  if (look.dragon) { dragonFront(c, j, p, at, B, o.solid, arm, ink, look); c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, hr); c.fill(); }
  if (look.ling === 1) lingFront(c, j, p, at, B, o.solid, arm, ink);
  if (!o.solid) {
    const band = (u0, u1, w, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(...at(u0, -w - .3)); c.quadraticCurveTo(...at(u0 - .03, 0), ...at(u0, w - .3)); c.lineTo(...at(u1, w - .5)); c.quadraticCurveTo(...at(u1 - .03, 0), ...at(u1, -w - .5)); c.closePath(); c.fill(); };
    if (look.sash && !robe && !look.dragon) { band(.07, .27, B.wa + 1.5, look.sash); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(...at(.17, -B.wa - 1)); c.lineTo(...at(.16, B.wa + .6)); c.stroke(); }
    if (look.wraps) for (const [e, h] of [[j.eB, j.hB], [j.eF, j.hF]]) { c.beginPath(); cap(c, { x: lerp(e.x, h.x, .36), y: lerp(e.y, h.y, .36) }, { x: lerp(e.x, h.x, .86), y: lerp(e.y, h.y, .86) }, B.el * 1.06, B.wr * 1.16); c.fillStyle = look.wrapc || look.cc; c.fill(); c.strokeStyle = 'rgba(20,6,4,.55)'; c.lineWidth = .7; const qx = -(h.y - e.y), qy = h.x - e.x, d = Math.hypot(qx, qy) || 1; c.beginPath(); for (const u of [.44, .6, .76]) { const x = lerp(e.x, h.x, u), y = lerp(e.y, h.y, u), v = lerp(e.x, h.x, u + .07), w = lerp(e.y, h.y, u + .07), r = B.el * .95; c.moveTo(x + qx / d * r, y + qy / d * r); c.lineTo(v - qx / d * r, w - qy / d * r); } c.stroke(); c.fillStyle = ink; c.beginPath(); blob(c, h.x, h.y, B.fi); c.fill(); }
    if (look.mail) pauldron(c, j.sF, j.eF, p.rot + p.to); // 肩甲压在胸甲上，战巾再压在肩甲上
    if (look.shade) shadePad(c, j.sF, j.eF, p.rot + p.to, 0, look.shade);
    if (look.shade) { if (look.shade === 'shade') wearScarf(c, at, p, 'shade'); c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, hr); c.fill(); }
    else if (look.collar) { const [cx, cy] = at(1.04, .9), a = p.rot + p.to + .32; c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = look.cc; c.beginPath(); c.moveTo(-6.4, -1.6); c.quadraticCurveTo(0, -3.6, 6.2, -2.4); c.quadraticCurveTo(7.6, 1, 5, 3.4); c.quadraticCurveTo(-1, 5, -6, 2.6); c.quadraticCurveTo(-7.6, .6, -6.4, -1.6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-5.6, .8); c.quadraticCurveTo(0, 2.4, 5.8, .2); c.stroke(); c.restore(); c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, hr); c.fill(); }
    if (look.shade === 'oni') wearCowl(c, j, p, at, look);
    const hx = j.head, a = p.rot + p.to * .3 + p.hd * .6, q = hr / 8.6;
    c.save(); c.translate(hx.x, hx.y); c.rotate(a); c.scale(q, q); drawHead(c, { x: 0, y: 0, sw: o.sway }, look); if (look.shade) { wearFace(c, p.th, look.shade); c.translate(0, -3.2); /* 面具在下，眼睛抬高一点 */ }
    c.fillStyle = look.eye; c.beginPath(); if (p.th !== undefined) for (const e of [.52, -.52]) { // 转身时两只眼睛跟着脸走，背对镜头就看不见
      const F = p.th + e, v = Math.sin(F); if (v < .05) continue; const m = e > 0 ? 1 : -1, x = Math.cos(F) * 7, k = m * (.45 + .6 * v); c.moveTo(x - 3.1 * k, 1.1); c.quadraticCurveTo(x - .1 * k, 2.5, x + 3.1 * k, 4.6); c.quadraticCurveTo(x - 1.1 * k, 5.5, x - 3.1 * k, 1.1); }
    else if (look.hero) { c.moveTo(.4, 1.1); c.quadraticCurveTo(3.4, 2.5, 6.6, 4.6); c.quadraticCurveTo(2.4, 5.5, .4, 1.1); } else { c.moveTo(1.6, -.6); c.lineTo(7.4, 1); c.lineTo(6.4, 3); c.lineTo(2.2, 2); } c.fill(); c.restore();
    if (look.pad === 2) { const a = Math.atan2(j.eF.y - j.sF.y, j.eF.x - j.sF.x) - Math.PI / 2; c.save(); c.translate(j.sF.x, j.sF.y); c.rotate(a * .55 + (p.rot + p.to) * .3); c.fillStyle = INK; c.beginPath(); c.moveTo(-5.4, -2.4); c.quadraticCurveTo(-1, -7.6, 4.6, -4); c.quadraticCurveTo(7.6, -.5, 6.6, 5.2); c.quadraticCurveTo(1, 2.6, -5, 3.6); c.closePath(); c.fill(); c.restore(); }
    else if (look.pad) { c.fillStyle = INK; c.save(); c.translate(j.sh.x, j.sh.y); c.rotate(p.rot + p.to); c.beginPath(); c.moveTo(-10.5 * t, 2); c.quadraticCurveTo(-11 * t, -8 * t, 0, -8.5 * t); c.quadraticCurveTo(10 * t, -7 * t, 10.5 * t, 3); c.quadraticCurveTo(0, -1, -10.5 * t, 2); c.fill(); c.restore(); }
  }
  // 前手与武器
  if (look.wp === 'bow' || look.wp === 'ebow') {
    c.save(); c.translate(j.hF.x, j.hF.y); c.rotate(wa); const R = look.wp === 'bow' ? 30 : 23, q = Math.min(1, p.s), bx = -9 - q * 3, dx = j.hB.x - j.hF.x, dy = j.hB.y - j.hF.y, hx = p.s > .05 ? dx * Math.cos(wa) + dy * Math.sin(wa) : bx, hy = p.s > .05 ? dy * Math.cos(wa) - dx * Math.sin(wa) : 0, sx = lerp(bx, hx, Math.min(1, p.s * 3)), sy = lerp(0, hy, Math.min(1, p.s * 3));
    const Rq = R - q * 2; if (look.phx) { phxBow(c, look.phx, { R, Rq, bx, q, sx, sy, s: p.s }, o.solid); c.restore(); } else { const bow = () => { c.beginPath(); for (const m of [-1, 1]) { c.moveTo(bx + 2.6, m * (Rq + 2.4)); c.quadraticCurveTo(bx - 1.2, m * (Rq + 2), bx, m * (Rq - 2)); c.bezierCurveTo(bx + 3, m * R * .62, 6.5, m * R * .5, 3.4, m * 5); c.quadraticCurveTo(1.6, m * 2.4, 2, 0); } };
    c.lineCap = c.lineJoin = 'round'; if (!o.solid) { c.strokeStyle = PAPER; c.lineWidth = 3.3; bow(); c.stroke(); c.strokeStyle = '#3a2f2a'; c.lineWidth = .6; c.beginPath(); c.moveTo(bx, -Rq); c.lineTo(sx, sy); c.lineTo(bx, Rq); c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 2.1; bow(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(2.4, -5); c.lineTo(2.4, 5); c.stroke();
    if (p.s > .3 && !o.solid) { c.strokeStyle = c.fillStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sx, sy); c.lineTo(10, 0); c.stroke(); poly(c, 9, -2.3, 16, 0, 9, 2.3, 10.4, 0); }
    c.restore(); }
  } else if (!wb) weap(j.hF, wa, p.wf);
  if (!o.solid && !p.wb && look.wp !== 'fist') { c.beginPath(); if (B.fi) blob(c, j.hF.x, j.hF.y, B.fi); cap(c, { x: lerp(j.hF.x, j.eF.x, .35), y: lerp(j.hF.y, j.eF.y, .35) }, j.hF, B.wr * z, B.wr * 1.28 * z); c.fillStyle = ink; c.fill(); }
  if (look.wp === 'sshield' && !o.solid) { c.save(); c.translate(j.hB.x + 6, j.hB.y); c.rotate(p.rot); c.fillStyle = INK; c.strokeStyle = look.rim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-5, -27); c.quadraticCurveTo(8, -25, 11, -14); c.lineTo(11, 14); c.quadraticCurveTo(8, 24, -5, 27); c.closePath(); c.stroke(); c.fill(); c.strokeStyle = k; c.lineWidth = 1.4; c.beginPath(); c.moveTo(6.5, -17); c.lineTo(6.5, 17); c.stroke(); c.fillStyle = k; c.beginPath(); c.ellipse(3, 0, 2.6, 5, 0, 0, TAU); c.fill(); c.restore(); }
  if (o.bones) { c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); for (const [a, b] of [['hip', 'sh'], ['sh', 'head'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB'], ['hF', 'tip']]) { c.moveTo(j[a].x, j[a].y); c.lineTo(j[b].x, j[b].y); } c.stroke(); c.fillStyle = look.col; for (const n in j) if (n !== 'mid') blob2(c, j[n].x, j[n].y, 2.1); }
}

// 霜月剑仙：白袍分前后两片，跟着两条大腿张合，中间开衩露出墨绿内衬
const ROBE = { w: '#f3eee4', sh: '#cdd6de', dk: '#1d4649', md: '#4f7f80', cy: '#9fd6d8' };
function moon(c, x, y, r, a, col, line) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, r, .7, TAU - .7); c.bezierCurveTo(-r * .72, -r * .66, -r * .72, r * .66, r * Math.cos(.7), r * Math.sin(.7)); c.closePath(); if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); c.restore(); }
function moonBlade(c, k) {
  const s = k[7] === 'S', B = () => { c.beginPath(); c.moveTo(4, -1.7); c.lineTo(44, -1.4); c.lineTo(51, 0); c.lineTo(44, 1.4); c.lineTo(4, 1.7); c.closePath(); };
  if (s) { c.fillStyle = k.slice(0, 7); B(); c.fill(); c.fillRect(-10, -1.3, 14, 2.6); moon(c, 5.6, 0, 5, 0, c.fillStyle); return; }
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5; B(); c.stroke(); c.fillStyle = '#f6fafb'; c.fill(); c.strokeStyle = '#a9c9dc'; c.lineWidth = .9; c.beginPath(); c.moveTo(6, .5); c.lineTo(46, .4); c.stroke();
  c.beginPath(); c.rect(-9.5, -1.3, 13, 2.6); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.fillStyle = ROBE.dk; c.fill(); blob2(c, -10.6, 0, 2.1); c.fillStyle = '#f6fafb'; blob2(c, -10.6, 0, 1.3);
  moon(c, 5.6, 0, 5, 0, '#eef6fa', 1.5);
}
function robeShape(j, p, at) {
  const H = j.hip, R = p.rot, rel = k => { let a = (Math.atan2(k.x - H.x, k.y - H.y) + R) % TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; }, a = rel(j.kF), b = rel(j.kB), s = p.th === undefined || Math.cos(p.th) >= 0 ? 1 : -1;
  let lo = clamp(Math.min(a, b), -1.25, 1) - .24, hi = clamp(Math.max(a, b), -1, 1.2) + .16; const g = .8 - (hi - lo); if (g > 0) { lo -= g / 2; hi += g / 2; }
  const k0 = s > 0 ? lo : hi, k1 = s > 0 ? hi : lo, P = (u, L) => { const q = lerp(k0, k1, u) - R; return [H.x + Math.sin(q) * L, Math.min(-.6, H.y + Math.cos(q) * L)]; };
  return { P, s, dir: u => lerp(k0, k1, u) - R, W: (u, h = .1) => at(h, lerp(-3.9, 3.9, u) * s), back: p.th !== undefined && Math.sin(p.th) < -.3 };
}
const robePath = (c, q) => { c.beginPath(); c.moveTo(...q[0]); for (let i = 1; i < q.length; i++) { const e = q[i]; e.length > 2 ? c.quadraticCurveTo(...e) : c.lineTo(...e); } c.closePath(); };
function robeFill(c, q, col, solid, w = 1.4) { robePath(c, q); if (!solid) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = solid || col; c.fill(); }
function robeBack(c, r, solid) { const { P, W } = r; robeFill(c, [W(.1), P(.14, 25), P(.34, 22), P(.5, 27.5), P(.66, 22), P(.84, 24), W(.9)], ROBE.dk, solid); }
function robeFront(c, r, j, p, at, solid, ink, arm) {
  const { P, W, s, back } = r, n = (a, b) => { const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  // 后片大、前片小，下摆裁成尖角
  const side = (u, L, b) => { const m = P(u, L * .5); return [lerp(m[0], P(u + b, L * .5)[0], .5), lerp(m[1], P(u + b, L * .5)[1], .5)]; };
  const tb = P(0, 30), ti = P(.46, 23), tf = P(1, 27), tg = P(.7, 21);
  if (!solid) { robeFill(c, [W(.5), P(.47, 25), P(.6, 23), W(.66)], ROBE.dk); }
  robeFill(c, [W(.5), [...side(.85, 20, .1), ...tg].slice(0, 4), P(.84, 23), tf, [...side(1, 27, .12), ...W(1)]], ROBE.w, solid);
  robeFill(c, [W(0), [...side(0, 30, -.12), ...tb], P(.22, 26.5), ti, [...side(.4, 23, .1), ...W(.72)]], ROBE.w, solid);
  if (!solid && !back) {
    const m = P(.21, 18.5), q = r.dir(.21); moon(c, m[0], m[1], 2.9, -q - .5 * s, ROBE.cy); c.strokeStyle = ROBE.cy; c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P(.05, 27.6)); c.quadraticCurveTo(...P(.1, 22.5), ...P(.22, 23.8)); c.quadraticCurveTo(...P(.3, 24.4), ...P(.38, 21.6)); c.moveTo(...P(.14, 26.6)); c.quadraticCurveTo(...P(.2, 24.8), ...P(.3, 24.9)); c.stroke();
    c.strokeStyle = 'rgba(60,70,78,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(...W(.3)); c.quadraticCurveTo(...P(.3, 9), ...P(.32, 15)); c.stroke();
  }
  const sleeve = (q, e) => { const d = n(q, e), v = [-d[1], d[0]], m = (a, b) => [q.x + d[0] * a + v[0] * b, q.y + d[1] * a + v[1] * b]; robeFill(c, [m(-1.6, -1.6), m(1, -2.9), m(6.9, -4.1), m(5.6, 0), m(6.4, 3.3), m(1, 2.7), m(-1.6, 1.6)], ROBE.w, solid, 1.3); };
  const cuff = (e, h) => { if (solid) return; const d = n(e, h), v = [-d[1], d[0]], m = (a, b) => { const x = lerp(e.x, h.x, a), y = lerp(e.y, h.y, a); return [x + v[0] * b, y + v[1] * b]; }; robeFill(c, [m(.5, -1.9), m(.86, -2), m(.86, 2), m(.5, 1.9)], ROBE.dk, 0, 1); c.strokeStyle = ROBE.cy; c.lineWidth = 1; c.beginPath(); c.moveTo(...m(.72, -1.9)); c.lineTo(...m(.72, 1.9)); c.stroke(); robeFill(c, [m(.26, -2.5), m(.52, -3), m(.5, 0), m(.56, 3), m(.26, 2.5)], ROBE.w, 0, 1.1); };
  const arms = p.wb ? [[j.sF, j.eF, j.hF], [j.sB, j.eB, j.hB]] : [[j.sB, j.eB, j.hB], [j.sF, j.eF, j.hF]];
  cuff(arms[0][1], arms[0][2]); sleeve(arms[0][0], arms[0][1]);
  // 上身交领短衫
  robeFill(c, [at(.1, -3.4), [...at(.5, -3.3), ...at(.84, -5)], at(1, -3.4), at(1.03, 3.2), at(.84, 5), [...at(.5, 3.6), ...at(.1, 3.4)]], ROBE.w, solid, 1.3);
  if (!solid) {
    c.lineCap = 'butt'; c.lineJoin = 'miter'; const L = (w, col, ...q) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...q[0]); if (q.length > 2) c.quadraticCurveTo(...q[1], ...q[2]); else c.lineTo(...q[1]); c.stroke(); };
    if (back) L(2.4, ROBE.dk, at(1.03, -3), at(1.03, 3)); else { const A = [at(1.06, -3 * s), at(.86, .6 * s)], M = [at(1.06, 3.1 * s), at(.7, 1.9 * s), at(.24, -2.1 * s)]; L(3.3, INK, ...A); L(2.3, ROBE.dk, ...A); L(3.9, INK, ...M); L(2.8, ROBE.dk, ...M); c.save(); c.translate(-.9 * s, -.2); L(.8, ROBE.cy, ...M); c.restore(); }
    robeFill(c, [at(.04, -4.1), at(.28, -3.9), at(.28, 3.9), at(.04, 4.1)], ROBE.dk, 0, 1.2); L(1.9, ROBE.cy, at(.16, -4), at(.16, 4));
    if (!back) { const b = at(.16, 2.1 * s); moon(c, b[0], b[1], 2.7, p.rot + p.to - .35 * s + (s < 0 ? Math.PI : 0), '#f8fbfb', 1.2); }
  }
  if (!p.wb) { arm(); if (!solid) { c.strokeStyle = 'rgba(226,238,242,.55)'; c.lineWidth = .8; c.stroke(); } c.fillStyle = ink; c.fill(); cuff(arms[1][1], arms[1][2]); sleeve(arms[1][0], arms[1][1]); }
  c.fillStyle = ink; c.beginPath(); blob(c, j.head.x, j.head.y, 7); c.fill();
}
// 布料：围巾、发带、腰带的飘带。每条都是一串 Verlet 质点，跑动和翻滚时自然甩开
const ANCH = { neck: j => [lerp(j.sh.x, j.head.x, .18) - 4, j.sh.y - 1.5], head: j => [j.head.x - 6, j.head.y - 5.5], waist: j => [lerp(j.hip.x, j.sh.x, .17) - 2, lerp(j.hip.y, j.sh.y, .17)] };
function stepCloth(f, dt) {
  const T = f.look.cloth; if (!T) return; const L = f.cl || (f.cl = []);
  T.forEach((K, k) => {
    const o = ANCH[K.at](f.j), ax = f.x + f.dir * f.s * o[0], ay = -(f.y - f.s * o[1]), n = K.n, s = K.l * f.s; let q = L[k];
    if (!q || q.length !== n || Math.abs(q[0].x - ax) > 220) q = L[k] = Array.from({ length: n }, (_, i) => ({ x: ax - f.dir * i * s, y: ay + i, px: ax - f.dir * i * s, py: ay + i }));
    const wind = -f.dir * (K.wind || 190) + Math.sin(W.t * 2.6 + f.id + k * 1.7) * 45 + (f.dp ? -Math.cos(f.dp.th + .9) * f.dir * 1150 : 0);
    for (let i = 1; i < n; i++) { const p = q[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9; p.px = p.x; p.py = p.y; p.x += vx + wind * dt * dt * 9; p.y += vy + (K.g + Math.sin(W.t * 4.4 + i * .9 + k * 2) * 210) * dt * dt * 3; }
    q[0].x = ax; q[0].y = ay;
    for (let r = 0; r < 3; r++) for (let i = 1; i < n; i++) { const a = q[i - 1], b = q[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - s) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } }
    for (const p of q) if (p.y > -1) p.y = -1;
  });
}
function drawCloth(c, f) {
  const T = f.look.cloth, L = f.cl; if (!T || !L) return;
  T.forEach((K, k) => {
    const q = L[k]; if (!q) return; const n = q.length, A = [], B = [], F = [];
    for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, u = i / (n - 1), w = K.w * f.s * (.75 + .25 * Math.sin(u * 5 + k) + u * .35); A.push([q[i].x - dy / d * w, q[i].y + dx / d * w]); B.push([q[i].x + dy / d * w, q[i].y - dx / d * w]); F.push([dx / d, dy / d]); }
    const e = n - 1, t = 3.6 * K.w * f.s * .8, run = a => { for (let i = 0; i < n - 1; i++) c.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); c.lineTo(a[e][0], a[e][1]); };
    c.fillStyle = K.col; c.beginPath(); c.moveTo(A[0][0], A[0][1]); run(A); // 末端剪成燕尾
    c.lineTo(A[e][0] + F[e][0] * t, A[e][1] + F[e][1] * t); c.lineTo(q[e].x, q[e].y); c.lineTo(B[e][0] + F[e][0] * t * .55, B[e][1] + F[e][1] * t * .55); c.lineTo(B[e][0], B[e][1]); if (K.torn) tear(c, B, q); else run2(c, B); c.closePath(); if (K.edge) { c.strokeStyle = K.edge; c.lineWidth = 1.7 * f.s; c.lineJoin = 'round'; c.stroke(); } c.fill();
    if (K.mark) tigerCloth(c, A, B, K.mark); if (K.tip) phxCloth(c, A, B, K.tip, t); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = .7 * f.s; c.beginPath(); c.moveTo(q[0].x, q[0].y); for (let i = 1; i < e; i++) c.quadraticCurveTo(q[i].x, q[i].y, (q[i].x + q[i + 1].x) / 2, (q[i].y + q[i + 1].y) / 2); c.stroke();
  });
}
// 破边：下沿撕出大小不一的缺口，越靠末端越碎
function tear(c, B, q) { for (let i = B.length - 1; i > 0; i--) { const P = (u, k) => [lerp(lerp(B[i][0], B[i - 1][0], u), lerp(q[i].x, q[i - 1].x, u), k), lerp(lerp(B[i][1], B[i - 1][1], u), lerp(q[i].y, q[i - 1].y, u), k)], d = i < 3 ? 0 : .35 + .75 * hash(i, 31); if (d) { c.lineTo(...P(.3, -.25)); c.lineTo(...P(.5, d)); c.lineTo(...P(.72, 0)); } c.lineTo(...B[i - 1]); } }
function run2(c, a) { for (let i = a.length - 1; i > 0; i--) c.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i - 1][0]) / 2, (a[i][1] + a[i - 1][1]) / 2); c.lineTo(a[0][0], a[0][1]); }
