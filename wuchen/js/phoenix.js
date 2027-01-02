// 青羽的两款朱雀系皮肤：朱雀翎羽、丹凰天弓。这里是半透明朱雀、箭矢和全部特效，衣服与长弓在 phoenixwear.js
// 只管画，不碰动作、判定和数值。不用 Math.random，换不换皮肤战斗过程一模一样
const PHX = {
  zhu: { line: '#6b0f14', dk: '#9c1c1e', md: '#d8392b', lt: '#ff7a48', hi: '#ffce7a', wh: '#fff4d4', eye: '#ffe9a8', root: '#ff9a5c', tip: '#c9261f', edge: '#ffd68a', body: 'rgba(222,66,46,.66)', far: 'rgba(168,30,30,.5)', mist: '#e2482f', dust: ['#d8392b', '#ffb45e', '#9c1c1e', '#ff7a48', '#ffe6a8'] },
  dan: { line: '#a8481f', dk: '#c9642f', md: '#f2a24c', lt: '#ffd48e', hi: '#fff0c8', wh: '#fffdf4', eye: '#e0452c', root: '#fff8e6', tip: '#f0674a', edge: '#d98a35', body: 'rgba(255,246,222,.82)', far: 'rgba(250,205,160,.62)', mist: '#ffdca0', dust: ['#fffaf0', '#ffc98a', '#f0674a', '#fff0c8', '#f2a24c'] }
};
PALE['#d8392b'] = '#ffe3b0'; PALE['#eb8a4e'] = '#fff3dc';
for (const k in PHX) { const K = PHX[k]; TCM[k] = { '#1d5551': K.line, '#4fb9ad': K.md, '#a4dcdc': K.lt, '#dff6f6': K.hi }; }
const phx = (f, fn, o) => { if (f.look.phx) P({ k: 'fx', fn, x: f.x, y: f.y, dir: f.dir, col: f.look.col, life: .5, seed: 7, tm: f.look.fxs, ...o }); };
const DEG = Math.PI / 180;
// 一片羽毛：羽根到羽尖两种颜色，中间一根亮羽轴。b 是弯的方向
function plume(c, K, x, y, a, L, w, b = .12, al = 1, far = 0) {
  if (L < 2 || al <= .02) return; const C = Math.cos(a), S = Math.sin(a), R = (f, d) => [x + C * f * L - S * d * L, y + S * f * L + C * d * L], p0 = [x, y], p1 = R(.5, b), p2 = R(1, b * .3), m = R(.5, b * .62);
  sweep(c, p0, p1, p2, w, far ? K.far : K.root, al * .62, .5); sweep(c, m, R(.78, b * .85), p2, w * .86, K.tip, al * (far ? .5 : .72), .35); sweep(c, p0, p1, p2, w * .13 + .5, K.edge, al * (far ? .6 : .95), .4);
}
// 一只翅膀：三节骨头，飞羽、覆羽从骨头上长出来。dir -1 往后、1 往前；f 0~1 从压下到扬起，f2 是慢半拍的翅尖
function spiritWing(c, K, x, y, dir, s, f, f2, g, al, far) {
  const A = [lerp(192, 238, f), lerp(160, 222, f), lerp(138, 232, f2)], len = [40, 46, 56].map(v => v * s * (.35 + .65 * g)), P0 = [[0, 0]]; A.forEach((a, i) => { const p = P0[i], t = lerp(100, a, .25 + .75 * g) * DEG; P0.push([p[0] + Math.cos(t) * len[i], p[1] + Math.sin(t) * len[i]]); });
  c.save(); c.translate(x, y); c.scale(-dir, 1); const B = crv(P0, 6), at = u => { const q = clamp(u, 0, 1) * (B.length - 1), i = Math.min(B.length - 2, Math.floor(q)), t = q - i; return [lerp(B[i][0], B[i + 1][0], t), lerp(B[i][1], B[i + 1][1], t)]; }, a3 = lerp(100, A[2], g), lag = (f2 - f) * .5;
  // 飞羽：翅尖朝外散开，越往身体越朝下
  for (let i = 15; i >= 0; i--) { const u = i / 15, [px, py] = at(.16 + .84 * u), q = Math.pow(1 - u, .72), a = lerp(a3 - 4, 96, q) * DEG, L = lerp(94, 46, Math.pow(1 - u, .8)) * (1 - .1 * (i % 2)) * s * (.4 + .6 * g); plume(c, K, px, py, a, L, (15 - 2 * u) * s, .1 + lag * .4, al, far); }
  // 两层覆羽
  for (let i = 11; i >= 0; i--) { const u = i / 11, [px, py] = at(.06 + .84 * u), a = lerp(a3 + 6, 104, Math.pow(1 - u, .7)) * DEG, L = lerp(46, 28, 1 - u) * s * (.5 + .5 * g); sweep(c, [px, py], [px + Math.cos(a + .14) * L * .5, py + Math.sin(a + .14) * L * .5], [px + Math.cos(a) * L, py + Math.sin(a) * L], 12 * s, far ? K.far : i % 2 ? K.lt : K.root, al * .72, .5); sweep(c, [px, py], [px + Math.cos(a + .14) * L * .5, py + Math.sin(a + .14) * L * .5], [px + Math.cos(a) * L, py + Math.sin(a) * L], 1.6 * s, K.edge, al * .9, .4); }
  for (let i = 0; i < 12; i++) { const [px, py] = at(.04 + i * .075), a = lerp(a3, 110, 1 - i / 12) * DEG, L = 15 * s; sweep(c, [px, py], [px + Math.cos(a + .3) * L * .5, py + Math.sin(a + .3) * L * .5], [px + Math.cos(a) * L, py + Math.sin(a) * L], 8 * s, K.md, al * .6, .5); }
  const W = (w) => u => w * s * (1 - u * .8) + .3; streak(c, B, W(8), K.line, al * .55); streak(c, B, W(5.4), far ? K.lt : K.hi, al * .9); streak(c, B, W(2), K.wh, al); c.restore();
}
// 鸟首：长喙微弯，羽冠往后卷
function birdHead(c, K, k, al, cry) {
  const S = (q, w, col, a = 1, n = 6) => streak(c, crv(q, n), u => w * Math.pow(1 - u, .7) + .4, col, a * al), sw = i => Math.sin(k * .55 + i);
  for (let i = 0; i < 6; i++) { const t = i / 5, L = 34 + 26 * Math.sin(t * 3), y = -9 + t * 9, q = [[5 - t * 11, y + 1], [-5 - L * .12, y - 11 + t * 9 + sw(i)], [-L * .55, y - 19 + t * 17 + sw(i + 1) * 2], [-L * 1.02, y - 12 + t * 18 + sw(i + 2) * 4], [-L * 1.3, y + 4 + t * 15 + sw(i + 3) * 5]]; S(q, 7.5, K.line, .5); S(q, 6, i % 2 ? K.tip : K.root, .85); S(q, 1.7, K.edge, 1); c.globalAlpha *= 1; const e = q[4]; sweep(c, [e[0] + 4, e[1] - 8], [e[0] - 4, e[1] - 2], [e[0], e[1] + 7], 6, K.tip, al * .85, .5); sweep(c, [e[0] + 3, e[1] - 6], [e[0] - 2, e[1] - 1], [e[0], e[1] + 4], 1.8, K.hi, al, .5); }
  const G = c.globalAlpha; c.globalAlpha = G * al; c.fillStyle = K.line; c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(-11, -10, 2, -11); c.quadraticCurveTo(12, -10, 15, -3); c.quadraticCurveTo(28, -3, 36, 4.6); c.quadraticCurveTo(25, 1.8, 15, 4); c.quadraticCurveTo(8, 11, -4, 10.5); c.closePath(); c.fill(); c.fillStyle = K.root; c.beginPath(); c.moveTo(-9, 3.4); c.quadraticCurveTo(-9.6, -9, 2, -9.8); c.quadraticCurveTo(11, -9, 14, -2.4); c.quadraticCurveTo(8, 8.6, -4, 9); c.closePath(); c.fill();
  c.save(); c.translate(12, 3.4); c.rotate(.14 + cry * .34); wFill(c, K.line, [[-2, -1], [17, .6], [4, 4.6], [-2, 4]]); wFill(c, K.lt, [[-1, 0], [14, .8], [4, 3.2], [-1, 3]]); c.restore(); c.fillStyle = K.hi; c.beginPath(); c.moveTo(13.4, -2.2); c.quadraticCurveTo(26, -2.2, 34, 3.9); c.quadraticCurveTo(24, .9, 13.4, 2.8); c.fill();
  c.fillStyle = K.line; c.beginPath(); c.moveTo(-1, -4.6); c.quadraticCurveTo(6, -7, 12.4, -1.4); c.quadraticCurveTo(5, .4, -1, -4.6); c.fill(); c.fillStyle = K.eye; c.beginPath(); c.moveTo(1.6, -4); c.quadraticCurveTo(6, -5.2, 10.4, -1.7); c.quadraticCurveTo(5.6, -1, 1.6, -4); c.fill(); c.globalAlpha = G; sweep(c, [-4, -8.4], [4, -9], [13, -3], 2.4, K.tip, al, .5); sweep(c, [-8, 3], [-3, 6], [5, 5], 3, K.lt, al * .8);
}
// 整只朱雀，胸口在原点、头朝 +x。o.k 时间，o.f 扇翼 0~1，o.f2 翅尖，o.g 展开程度，o.a 浓度，o.out 0~1 化成光羽，o.wings 只画双翼
function spiritBird(c, K, o) {
  const { s, k, f, f2 } = o, g = o.g === undefined ? 1 : o.g, out = o.out || 0, al = (o.a === undefined ? 1 : o.a) * (1 - out * out), A0 = c.globalAlpha, sw = i => Math.sin(k * .42 + i); if (al <= .02) return; c.save(); c.scale(s, s); const bob = (.5 - f) * 9; c.translate(0, bob);
  // 身后一层暖雾
  for (const [x, y, r, a] of [[-10, -20, 120, .3], [-70, 30, 80, .22], [38, -62, 54, .3]]) { c.globalAlpha = A0 * al * a; c.drawImage(wash(K.mist), x - r, y - r * .7, r * 2, r * 1.4); } c.globalAlpha = A0;
  spiritWing(c, K, 14, -14, 1, .74, f, f2, g, al * .8, 1);
  if (!o.wings) {
    // 长尾羽：七根，末端有翎眼，跟着气流慢慢摆
    for (let i = 0; i < 7; i++) { const t = i - 3, L = (i % 2 ? 1 : .8) * (150 + 16 * hash(i, 4)) * (.4 + .6 * g) * (o.tail || 1), d = .1 + t * .1, q = []; for (let j = 0; j <= 7; j++) { const u = j / 7, w = Math.sin(k * .38 - u * 3.4 + i * .7) * 15 * u + Math.sin(u * 4.2 + i) * 9 * u; q.push([-36 - L * u * Math.cos(d * u * 1.6), 16 + L * (u * .2 + u * u * (.28 + t * .075)) + w]); } const Q = crv(q, 4), e = q[7], r = q[6], a = Math.atan2(e[1] - r[1], e[0] - r[0]); streak(c, Q, u => 2 + 11 * Math.pow(Math.sin(Math.min(1, u * .95 + .05) * Math.PI), .8), i % 2 ? K.root : K.tip, al * .5); streak(c, Q, u => 2.4 * (1 - u * .6), K.edge, al * .95); for (let j = 9; j < Q.length - 3; j += 4) { const p = Q[j], n = Q[j + 2], dx = n[0] - p[0], dy = n[1] - p[1], dd = Math.hypot(dx, dy) || 1; for (const m of [-1, 1]) sweep(c, p, [p[0] + dx * .7 - dy / dd * 5 * m, p[1] + dy * .7 + dx / dd * 5 * m], [n[0] + dx * .5 - dy / dd * 8 * m, n[1] + dy * .5 + dx / dd * 8 * m], 2.6, K.tip, al * .55, .4); } plume(c, K, r[0], r[1], a, 42, 19, .16, al); c.globalAlpha = A0 * al * .9; c.fillStyle = K.hi; c.beginPath(); c.ellipse(r[0] + Math.cos(a) * 20, r[1] + Math.sin(a) * 20, 6, 3.6, a, 0, TAU); c.fill(); c.fillStyle = K.tip; c.beginPath(); c.ellipse(r[0] + Math.cos(a) * 21, r[1] + Math.sin(a) * 21, 3, 1.9, a, 0, TAU); c.fill(); c.globalAlpha = A0; }
    // 四条更长的飘羽，末端卷起来
    for (let i = 0; i < 4; i++) { const L = (205 + 30 * hash(i, 9)) * (.35 + .65 * g) * (o.tail || 1), h = (i - 1.5) * 26, q = [[-34, 14]]; for (let j = 1; j <= 6; j++) { const u = j / 6; q.push([-34 - L * u, 16 + 34 * u + h * u + Math.sin(u * 5.4 + i * 1.3 - k * .3) * 20 * u]); } const e = q[6], m = i % 2 ? 1 : -1; q.push([e[0] - 20, e[1] + 9 * m], [e[0] - 25, e[1] + 24 * m], [e[0] - 12, e[1] + 30 * m]); const Q = crv(q, 4); streak(c, Q, u => 9 * Math.sin(Math.min(1, u * .97 + .03) * Math.PI) + .4, i % 2 ? K.lt : K.tip, al * .5); if (K.root[1] === 'f' && K.root[2] === 'f' && K.root[3] === 'f') streak(c, Q, u => 4 * (1 - u * .7), K.md, al * .6); streak(c, Q, u => 2.6 * (1 - u * .7), K.hi, al * .95); }
    // 身体和弯颈
    const nx = 3 * sw(1), B = crv([[-44, 18], [-24, 12], [0, 2], [20, -12], [31, -32], [32 + nx * .4, -52], [40 + nx, -70]], 6), W = u => lerp(6, 38, Math.min(1, u * 2.6)) * (u < .42 ? 1 : lerp(1, .42, Math.pow((u - .42) / .58, .8))); streak(c, B, u => W(u) + 3, K.line, al * .4); streak(c, B, W, K.body, al); streak(c, B.map(([x, y]) => [x + 2, y + 2.4]), u => W(u) * .42, K.hi, al * .5);
    const sc = new Path2D(); for (let i = 3; i < B.length - 3; i += 1.5) { const j = Math.floor(i), p = B[j], n = B[j + 1], dx = n[0] - p[0], dy = n[1] - p[1], d = Math.hypot(dx, dy) || 1, w = W(j / B.length) * .5, N = m => [p[0] - dy / d * m * w, p[1] + dx / d * m * w]; for (const m of (i * 2) % 2 ? [-.5, .1, .66] : [-.78, -.2, .4]) { const a = N(m - .24), b = N(m + .24), t = N(m); sc.moveTo(...a); sc.quadraticCurveTo(t[0] - dx / d * 9, t[1] - dy / d * 9, ...b); } } c.globalAlpha = A0 * al * .75; c.lineWidth = 1.3; c.strokeStyle = K.edge; c.stroke(sc); c.globalAlpha = A0;
    for (const m of [-1, 1]) { const q = B.map((p, i) => { const r = B[Math.min(B.length - 1, i + 1)], l = B[Math.max(0, i - 1)], dx = r[0] - l[0], dy = r[1] - l[1], d = Math.hypot(dx, dy) || 1, w = W(i / (B.length - 1)) * .5 * m; return [p[0] - dy / d * w, p[1] + dx / d * w]; }); streak(c, q, u => 2.6 * Math.sin(u * 2.9 + .15), K.line, al * .6); streak(c, q, u => 1.5 * Math.sin(u * 2.9 + .15), K.hi, al); }
    for (let i = 0; i < 9; i++) { const j = 14 + i * 2, p = B[Math.min(B.length - 2, j)], L = 17 + 9 * hash(i, 3); sweep(c, [p[0] - 4, p[1]], [p[0] - L * .6, p[1] + 1 + sw(i) * 2], [p[0] - L, p[1] + 9 + sw(i) * 3], 6, i % 2 ? K.tip : K.lt, al * .8, .3); sweep(c, [p[0] - 4, p[1]], [p[0] - L * .6, p[1] + 1 + sw(i) * 2], [p[0] - L, p[1] + 9 + sw(i) * 3], 1.3, K.edge, al, .3); }
    c.save(); c.translate(45 + nx, -78); c.rotate(-.08 + .05 * sw(0)); c.scale(1.22, 1.22); birdHead(c, K, k, al, o.cry || 0); c.restore();
  }
  spiritWing(c, K, 0, -10, -1, 1, f, f2, g, al, 0);
  // 散开：一片片光羽飘走
  if (out > 0) for (let i = 0; i < 26; i++) { const t = clamp(out * 1.5 - hash(i, 2) * .5, 0, 1); if (!t || t >= 1) continue; c.globalAlpha = A0 * Math.sin(t * Math.PI); plume(c, K, (hash(i, 3) - .6) * 260 - 26 * t, (hash(i, 5) - .6) * 120 + 40 * t * (hash(i, 6) - .3), 2 + hash(i, 7) * 3 + t * 2, 13 + 9 * hash(i, 8), 6, .2, .95); }
  c.globalAlpha = A0; c.restore();
}
// 扇翼的节奏：下压快、上扬慢，翅尖慢半拍
const flap = t => { const q = t % 1; return q < .42 ? .5 + .5 * Math.cos(q / .42 * Math.PI) : .5 - .5 * Math.cos((q - .42) / .58 * Math.PI); };

