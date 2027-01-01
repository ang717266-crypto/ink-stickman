// 夜刃的两款皮肤：「幽影罗刹」shade（紫黑轻装、银紫半面具）和「绯影鬼面」oni（黑兜帽、鬼面、红围巾）。只管画，不碰动作、判定和数值。
// 和镇岳将军一样不用 Math.random，换不换皮肤，战斗过程一模一样
const PAL = {
  shade: { dk: '#160d22', body: '#2b1745', mid: '#4b2a78', lit: '#7a4cba', vio: '#9a6be0', sil: '#cdbdea', hi: '#eee5ff', ink: '#3a2160', glow: '#a678f0', eye: '#ffffff', mask: '#cdbdea', line: '#7a4cba', gh: '#7a4cba' },
  oni: { dk: '#0d0a0b', body: '#1c1618', mid: '#8c1826', lit: '#bb2433', vio: '#e5384c', sil: '#dcd6d2', hi: '#fff0ec', ink: '#1d1719', glow: '#ff3b4d', eye: '#ff3548', mask: '#f1e7d4', line: '#8c1826', gh: '#4a2026' }
};
let SHD = PAL.shade; const dye = (k, fn) => { const o = SHD; SHD = PAL[k]; try { return fn(); } finally { SHD = o; } }; // 换一套颜色来画，画完还原
// 月牙双刃：弯刃、刀根一弯月牙护手、缠柄
function shadeBlade(c, k, oni) {
  const B = () => { c.beginPath(); c.moveTo(4.4, -2.9); c.quadraticCurveTo(18, -5.6, 31, 5.4); c.quadraticCurveTo(18, 3.2, 4.4, 3.1); c.closePath(); }, M = () => { c.beginPath(); c.moveTo(8.4, -8); c.quadraticCurveTo(1.2, -6.4, 1.4, 0); c.quadraticCurveTo(1.2, 6.4, 8.4, 8); c.quadraticCurveTo(4.9, 4.6, 4.9, 0); c.quadraticCurveTo(4.9, -4.6, 8.4, -8); c.closePath(); };
  if (k[7] === 'S') { c.fillStyle = k.slice(0, 7); B(); c.fill(); M(); c.fill(); c.fillRect(-6, -1.5, 8, 3); return; }
  c.lineJoin = c.lineCap = 'round'; const a = c.globalAlpha; c.globalAlpha = a * .24; c.strokeStyle = SHD.vio; c.lineWidth = 3.6; c.beginPath(); c.moveTo(9, -3.6); c.quadraticCurveTo(19, -4.6, 31, 5.4); c.stroke(); c.globalAlpha = a; // 刃口的微光
  c.strokeStyle = PAPER; c.lineWidth = 1.2; B(); c.stroke(); M(); c.stroke();
  c.fillStyle = SHD.body; B(); c.fill(); if (oni) { for (const [w, col] of [[1.9, SHD.lit], [.8, '#ff8a7e']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); [[6.5, .8], [10, -.6], [13, 1.4], [17, -.5], [20, 1.9], [24.5, 2]].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.moveTo(13, 1.4); c.lineTo(15.6, 2.6); c.stroke(); } } /* 绯红裂纹 */ else { c.fillStyle = SHD.vio; c.beginPath(); c.moveTo(8, -3.5); c.quadraticCurveTo(19, -5.1, 31, 5.4); c.quadraticCurveTo(18, -1.2, 8, -.6); c.closePath(); c.fill(); } c.fillStyle = '#fbf8ff'; c.beginPath(); c.moveTo(8, -3.6); c.quadraticCurveTo(19, -5.3, 31, 5.4); c.quadraticCurveTo(18.6, -2.9, 8, -2.3); c.closePath(); c.fill();
  c.fillStyle = SHD.dk; c.fillRect(-6, -1.5, 8, 3); c.fillStyle = SHD.lit; for (const x of [-4.6, -2.4, -.2]) c.fillRect(x, -1.5, .8, 3); c.fillStyle = SHD.sil; poly(c, -6, -2, -8.6, 0, -6, 2); M(); c.fill(); c.fillStyle = SHD.mid; blob2(c, 3.2, 0, 1.3);
}
// 分叉腰布：几条尖角布片，跟着两条大腿张开，腿一直露在外面
function shadeTails(c, j, p, at, solid, back, oni) {
  const S = robeShape(j, p, at), R = p.rot, dir = u => { const v = S.dir(u) + R; return (v > .6 ? .6 + (v - .6) * .45 : v < -.8 ? -.8 + (v + .8) * .5 : v) - R; }, I = (u, L) => { const q = dir(u), A = [j.hip.x + Math.sin(q) * L, Math.min(-.6, j.hip.y + Math.cos(q) * L)], B = S.W(clamp(u, 0, 1), .05), m = clamp((L - 2) / 8, 0, 1); return [lerp(B[0], A[0], m), lerp(B[1], A[1], m)]; };
  const leaf = (u, w, L, col) => { const a = I(u - w * .7, 1), b = I(u + w * .7, 1), m = I(u + w, L * .62), n = I(u - w, L * .62), t = I(u + (u - .5) * .12, L); c.beginPath(); c.moveTo(...a); c.lineTo(...n); c.lineTo(...t); c.lineTo(...m); c.lineTo(...b); c.closePath(); c.fillStyle = solid || col; c.fill(); if (solid) return; c.strokeStyle = oni ? '#51434a' : back ? SHD.mid : SHD.lit; c.lineWidth = oni ? .8 : 1; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...n); c.lineTo(...t); c.lineTo(...m); c.lineTo(...b); c.stroke(); };
  if (oni) { if (back) { leaf(.3, .24, 12, SHD.dk); leaf(.76, .2, 12, SHD.dk); } else { leaf(.06, .26, 13.5, '#241d20'); leaf(.92, .24, 13, '#241d20'); leaf(.52, .07, 15, SHD.lit); } return; } // 贴身短摆，垂一条红带
  if (back) { leaf(.28, .2, 17, SHD.dk); leaf(.74, .18, 16, SHD.dk); return; }
  leaf(-.02, .2, 22, SHD.body); leaf(1.04, .17, 19, SHD.body); leaf(.5, .16, 13, SHD.mid);
}
// 斜肩轻甲：只在前肩，两片上翘的尖角甲
const shadePad = (c, s, e, lean, solid, k) => dye(k, () => padOf(c, s, e, lean, solid, k === 'oni'));
function padOf(c, s, e, lean, solid, oni) {
  const a = Math.atan2(e.y - s.y, e.x - s.x) - Math.PI / 2; c.save(); c.translate(s.x - Math.sin(a) * 2.6, s.y + Math.cos(a) * 2.6); c.rotate(a * .5 + lean * .4);
  for (const [y, w, col] of oni ? [[-.6, 4.7, '#2e2628']] : [[3, 5.2, SHD.body], [-1, 6.4, SHD.mid]]) { c.beginPath(); c.moveTo(-w * 1.25, y - 3.4); c.quadraticCurveTo(-w * .2, y - 5, w * .85, y - 1.6); c.lineTo(w * 1.02, y + 3.4); c.lineTo(w * .1, y + 1.8); c.lineTo(-w * .8, y + 3); c.closePath(); c.fillStyle = solid || col; c.fill(); if (solid) continue; c.strokeStyle = oni ? SHD.lit : SHD.sil; c.lineWidth = .95; c.lineJoin = 'round'; c.stroke(); }
  c.restore();
}
const shadeBack = (c, j, p, at, solid, k) => dye(k, () => shadeTails(c, j, p, at, solid, 1, k === 'oni'));
const shadeFront = (c, j, p, at, B, solid, arm, ink, look) => dye(look.shade, () => shadeDress(c, j, p, at, B, solid, arm, ink, look));
// 黑兜帽：比头大一圈，开口跟着脸转，背对镜头时只看到帽子
function oniHood(c, th = 0, solid) {
  const m = Math.cos(th) < 0 ? -1 : 1, X = Math.abs(Math.cos(th)), Z = Math.sin(th), z = Math.abs(Z), F = (a, b) => Math.hypot(a * X, b * z); c.save(); c.scale(m, 1); // m：脸朝左就镜像
  c.beginPath(); c.moveTo(F(6.6, 7.5), -8.2); c.bezierCurveTo(F(3, 4), -13.8, -F(5.4, 4), -14.4, -F(11.6, 8.4), -8.6); c.bezierCurveTo(-F(15, 12.4), -3.5, -F(13.6, 11.6), 5, -F(9.6, 7.8), 10.4); c.lineTo(F(3.4, 7.8), 10); c.bezierCurveTo(F(6, 11.6), 5, F(7.6, 12.4), -4, F(6.6, 7.5), -8.2); c.closePath();
  if (solid) { c.fillStyle = solid; c.fill(); c.restore(); return; } c.lineJoin = 'round'; c.strokeStyle = PAPER; c.lineWidth = 1.6; c.stroke(); c.fillStyle = '#2e2628'; c.fill();
  c.strokeStyle = '#4c4043'; c.lineWidth = .9; c.beginPath(); c.moveTo(-3 * X, -11.4); c.quadraticCurveTo(-9 * X, -5, -7.4 * X, 5); c.stroke(); // 帽褶
  if (Z > -.35) { c.fillStyle = '#080607'; c.beginPath(); c.ellipse(3.6 * X, .6, 5.1 + 2.4 * Math.max(0, Z), 8.3, -.16 * X, 0, TAU); c.fill(); c.strokeStyle = '#5b4d50'; c.lineWidth = .9; c.stroke(); } c.restore();
}
function shadeDress(c, j, p, at, B, solid, arm, ink, look) {
  const oni = look.shade === 'oni';
  const back = p.th !== undefined && Math.sin(p.th) < -.3, sg = p.th === undefined || Math.cos(p.th) >= 0 ? 1 : -1;
  shadeTails(c, j, p, at, solid, 0, oni); if (solid) { shadePad(c, j.sF, j.eF, p.rot + p.to, solid, look.shade); if (oni) { const q = boneOf(look).head * (look.hs || 1) / 8.6; c.save(); c.translate(j.head.x, j.head.y); c.rotate(p.rot + p.to * .3 + p.hd * .6); c.scale(q, q); oniHood(c, p.th, solid); c.restore(); } return; }
  const w = B.wa + 1.6, L = (...q) => { c.beginPath(); q.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); }; c.lineCap = 'butt'; c.lineJoin = 'round';
  if (oni) { c.strokeStyle = SHD.lit; c.lineWidth = 1.5; L(at(.98, -B.ch * .8), at(.3, B.wa * .95)); L(at(.98, B.ch * .8), at(.3, -B.wa * .95)); } /* 交叉束带 */ else { if (!back) { c.strokeStyle = SHD.sil; c.lineWidth = 1.15; L(at(.96, -1.6 * sg), at(.68, 1.5 * sg), at(.94, B.ch * .85 * sg)); } c.strokeStyle = SHD.mid; c.lineWidth = .9; L(at(.7, B.ch * .7 * sg), at(.34, -B.wa * .9 * sg)); } // V 领和斜襟
  c.strokeStyle = SHD.mid; c.lineWidth = 3.8; L(at(.15, -w), at(.15, w)); c.strokeStyle = SHD.lit; c.lineWidth = .9; L(at(.24, -w), at(.24, w)); if (!back && oni) { const b = at(.15, 1.8 * sg); c.fillStyle = SHD.vio; blob2(c, b[0], b[1], 1.5); } else if (!back) { c.strokeStyle = SHD.sil; c.lineWidth = 1.2; const m = 1.6 * sg; L(at(.23, m - 1.7), at(.06, m), at(.23, m + 1.7)); }
  if (!p.wb) { arm(); c.fillStyle = ink; c.fill(); }
  // 贴身护腕、绑腿：上下两道箍，中间交叉缠带
  const wrap = (e, h, u0, u1, r0, r1) => { const q = (u, s) => { const nx = -(h.y - e.y), ny = h.x - e.x, d = Math.hypot(nx, ny) || 1, r = lerp(r0, r1, (u - u0) / (u1 - u0)) * s; return [lerp(e.x, h.x, u) + nx / d * r, lerp(e.y, h.y, u) + ny / d * r]; }; c.strokeStyle = SHD.lit; c.lineWidth = 1.5; L(q(u0, -1.15), q(u0, 1.15)); L(q(u1, -1.25), q(u1, 1.25)); c.lineWidth = .95; L(q(u0, -1), q(u1, 1)); L(q(u0, 1), q(u1, -1)); };
  for (const [e, h] of [[j.eB, j.hB], [j.eF, j.hF]]) wrap(e, h, .28, .8, B.el, B.wr * 1.2); for (const [k, f] of [[j.kB, j.fB], [j.kF, j.fF]]) wrap(k, f, .5, .88, B.kn * .85, B.an * 1.2);
}
// 半面具：贴着脸的下半圈，转身时跟着脸转到背后去
const shadeFace = (c, th, k) => dye(k, () => { if (k === 'oni') oniHood(c, th); shadeMask(c, th, k === 'oni'); });
function shadeMask(c, th = 0, oni) {
  if (Math.sin(th) < -.7) return;
  const T = [], U = [], X = (a, y) => Math.cos(a) * Math.sqrt(Math.max(0, 74.5 - y * y)); for (let e = -1.9; e <= 1.91; e += .19) { const a = th + e; if (Math.sin(a) < -.02) continue; const f = Math.cos(Math.min(1.57, Math.abs(e))), y0 = 4.9 - 2.5 * f, y1 = 6.6 + 1.7 * f; T.push([X(a, y0), y0]); U.push([X(a, y1), y1]); } if (T.length < 3) return;
  c.fillStyle = SHD.mask; c.beginPath(); for (const q of [...T, ...U.reverse()]) c.lineTo(...q); c.closePath(); c.fill(); c.strokeStyle = SHD.line; c.lineWidth = .8; c.stroke(); if (Math.sin(th + .5) > .1) { const a = th + .45; c.beginPath(); c.moveTo(X(a, 4), 4); c.lineTo(X(a + .25, 7), 7); if (oni) { c.moveTo(X(a - .5, 4.6), 4.6); c.lineTo(X(a - .35, 6.6), 6.6); c.lineTo(X(a - .05, 5.6), 5.6); } c.stroke(); }
}
// 残影：紫色剪影，留一道白眼
const shadeGhost = (c, p, q) => dye(p.look.shade, () => ghostOf(c, p, q));
function ghostOf(c, p, q) {
  const j = p.gj || (p.gj = solve(p.p, WEAPON.dagger.len, {}, boneOf(p.look))), a = p.full ? Math.min(.92, q * 1.9) : p.ink ? q * .3 : q * .5; c.globalAlpha = a; drawBody(c, j, p.p, p.look, { solid: p.ink ? SHD.ink : SHD.gh });
  if (!p.ink) shadeEye(c, j, p.p, p.look);
}
function shadeEye(c, j, p, look) { c.save(); c.translate(j.head.x, j.head.y); c.rotate(p.rot + p.to * .3 + p.hd * .6); const q = boneOf(look).head * (look.hs || 1) / 8.6; c.scale(q, q); c.fillStyle = SHD.eye; c.beginPath(); c.moveTo(.4, -1.3); c.quadraticCurveTo(3.4, .1, 6.6, 2.2); c.quadraticCurveTo(2.4, 3.1, .4, -1.3); c.fill(); c.restore(); }
// ---------- 特效 ----------
// 银紫细刃光：墨边很窄，紫光居中，银白亮线最利
function sslash(c, pts, w, seed, a = 1) { if (pts.length < 3) return; c.globalAlpha = a * .35; brush(c, pts, w * 1.9, SHD.vio, seed, { dry: 2, peak: 1.3 }); c.globalAlpha = a; brush(c, pts, w, SHD.body, seed + 1, { dry: 3, peak: 1.3 }); brush(c, pts, w * .66, SHD.vio, seed + 2, { dry: 1, peak: 1.3 }); brush(c, pts, w * .32, '#ffffff', seed + 3, { dry: 0, peak: 1.3 }); }
// 紫墨碎片：细长菱形
function slivers(c, n, r, u, seed, up = 1) { const a = c.globalAlpha; for (let i = 0; i < n; i++) { const t = hash(i, seed) * TAU, d = r * (.25 + .85 * hash(i, seed + 1)) * out3(u * 1.6), z = (3 + 5 * hash(i, seed + 2)) * (1 - u * .7); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * up + 22 * u * u); c.rotate(t + u * 3); c.globalAlpha = a * Math.min(1, (1 - u) * 2.5); c.fillStyle = [SHD.dk, SHD.lit, SHD.sil][i % 3]; poly(c, -z, 0, 0, -z * .32, z, 0, 0, z * .32); c.restore(); } c.globalAlpha = a; }
// 紫墨雾：横向飞白，不是一团圆云
function mist(c, n, r, u, seed, h = 50) { for (let i = 0; i < n; i++) { const y = -h * hash(i, seed), x = (hash(i, seed + 1) - .5) * r * 1.2, l = r * (.5 + .7 * hash(i, seed + 2)); c.globalAlpha = (1 - u) * (.3 + .35 * hash(i, seed + 3)); brush(c, linePts(x - l * .5 - u * 26, y - u * 10, x + l * .5, y - u * 16, 8 * (hash(i, seed + 4) - .5) * 2, 9), (7 + 11 * hash(i, seed + 5)) * (1 - u * .5), i % 3 ? SHD.mid : SHD.lit, seed + i, { dry: 5, peak: 1 }); } }
const starlit = (c, r, a = 1) => { c.globalAlpha = a; c.drawImage(glow(SHD.glow), -r, -r, r * 2, r * 2); c.fillStyle = '#fff'; star4(c, 0, 0, r * .8, 0); };
FXT.shade = {
  hcut(c, p, u) { const e = out3(u * 5), t = clamp((u - .3) / .7, 0, 1), r = p.r * 1.1; c.save(); c.rotate(p.a); sslash(c, cut(linePts(-r, 0, r, 0, r * .2, 16), t * .55, e), (2.4 + Math.min(r, 90) * .045) * (1 - t * .5), p.seed, 1 - t * t); c.restore(); c.globalAlpha = 1; slivers(c, 5, r * .75, u, p.seed); },
  burst(c, p, u) { c.globalAlpha = 1; slivers(c, 8, p.r * 1.1, u, p.seed); for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + p.seed, a = p.r * (.25 + .5 * u), b = p.r * (.6 + .6 * out3(u * 3)); c.globalAlpha = 1 - u; brush(c, linePts(Math.cos(t) * a, Math.sin(t) * a, Math.cos(t) * b, Math.sin(t) * b, 0, 6), 3.6 * (1 - u), i % 2 ? SHD.vio : '#fff', i, { dry: 0 }); } },
  gather(c, p, u) { const r = p.r * (1 - out3(u) * .8); c.globalAlpha = Math.min(1, u * 5) * .9; for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + p.seed + u * 2, a = r * .4, b = r * (.9 + .5 * hash(i, p.seed)); brush(c, linePts(Math.cos(t) * b, Math.sin(t) * b, Math.cos(t + .4) * a, Math.sin(t + .4) * a, 5, 7), 2.6, [SHD.ink, SHD.vio, SHD.sil][i % 3], i, { dry: 0 }); } },
  // 瞬影斩：贴地一线银光，身后拖着紫雾
  slashline(c, p, u) { const e = out3(u * 5), t = clamp((u - .25) / .75, 0, 1), L = p.L; c.save(); c.translate(-L * .5, 26); mist(c, 7, L, u, p.seed, 62); c.restore(); sslash(c, cut(linePts(-L, 4, 34, -8, -12, 26), t * .7, e), 9 * (1 - t * .7), p.seed, 1 - t * t); for (const [y, k] of [[-22, .7], [18, .55]]) sslash(c, cut(linePts(-L * .9, y + 4, 4, y - 6, -6, 20), t * .8, out3(u * 4)), 4 * k * 1.4 * (1 - t), p.seed + y + 30, (1 - t) * .8); },
  // 交叉斩痕：两刃先后划过，交点亮一下再炸成碎片
  xcut(c, p, u) { const t = clamp((u - .35) / .65, 0, 1), r = p.r * 1.16; for (const [i, a] of [[0, .68], [1, -.68], [2, 0]].slice(0, p.n || 2)) { const k = out3((u - i * .1) * 7); if (k <= 0) continue; const x = Math.cos(a) * r, y = Math.sin(a) * r; sslash(c, cut(linePts(-x, -y, x, y, i % 2 ? -9 : 9, 18), t * .5, k), r * .1 * (1 - t * .6), p.seed + i * 4, 1 - t * t); } if (u > .16 && u < .62) starlit(c, r * .42 * Math.sin((u - .16) / .46 * Math.PI), .95); if (u > .2) { c.globalAlpha = 1; slivers(c, 9, r, (u - .2) / .8, p.seed + 3); } },
  // 替身：紫墨短烟。bits 是傀儡散开，满身化成墨片
  cloud(c, p, u) { const e = out3(u * 2), r = p.r; for (let i = 0; i < 8; i++) { const t = hash(i, p.seed) * TAU, d = r * (.25 + .5 * hash(i, p.seed + 1)) * e, q = r * (.2 + .16 * hash(i, 8)) * (1 - u * .4); c.globalAlpha = (1 - u) * (i % 3 ? .55 : .42); c.fillStyle = [SHD.ink, SHD.mid, SHD.lit][i % 3]; blob2(c, Math.cos(t) * d, -36 - Math.sin(t) * d * .8 - u * 20, q); } for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - u; brush(c, arcPts(0, -36, r * e * (1 - i * .22), r * e * (.8 - i * .2), u * 3 + i * 2, u * 3 + i * 2 + 2.3, 18), 4 * (1 - u), [SHD.dk, SHD.vio, SHD.sil][i], p.seed + i, { dry: 3 }); }
    if (!p.bits) return; for (let i = 0; i < 30; i++) { const h = hash(i, 21), x = (hash(i, 22) - .5) * 26 * (1 + h), y = -6 - 84 * hash(i, 23), k = out3(u * 1.5), z = 3 + 7 * hash(i, 24); c.save(); c.translate(x + x * 3.4 * k, y + (y + 46) * .9 * k - 18 * k + 46 * u * u); c.rotate(i + u * 5); c.globalAlpha = Math.min(1, (1 - u) * 2); c.fillStyle = i % 4 ? i % 2 ? INK : SHD.ink : SHD.vio; poly(c, -z, 0, -z * .1, -z * .5, z, -z * .1, z * .2, z * .5); c.restore(); } },
  petal(c, p, u) { c.globalAlpha = Math.min(1, (1 - u) * 3); c.rotate(p.seed + p.t * 5); c.scale(1, .4 + .6 * Math.abs(Math.sin(p.t * 6 + p.seed))); c.fillStyle = p.seed % 3 ? p.seed % 3 > 1 ? SHD.lit : SHD.mid : SHD.dk; poly(c, -6, 0, 0, -2.6, 7, 0, 0, 2.6); },
  crown(c, p, u) { const e = out3(u * 2.2), r = p.r, t = clamp((u - .3) / .7, 0, 1); for (const m of [-1, 1]) { c.save(); c.scale(m, 1); sslash(c, cut(arcPts(r * .15, -r * .1, r * .95, r * .8, .2, -1.9, 20), t * .7, e), 7 * (1 - t * .6), p.seed + m, 1 - t * t); c.restore(); } c.globalAlpha = 1; c.save(); c.translate(0, -14); slivers(c, 12, r * 1.1, u, p.seed); c.restore(); },
  glint(c, p, u) { const r = p.r * Math.sin(Math.min(1, u * 1.15) * Math.PI); c.rotate(u * .4); starlit(c, r * 1.15); },
  skid(c, p, u) { for (let i = 0; i < 4; i++) { c.globalAlpha = (1 - u) * .85; brush(c, linePts(0, -2 - i * 4, -p.L * (1.2 - i * .2), -1 - i * 6), 4 * (1 - u), [SHD.ink, SHD.lit, SHD.vio, SHD.sil][i], p.seed + i, { dry: 2 }); } },
  // 千影杀起手：紫墨阵，左右分身一个个走出来
  u_ye(c, p, u) {
    const a = Math.min(1, u * 8, (1 - u) * 4), e = out3(u * 2.4), L = SKIN.ye[p.tm].look, q = p.pose || (p.pose = sample(C.seal, 1, {})), j = p.pj || (p.pj = solve(q, WEAPON.dagger.len, {}, boneOf(L)));
    c.save(); c.scale(1, .22); c.globalAlpha = a; for (const [r, w, col, s] of [[1, 13, SHD.ink, 0], [.97, 5, SHD.vio, 2], [.72, 4, SHD.sil, 4]]) for (let i = 0; i < 2; i++) brush(c, arcPts(0, 8, 155 * r * e, 155 * r * e, u * 2 + i * 3.14 + s, u * 2 + i * 3.14 + s + 2.7, 26), w, col, s + i, { dry: 2, peak: 1 }); c.restore(); c.save(); mist(c, 6, 260 * e, clamp(u, 0, .9), 7, 40); c.restore();
    for (let i = 3; i > 0; i--) for (const m of [-1, 1]) { const k = out3((u - (3 - i) * .03) * 2.6); c.save(); c.globalAlpha = a * (.9 - i * .2); c.translate(m * i * 45 * k, -i * 6 * k); drawBody(c, j, q, L, { solid: p.tm === 'oni' ? [0, '#4a2026', '#331a1e', SHD.ink][i] : ['', SHD.lit, '#6840a4', SHD.mid][i] }); shadeEye(c, j, q, L); c.restore(); }
  },
  // 斩痕逐渐汇聚：每一斩留一道细痕，越到收尾越往中心收拢，最后拧成一个交叉
  weave(c, p) {
    const A = p.B; if (p.w.act !== A || A.t > 1.62) { p.t = p.life; return; } c.translate(W.cam.x - p.x, 0); const s = clamp((A.t - 1.02) / .56, 0, 1), g = s * s * (3 - 2 * s), sp = Math.min(W.cam.vw * .36, 250);
    for (let i = 0; i < 11; i++) { const k = (A.t - .3 - i * .09) * 9; if (k <= 0) continue; const m = i % 2 ? 1 : -1, x = (hash(i, 3) - .5) * 2 * sp * (1 - g), y = -88 + (hash(i, 5) - .5) * 110 * (1 - g), a = lerp(m * (.15 + hash(i, 7) * .9), m * .66, g), L = lerp(120 + 70 * hash(i, 9), 150, g), q = linePts(-L, 0, L, 0, m * 16 * (1 - g), 16); c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = k > 3 ? .5 + .4 * g : 1; const n = cut(q, 0, out3(k)); if (n.length > 2) { brush(c, n, 4.6, SHD.mid, i, { dry: 2, peak: 1.2 }); brush(c, n, 1.9, i % 3 ? SHD.sil : '#fff', i + 2, { dry: 0, peak: 1.2 }); } c.restore(); }
    if (g > .2) { c.translate(0, -88); starlit(c, 46 * g, g); }
  },
  // 收尾：两把月牙刃从两侧划过中心，交叉的银紫斩痕炸开
  moonx(c, p, u) {
    const e = out3(u * 4), t = clamp((u - .45) / .55, 0, 1); c.globalAlpha = (1 - t) * .7; const g = 190 * e; c.drawImage(glow(SHD.glow), -g, -g, g * 2, g * 2); c.save(); c.translate(0, 40); mist(c, 9, 420, u, p.seed, 120); c.restore();
    for (const m of [-1, 1]) { const k = out3((u - (m > 0 ? .05 : 0)) * 6), L = 225; if (k <= 0) continue; c.save(); c.rotate(m * .66); sslash(c, cut(linePts(-L, 0, L, 0, m * 20, 28), t * .6, k), 20 * (1 - t * .6), p.seed + m, 1 - t * t); c.restore(); }
    if (u < .62) for (const m of [-1, 1]) { const k = out3(u * 7); c.save(); c.scale(m, 1); c.translate(-78 * k - 30 * (1 - k), 64); c.rotate(-.72); c.scale(3.3, -3.3); c.globalAlpha = clamp((.62 - u) * 5, 0, 1); shadeBlade(c, SHD.vio, 0); c.restore(); } // 双刃在中心交叉
    if (u < .55) starlit(c, 62 * Math.sin(Math.min(1, u / .55) * Math.PI)); c.globalAlpha = 1; slivers(c, 26, 250, u, p.seed + 5, .7);
  }
};
// 四角手里剑：银边、紫芯、中间一个孔
function shadeStar(c, r) { for (const [k, col] of [[1.1, INK], [1, SHD.sil], [.74, SHD.body]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, q = (l, d) => [Math.cos(a + d) * l * r, Math.sin(a + d) * l * r]; i ? c.lineTo(...q(k, 0)) : c.moveTo(...q(k, 0)); c.lineTo(...q(.34 * k, .36)); c.lineTo(...q(.4 * k, Math.PI / 4)); c.lineTo(...q(.34 * k, Math.PI / 2 - .36)); } c.closePath(); c.fill(); } c.fillStyle = SHD.vio; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); poly(c, r * .22, 0, r * .4, -r * .06, r * .62, 0, r * .4, r * .06); c.restore(); } c.fillStyle = SHD.hi; blob2(c, 0, 0, r * .17); c.fillStyle = INK; blob2(c, 0, 0, r * .1); }
// 手里剑飞行：拖尾是真走过的路线，往回飞时换成更亮更长的一条，另有一道细虚线指向夜刃
const shadeShot = (c, s) => dye(s.src.look.shade, () => shotOf(c, s));
function shotOf(c, s) {
  const T = s.tr || (s.tr = []), l = T[T.length - 1]; if (!l || Math.hypot(l[0] - s.x, l[1] - s.y) > 7) { T.push([s.x, s.y]); if (T.length > (s.ret ? 20 : 13)) T.splice(0, T.length - (s.ret ? 20 : 13)); } const q = [...T, [s.x, s.y]].map(([x, y]) => [x - s.x, s.y - y]), n = q.length;
  if (s.ret && s.src) { const dx = s.src.x - s.x, dy = s.y - s.src.y - 46; c.globalAlpha = .5; c.strokeStyle = SHD.vio; c.lineWidth = 1.6; c.setLineDash([7, 8]); c.lineDashOffset = -s.t * 120; c.beginPath(); c.moveTo(0, 0); c.lineTo(dx, dy); c.stroke(); c.setLineDash([]); }
  const rib = (w, col, a, from) => { c.globalAlpha = a; c.fillStyle = col; const L = [], R = [], k = Math.floor(n * from); for (let i = k; i < n; i++) { const A = q[Math.max(0, i - 1)], B = q[Math.min(n - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, h = w * (i - k) / (n - 1 - k || 1); L.push([q[i][0] - dy / d * h, q[i][1] + dx / d * h]); R.push([q[i][0] + dy / d * h, q[i][1] - dx / d * h]); } c.beginPath(); for (const v of [...L, ...R.reverse()]) c.lineTo(...v); c.fill(); };
  if (n > 2) { rib(9, SHD.mid, .5, 0); rib(5.5, SHD.vio, .8, .15); rib(2, s.ret ? '#fff' : SHD.sil, 1, .35); }
  for (let i = 0; i < 2; i++) { const t = s.t * 34 + i * Math.PI; c.globalAlpha = .8; brush(c, arcPts(0, 0, 20, 20, t, t + 1.9, 12), 2.8, i ? SHD.ink : SHD.sil, i + 2, { dry: 1, peak: 1.3 }); } c.globalAlpha = 1; c.rotate(s.t * 34); shadeStar(c, 19);
}
// 留在原地的紫墨分身：站稳后从上往下裂成墨片
const shadeClone = (c, z, u) => dye(z.src.look.shade, () => cloneOf(c, z, u));
function cloneOf(c, z, u) { const L = z.src.look, p = sample(C.seal, 1, {}), j = solve(p, WEAPON.dagger.len, {}, boneOf(L)); c.globalAlpha = Math.min(1, u * 8) * (.95 - u * .25); drawBody(c, j, p, L, { solid: SHD.ink }); c.globalAlpha *= .6; c.save(); c.translate(-2, -2); drawBody(c, j, p, L, { solid: SHD.lit }); c.restore(); c.globalAlpha = 1; shadeEye(c, j, p, L); for (let i = 0; i < 12; i++) { const k = clamp(u * 1.7 - hash(i, 4) * .7, 0, 1); if (!k) continue; const d = 4 + 5 * hash(i, 6); c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? SHD.lit : INK; c.save(); c.translate((hash(i, 1) - .5) * (24 + 50 * k), -10 - 76 * hash(i, 2) - 26 * k); c.rotate(i + k * 3); poly(c, -d, 0, 0, -d * .45, d, 0, 0, d * .45); c.restore(); } }

// ---------- 绯影鬼面 ----------
// 鬼面墨影：墨色双角、象牙面、两道斜红眼，淡淡浮一下就散
function oniMask(c, s, a) {
  c.save(); c.scale(s, s); c.globalAlpha = a * .5; for (const m of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.moveTo(m * 5, -15); c.quadraticCurveTo(m * 30, -24, m * 25, -62); c.quadraticCurveTo(m * 46, -30, m * 27, -6); c.closePath(); c.fill(); brush(c, [[m * 25, -14], [m * 34, 2], [m * 29, 19], [m * 15, 34], [m * 4, 46]], 11, INK, 6 + m, { dry: 6, peak: .6 }); }
  c.globalAlpha = a * .92; c.fillStyle = SHD.mask; c.beginPath(); c.moveTo(0, 32); c.bezierCurveTo(-9, 25, -22, 13, -23, -6); c.lineTo(-27, -24); c.quadraticCurveTo(-13, -15, 0, -11); c.quadraticCurveTo(13, -15, 27, -24); c.lineTo(23, -6); c.bezierCurveTo(22, 13, 9, 25, 0, 32); c.closePath(); c.fill();
  for (const m of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.moveTo(m * 3, 3); c.quadraticCurveTo(m * 11, -7, m * 20, -8); c.quadraticCurveTo(m * 17, 4, m * 3, 3); c.fill(); c.fillStyle = SHD.vio; c.beginPath(); c.moveTo(m * 5.5, 1.8); c.quadraticCurveTo(m * 12, -4.6, m * 18, -5.6); c.quadraticCurveTo(m * 14, 1.8, m * 5.5, 1.8); c.fill(); c.strokeStyle = SHD.lit; c.lineWidth = 1.6; c.beginPath(); c.moveTo(m * 19, 5); c.quadraticCurveTo(m * 11, 9, m * 9, 18); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, 17); c.lineTo(-4, 20); c.lineTo(0, 17.5); c.lineTo(4, 20); c.lineTo(8, 17); c.stroke(); c.restore();
}
// 红白直刃：淡墨残痕偏开一点、散得慢；红光窄，白芯宽，两头极尖
function rslash(c, pts, w, seed, a = 1, res = 1) {
  if (pts.length < 3) return; if (res) { c.globalAlpha = a * .5; brush(c, pts.map(q => [q[0] * 1.02, q[1] + w * .8]), w * 1.5, INK, seed + 7, { dry: 9, peak: .9 }); }
  const tip = (k, col, al) => { c.globalAlpha = a * al; c.fillStyle = col; const n = pts.length, L = [], R = []; pts.forEach((q, i) => { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(n - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, v = i / (n - 1), h = w * k * Math.min(v * 1.5, (1 - v) * 3.2, 1); L.push([q[0] - dy / d * h, q[1] + dx / d * h]); R.push([q[0] + dy / d * h, q[1] - dx / d * h]); }); c.beginPath(); for (const q of [...L, ...R.reverse()]) c.lineTo(...q); c.fill(); };
  tip(1.15, SHD.vio, .28); tip(.62, SHD.vio, 1); tip(.34, '#ffffff', 1);
}
// 红色碎光：直直飞开的短线
function embers(c, n, r, u, seed) { c.lineCap = 'round'; for (let i = 0; i < n; i++) { const t = hash(i, seed) * TAU, d = r * (.3 + .9 * hash(i, seed + 1)) * out3(u * 2), l = (5 + 9 * hash(i, seed + 2)) * (1 - u), C = Math.cos(t), S = Math.sin(t); c.globalAlpha = Math.min(1, (1 - u) * 2); c.strokeStyle = i % 3 ? SHD.vio : '#fff'; c.lineWidth = i % 3 ? 2 : 1.3; c.beginPath(); c.moveTo(C * d, S * d); c.lineTo(C * (d + l), S * (d + l)); c.stroke(); } }
// 淡墨残痕：长条干笔
function ash(c, n, r, u, seed, h) { for (let i = 0; i < n; i++) { const y = -h * hash(i, seed), x = (hash(i, seed + 1) - .5) * r * 1.1, l = r * (.45 + .6 * hash(i, seed + 2)); c.globalAlpha = (1 - u) * (i % 4 ? .5 : .75); brush(c, linePts(x - l * .5 - u * 34, y, x + l * .5, y - 7, 6 * (hash(i, seed + 4) - .5), 9), (i % 4 ? 8 : 3.4) * (1 - u * .5) * (.6 + hash(i, 9)), i % 4 ? SHD.ink : SHD.lit, seed + i, { dry: 9, peak: .8 }); } }
const ONI = {
  hcut(c, p, u) { const e = out3(u * 7), t = clamp((u - .25) / .75, 0, 1), r = p.r * 1.16; c.save(); c.rotate(p.a); rslash(c, cut(linePts(-r, 0, r, 0, r * .05, 14), t * .6, e), (2.6 + Math.min(r, 90) * .045) * (1 - t * .6), p.seed, 1 - t * t); c.restore(); embers(c, 6, r * .8, u, p.seed); },
  burst(c, p, u) { embers(c, 11, p.r * 1.15, u, p.seed); },
  slashline(c, p, u) { const e = out3(u * 6), t = clamp((u - .2) / .8, 0, 1), L = p.L; c.save(); c.translate(-L * .5, 24); ash(c, 8, L, u, p.seed, 58); c.restore(); rslash(c, cut(linePts(-L, 2, 46, -4, -3, 26), t * .8, e), 8 * (1 - t * .7), p.seed, 1 - t * t); rslash(c, cut(linePts(-L * .8, -20, 10, -12, 2, 20), t * .9, out3(u * 4)), 3.4 * (1 - t), p.seed + 30, (1 - t) * .9, 0); },
  xcut(c, p, u) { const t = clamp((u - .3) / .7, 0, 1), r = p.r * 1.25; for (const [i, a] of [[0, .74], [1, -.74], [2, 0]].slice(0, p.n || 2)) { const k = out3((u - i * .06) * 9); if (k <= 0) continue; const x = Math.cos(a) * r, y = Math.sin(a) * r; rslash(c, cut(linePts(-x, -y, x, y, 2, 18), t * .4, k), r * .085 * (1 - t * .75), p.seed + i * 4, 1 - t * t); } if (u > .1 && u < .45) starlit(c, r * .5 * Math.sin((u - .1) / .35 * Math.PI), .95); if (u > .15) embers(c, 11, r, (u - .15) / .85, p.seed + 3); },
  cloud(c, p, u) { const e = out3(u * 2), r = p.r; for (let i = 0; i < 9; i++) { const k = i % 3, a0 = hash(i, p.seed) * TAU + u * 2.4, d = r * (.4 + .65 * hash(i, p.seed + 1)) * e; c.globalAlpha = (1 - u) * (k ? .68 : .85); brush(c, arcPts(0, -38 - u * 12, d, d * .85, a0, a0 + 1.7 + hash(i, 5), 14), (k ? 15 : 6) * (1 - u * .5), k ? k > 1 ? INK : SHD.ink : SHD.lit, p.seed + i, { dry: 7, peak: .9 }); } const a = Math.sin(clamp((u - .05) / .85, 0, 1) * Math.PI); if (r > 60 && a > .02) { c.save(); c.translate(0, -50 - u * 24); oniMask(c, (p.bits ? 1.15 : .8) * (.85 + .25 * e), a * .9); c.restore(); } if (p.bits) { c.save(); c.translate(0, -42); embers(c, 12, r * 1.2, u, p.seed); c.restore(); } },
  // 红叶和细碎光片
  petal(c, p, u) { c.globalAlpha = Math.min(1, (1 - u) * 3); c.rotate(p.seed + p.t * 4); c.scale(1, .5 + .5 * Math.abs(Math.sin(p.t * 6 + p.seed))); c.fillStyle = p.seed % 4 ? p.seed % 2 ? SHD.lit : SHD.mid : INK; if (p.seed % 3) { poly(c, -6, 0, 0, -2, 7, 0, 0, 2); return; } c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * .52, r = i % 2 ? 6.4 : 2.2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  crown(c, p, u) { const e = out3(u * 2.6), r = p.r, t = clamp((u - .25) / .75, 0, 1); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) / 7 * Math.PI, l = r * (.6 + .5 * hash(i, p.seed)) * e, C = Math.cos(a), S = Math.sin(a) * .8; c.globalAlpha = (1 - u) * .8; brush(c, linePts(C * l * .3, S * l * .2, C * l, S * l, 4 * C), 6 * (1 - u * .7), i % 3 ? INK : SHD.lit, i + p.seed, { dry: 7, peak: 1.4 }); } for (const m of [-1, 1]) rslash(c, cut(linePts(-m * r, -r * .95, m * r * .8, -2, 0, 16), t * .6, e), 5.5 * (1 - t * .6), p.seed + m, 1 - t * t, 0); },
  weave(c, p) { FXT.shade.weave(c, p); const A = p.B; if (p.t >= p.life) return; const q = clamp((A.t - .62) / .88, 0, 1), a = Math.sin(q * Math.PI); if (a > .02) { c.translate(0, -84 - q * 8); oniMask(c, 1.5 + q * .35, a * .66); } },
  moonx(c, p, u) {
    const t = clamp((u - .28) / .5, 0, 1); if (u < .5) { const g = 170 * out3(u * 6); c.globalAlpha = (1 - u * 2) * .7; c.drawImage(glow(SHD.glow), -g, -g, g * 2, g * 2); } c.save(); c.translate(0, 46); ash(c, 9, 440, u, p.seed, 130); c.restore();
    // 两侧的刀光同一瞬间爆开，很快收掉
    for (const [a, L, y, w] of [[.62, 250, 0, 17], [-.62, 250, 0, 17], [.3, 200, -18, 7], [-.3, 200, 20, 7], [1.05, 150, 4, 6], [-1.05, 150, -4, 6]]) { c.save(); c.translate(0, y); c.rotate(a); if (t < 1) rslash(c, cut(linePts(-L, 0, L, 0, 3, 26), t * .5, out3(u * 9)), w * (1 - t * .8), p.seed + a * 9, 1 - t * t, w > 9); c.restore(); }
    if (u < .36) starlit(c, 110 * Math.sin(u / .36 * Math.PI)); embers(c, 34, 260, u, p.seed + 5);
  }
};
FXT.oni = {}; for (const k in FXT.shade) { const fn = ONI[k] || FXT.shade[k]; FXT.oni[k] = (c, p, u) => dye('oni', () => fn(c, p, u)); }
const uOni = FXT.oni.u_ye; FXT.oni.u_ye = (c, p, u) => { const a = Math.sin(Math.min(1, u * 1.15) * Math.PI); c.save(); c.translate(0, -128); if (a > 0) dye('oni', () => oniMask(c, 1.7, a * .55)); c.restore(); uOni(c, p, u); };