// ---------- 箭 ----------
// 羽箭本体：+x 是箭头
function phxArrow(c, K, kind, L) { const d = kind === 'dan'; wFill(c, K.line, [[L * .5 + 13, 0], [L * .5 - 5, -6.6], [L * .5 - .6, -1.9], [-L * .5, -1.9], [-L * .5, 1.9], [L * .5 - .6, 1.9], [L * .5 - 5, 6.6]]); wFill(c, d ? K.tip : '#a81f20', [[L * .5, -.9], [-L * .5, -.9], [-L * .5, .9], [L * .5, .9]]); wFill(c, d ? K.hi : K.hi, [[L * .5 + 11, 0], [L * .5 - 3.2, -4.8], [L * .5, 0]]); wFill(c, d ? K.md : '#e59a35', [[L * .5 + 11, 0], [L * .5 - 3.2, 4.8], [L * .5, 0]]); for (const m of [-1, 1]) for (let i = 0; i < 2; i++) sweep(c, [-L * .5 + 8 - i * 5, 0], [-L * .5 - 2 - i * 5, m * 7], [-L * .5 - 13 - i * 7, m * (6 - i * 2)], 6.4, i ? K.root : K.tip, 1, .5); }
function phxShot(c, s) {
  const kind = s.src.look.phx, K = PHX[kind], d = kind === 'dan', k = s.t * 30, in0 = Math.min(1, s.t * 14); c.rotate(Math.atan2(-s.vy, s.vx)); if (s.vx < 0) c.scale(1, -1);
  const tail = (L, w, col, a, y = 0, m = 1) => sweep(c, [8, 0], [-L * .5 * in0, y * .6 + Math.sin(k * .4 + y) * w * .25 * m], [-L * in0, y + Math.sin(k * .4 + 1 + y) * w * .35 * m], w, col, a, .16);
  if (s.kind === 'ice') { // 霜穿：火羽锋
    c.globalAlpha = .9; c.drawImage(glow(K.lt), -95, -44, 175, 88); c.globalAlpha = 1; tail(185, 24, K.line, .4, 0, .3); tail(172, 18, K.md, .8, 0, .3); tail(150, 10, K.hi, .95, 0, .3); tail(120, 4, K.wh, 1, 0, .2);
    for (let i = 3; i >= 0; i--) for (const m of [-1, 1]) plume(c, K, 14 - i * 13, m * 3, Math.PI - m * (.5 - i * .07 + .04 * Math.sin(k * .6 + i)), 52 - i * 3, 15, m * .12, .95);
    if (d) for (const m of [-1, 1]) { c.save(); c.scale(1, m); streak(c, crv([[10, 12], [-20, 23 + 2 * Math.sin(k * .3)], [-56, 17], [-88, 25], [-98, 16], [-88, 12]], 5), u => 3.4 * Math.sin(u * 2.9 + .1), K.md, .75); c.restore(); } else for (let i = 0; i < 4; i++) lick(c, -12 - i * 26, (i % 2 ? 1 : -1) * 7, 32, 4.5, (i % 2 ? -1 : 1) * .2 + .1 * Math.sin(k + i), i % 2 ? K.lt : K.tip);
    wFill(c, K.line, [[60, 0], [12, -14], [-8, -4], [-2, 0], [-8, 4], [12, 14]]); wFill(c, d ? K.wh : K.hi, [[55, 0], [12, -10.4], [-2, 0]]); wFill(c, d ? K.md : K.md, [[55, 0], [12, 10.4], [-2, 0]]); wFill(c, d ? K.tip : K.wh, [[49, 0], [14, -2.4], [4, 0], [14, 2.4]]); return;
  }
  const n = s.m === 1.15 && s.life === .46 ? s.a === -.34 ? 1 : s.a === -.2 ? 2 : 3 : 0, L = s.big ? 84 : 52, w = s.big ? 10 : 7; // 三连矢一箭比一箭羽光多
  c.globalAlpha = .55; c.drawImage(glow(K.lt), -L * .7, -w * 1.5, L * 1.2, w * 3); c.globalAlpha = 1;
  if (d) { tail(L * 1.25, w * .9, K.md, .8, 0, .5); tail(L * 1.1, w * .52, K.wh, .95, 0, .5); tail(L * .8, w * .3, K.tip, .7, 3); } else { tail(L, w * 1.35, K.dk, .6); tail(L * .92, w, K.md, .9); tail(L * .7, w * .5, K.hi, 1); lick(c, -L * .3, 0, L * .42, w * .32, .3 * Math.sin(k), K.lt); }
  for (let i = 0; i < n; i++) for (const m of [-1, 1]) { const q = L * (.34 + i * .3); plume(c, K, -6 - i * 15, m * 1.5, Math.PI - m * (.34 - i * .05 + .05 * Math.sin(k * .5 + i)), q * .8, 7.5 - i, m * .1, .85 - i * .12); }
  c.scale(s.big ? .92 : .7, s.big ? .92 : .7); phxArrow(c, K, kind, 40);
}

// ---------- 特效 ----------
// 一把散开的小羽片
function feathers(c, K, n, r, u, seed, up = 10, a = 1) { for (let i = 0; i < n; i++) { const t = i / n * TAU + hash(i, seed) * .9, d = r * (.35 + .75 * hash(i, seed + 1)) * out3(u * 1.5), q = (9 + 8 * hash(i, seed + 2)) * (1 - u * .35), x = Math.cos(t) * d + Math.sin(u * 7 + i) * 5 * u, y = Math.sin(t) * d * .8 - up * u + 24 * u * u; plume(c, K, x, y, t + Math.sin(u * 6 + i) * .7 + u, q, q * .42, .18, a * Math.min(1, (1 - u) * 2.2)); } }
const ring3 = (c, K, x, y, r, w, a, sq = .2) => { c.save(); c.translate(x, y); c.scale(1, sq); for (const [col, m] of [[K.line, 1], [K.md, .7], [K.hi, .28]]) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = Math.max(.3, w * m); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.restore(); };
const pK = p => PHX[p.tm];
const PFX = {
  // 命中：箭头方向一束光刺，加几片羽
  hpierce(c, p, u) { const K = pK(p), r = p.r, e = out3(u * 2.6); c.save(); c.rotate(p.a || 0); for (let i = -3; i <= 3; i++) { const t = i * .27, L = r * (1.75 - Math.abs(i) * .24) * e; for (const [w, col] of [[6, K.line], [4, i % 2 ? K.tip : K.md], [1.5, K.wh]]) sweep(c, [Math.cos(t) * L * .25 * (1 + u * 2), Math.sin(t) * L * .25 * (1 + u * 2)], [Math.cos(t) * L * .6, Math.sin(t) * L * .6], [Math.cos(t) * L, Math.sin(t) * L], w * (1 - u), col, .95, .4); } c.restore(); feathers(c, K, p.r > 30 ? 8 : 5, r * 1.5, u, p.seed, 12); },
  flake(c, p, u) { const K = pK(p); ring3(c, K, 0, 0, 30 * out3(u * 2), 5 * (1 - u), 1 - u, 1); feathers(c, K, 9, 46, u, p.seed, 14); },
  // 霜穿沿途：原来结冰棱的地方，换成竖起的火羽
  frost(c, p, u) { const K = pK(p), k = Math.min(1, u * 8), a = 1 - clamp((u - .5) * 2, 0, 1); for (let i = 0; i < 3; i++) plume(c, K, (i - 1) * 9, 4, -Math.PI / 2 + (i - 1) * .24 + .07 * Math.sin(p.t * 12 + i), (26 + 20 * hash(i, p.seed)) * k * (1 - u * .25), 11, (i - 1) * .1, a); if (p.tm === 'zhu') for (let i = 0; i < 2; i++) lick(c, (i ? 7 : -7), 2, 22 * k * a, 4, Math.PI / 2 + .2 * Math.sin(p.t * 16 + i), i ? K.lt : K.tip); },
  splash(c, p, u) { const K = pK(p), e = out3(u * 2); for (let i = 0; i < 5; i++) { const t = -Math.PI * (i + .5) / 5, L = p.r * (.6 + .55 * hash(i, p.seed)) * e; for (const [w, col] of [[6, K.md], [2, K.hi]]) sweep(c, [Math.cos(t) * L * .25, Math.sin(t) * L * .25], [Math.cos(t) * L * .6, Math.sin(t) * L * .7], [Math.cos(t) * L, Math.sin(t) * L], w * (1 - u), col, 1 - u, .4); } ring3(c, K, 0, 0, p.r * .8 * e, 4 * (1 - u), 1 - u); plume(c, K, 0, -20 * e, -1.5 + u * 3, 14, 5, .2, 1 - u); },
  // 三连矢：每道箭路一条羽光
  fan(c, p, u) { const K = pK(p), e = out3(u * 3), a = clamp((u - .2) / .8, 0, 1), L = 220; p.a.forEach(t => { const P2 = r => [r * Math.cos(t), -r * Math.sin(t)], A = P2(10 + L * a * .8), B = P2(10 + L * e), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; for (const [w, col] of [[9, K.dk], [6, p.tm === 'dan' ? K.lt : K.md], [2, K.wh]]) sweep(c, A, M, B, w * (1 - a * .6), col, (1 - a) * .85, .7); for (let i = 0; i < 4; i++) { const q = P2(lerp(20 + L * a * .8, 10 + L * e, .25 + i * .2)); plume(c, K, q[0], q[1] + (i % 2 ? 1 : -1) * (4 + 16 * u), Math.PI - t + (i % 2 ? .4 : -.4), 17, 6, .15, 1 - a); } }); },
  gust(c, p, u) { const K = pK(p), r = p.r * (.35 + .65 * out3(u * 1.6)); c.globalAlpha = 1 - u; c.scale(.42, 1); for (let i = 0; i < 3; i++) { const q = arcPts(0, 0, r, r, i * 2.1 + u * 2, i * 2.1 + 1.7 + u * 2, 16); lune(c, q, 8 * (1 - u) + 1.5, i ? K.md : K.line); lune(c, q, 4 * (1 - u) + .6, K.hi); } },
  gather(c, p, u) { const K = pK(p), r = p.r * (1 - out3(u) * .8); c.globalAlpha = Math.min(1, u * 5) * .95; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + p.seed + u * 2, b = r * (.9 + .5 * hash(i, p.seed)); plume(c, K, Math.cos(t) * b, Math.sin(t) * b, t + Math.PI + .5, 19, 7, .2, 1); } c.globalAlpha = u; c.drawImage(glow(K.lt), -p.r * .45, -p.r * .45, p.r * .9, p.r * .9); },
  vortex(c, p, u) { const K = pK(p), s = u * 7; c.globalAlpha = Math.min(1, (1 - u) * 2); for (let i = 0; i < 5; i++) { const h = -8 - i * 20, r = (26 + i * 11) * (.5 + .7 * out3(u * 2)), a = s + i * 1.3, q = arcPts(0, h, r, r * .28, a, a + 2.8, 18); lune(c, q, 6.5 * (1 - u * .6), i % 2 ? K.line : K.md); lune(c, q, 3 * (1 - u * .6), K.hi); } feathers(c, K, 7, 70, u, p.seed, 60); },
  // 原地引爆：火羽柱（朱雀）或光柱（丹凰），代替青色风雷
  bolt(c, p, u) { const K = pK(p), e = out3(u * 3), H = p.r * .8 * e, w = 13 * (1 - u); c.globalAlpha = (1 - u) * .95; for (const [m, col] of [[1.5, K.line], [1.1, K.md], [.5, K.wh]]) { const b = Math.sin(p.t * 40 + p.seed) * 6; c.fillStyle = col; c.beginPath(); c.moveTo(-w * m, 4); c.quadraticCurveTo(-w * m * .6 + b, -H * .5, b * .5, -H); c.quadraticCurveTo(w * m * .8 + b, -H * .4, w * m, 4); c.fill(); } },
  // 回燕：羽片飘散
  swallows(c, p, u) { feathers(c, pK(p), 15, 128, u, p.seed, 26); },
  // 回燕的展翼残影：朱雀是身后一整只，丹凰是背上一对翼，都跟着人后跃
  wings(c, p, u) { const f = p.f, K = pK(p), e = out3(u * 2.4), a = Math.min(1, u * 9) * Math.pow(1 - u, .8), fl = .2 + .75 * Math.sin(Math.min(1, u * 1.5) * Math.PI); if (p.tm === 'zhu') { c.translate(-8, -58); spiritBird(c, K, { s: .6, k: p.t * 14, f: fl, f2: fl * .8, g: e, a: a * .95, cry: .6, tail: .8 }); } else { c.translate(0, -58); for (const d of [1, -1]) spiritWing(c, K, d * 4, 0, d, .8, fl, fl * .85, e, a, 0); c.globalAlpha = a * .5; c.drawImage(glow(K.lt), -40, -40, 80, 80); } },
  u_yu(c, p, u) { const K = pK(p), a = Math.min(1, u * 7, (1 - u) * 4), e = out3(u * 2); ring3(c, K, 0, 6, 60 + 90 * e, 9 * (1 - u) + 1, a); ring3(c, K, 0, 6, 30 + 60 * e, 5 * (1 - u) + 1, a); for (let i = 0; i < 12; i++) { const q = (hash(i, 3) + u * .9) % 1, x = (hash(i, 5) - .5) * 250 + Math.sin(u * 6 + i) * 10; plume(c, K, x, -q * 190, -1.57 + Math.sin(u * 5 + i * 2) * .9, 20 + 10 * hash(i, 7), 8, .2, a * Math.sin(q * Math.PI)); } if (p.tm === 'dan') { c.globalAlpha = a; for (let i = 0; i < 4; i++) yun(c, K, (i % 2 ? 1 : -1) * (56 + i * 26), -8 - i * 6, 12 - i, .9, i % 2 ? -1 : 1); } },
  // 箭雨的范围：地上一圈羽环，大小和原来的阵一样
  sky(c, p, u) { const K = pK(p), e = out3(u * 4), a = Math.min(1, (1 - u) * 5), r = p.r * e; ring3(c, K, 0, 0, r, 11, a * .8, .24); ring3(c, K, 0, 0, r * .72, 4, a * .8, .24); c.save(); c.scale(1, .24); c.rotate(p.t * .7); for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; plume(c, K, Math.cos(t) * r * .74, Math.sin(t) * r * .74, t + .5, r * .27, 22, .2, a * .9); } c.restore(); },
  // 流星雨的朱雀：从人身后扇翼升起，仰射后飞到箭雨上空盘旋洒羽，最后散开
  bird(c, p) {
    const f = p.f, K = pK(p), t = p.t, d = p.tm === 'dan'; if (p.bx === undefined || t < .47 && f.act === p.B) { p.bx = f.x; p.bd = f.dir; } c.scale(f.dir, 1); c.translate(p.bx - f.x, f.y); c.scale(p.bd, 1);
    const go = clamp((t - .47) / (d ? 1.1 : .9), 0, 1), q = go * go * (3 - 2 * go), up = out3(clamp(t / .6, 0, 1)), x = lerp(-22, 168, q) + Math.sin(t * 2.2) * 10 * q, y = lerp(-34, d ? -128 : -122, up) - Math.sin(go * Math.PI) * 12 + Math.sin(t * 3) * 4, beat = t * (d ? 1.75 : 2.15), g = out3(clamp(t * 2.2, 0, 1)), out = clamp((t - 2.5) / .6, 0, 1);
    if (d) { const e = g * (1 - out); for (const [r, w, al] of [[112, 8, .2], [112, 1.6, .8], [78, 1.2, .6]]) { c.globalAlpha = e * al; c.strokeStyle = w > 5 ? K.lt : K.md; c.lineWidth = w; c.beginPath(); c.arc(x - 4, y - 16, r * e, 0, TAU); c.stroke(); } c.globalAlpha = e; yun(c, K, x - 88, y + 66, 13, .8, 1); yun(c, K, x + 92, y + 58, 11, .8, -1); c.globalAlpha = 1; }
    else for (let i = 0; i < 7; i++) { const h = (t * .8 + i / 7) % 1; lick(c, x - 120 + i * 34, y + 46 - h * 70, 34 * Math.sin(h * Math.PI), 6, Math.PI / 2 + .3 * Math.sin(t * 7 + i), i % 2 ? 'rgba(255,122,72,.5)' : 'rgba(201,38,31,.45)'); }
    c.save(); c.translate(x, y); c.rotate(-.12 * (1 - q) + .04 * Math.sin(t * 2.6)); spiritBird(c, K, { s: d ? .78 : .76, k: t * 11, f: flap(beat), f2: flap(beat - .13), g, a: Math.min(1, t * 4) * .94, out, cry: clamp(1 - Math.abs(t - .6) * 3, 0, 1), tail: d ? 1.15 : 1 }); c.restore();
    if (t > .7) for (let i = 0; i < 12; i++) { const h = (t * .75 + hash(i, 4)) % 1, a = Math.sin(h * Math.PI) * clamp((3 - t) * 2, 0, 1); plume(c, K, x + (hash(i, 6) - .5) * 260 + Math.sin(h * 9 + i) * 9, y + 10 + h * 120, 1.4 + Math.sin(h * 8 + i) * .9, 15, 6, .2, a * .9); } // 翅下洒落的火羽，只是装饰，伤害仍由原来的箭雨算
  }
};
for (const k in PHX) FXT[k] = PFX;
