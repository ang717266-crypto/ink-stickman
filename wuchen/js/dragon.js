// 无尘的三款龙系皮肤：玄龙剑尊、青龙御剑、金龙天君。这里是水墨长龙和全部特效，衣服与长剑在 dragonwear.js
// 只管画，不碰动作、判定和数值。不用 Math.random，换不换皮肤战斗过程一模一样
const DRG = {
  xuan: { ba: .2, sa: .55, ink: '#17101f', dk: '#33254c', md: '#5f4396', lt: '#a88bdd', hi: '#dccbff', wh: '#fbf7ff', ey: '#a66bff', mane: ['#17101f', '#221832', '#38284f', '#8a66cc'], horn: ['#241a33', '#8d78b8', '#e6dafc'], body: ['rgba(24,17,35,.86)', 'rgba(28,20,42,.7)', 'rgba(44,32,66,.22)'], belly: '#9a78d8', line: '#17101f', dust: ['#17101f', '#4a3670', '#a983ea', '#2b1f3f', '#dccbff'] },
  qing: { ink: '#123a36', dk: '#1f5f57', md: '#3fa592', lt: '#86d6c2', hi: '#c9f3e4', wh: '#fbfffb', ey: '#eaffc0', mane: ['#1f5f57', '#2f8073', '#5cb8a4', '#a9e6d3'], horn: ['#4d5230', '#a8a368', '#eee7b4'], body: ['rgba(62,152,134,.74)', 'rgba(84,178,158,.54)', 'rgba(130,206,186,.16)'], belly: '#d8f7e8', line: '#1a514a', dust: ['#1f5f57', '#5cb8a4', '#c9f3e4', '#3fa592', '#ffffff'] },
  jin: { ink: '#3f2406', dk: '#8f560c', md: '#dc961c', lt: '#ffc844', hi: '#fff0b4', wh: '#fffef4', ey: '#ffffff', mane: ['#a8660c', '#e09c20', '#ffcb50', '#fff3c0'], horn: ['#6e400a', '#f4bb3e', '#fff8d8'], body: ['rgba(246,182,52,.88)', 'rgba(255,200,84,.72)', 'rgba(255,214,120,.26)'], belly: '#fff8d4', line: '#744408', dust: ['#dc961c', '#ffc844', '#fff0b4', '#8f560c', '#ffffff'] }
};
// 几个点之间的圆滑曲线
function crv(q, n = 6) { const o = [], P = j => q[clamp(j, 0, q.length - 1)]; for (let i = 0; i < q.length - 1; i++) for (let s = 0; s < n; s++) { const u = s / n, [A, B, C, D] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = m => .5 * (2 * B[m] + (C[m] - A[m]) * u + (2 * A[m] - 5 * B[m] + 4 * C[m] - D[m]) * u * u + (3 * B[m] - A[m] - 3 * C[m] + D[m]) * u * u * u); o.push([f(0), f(1)]); } o.push(q[q.length - 1]); return o; }
// 一团晕开的淡墨
const wash0 = {}, wash = col => { if (wash0[col]) return wash0[col]; const v = document.createElement('canvas'); v.width = v.height = 64; const g = v.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, col); r.addColorStop(.45, col + '9a'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return wash0[col] = v; };
// 一条轨道：按走过的长度取点，两头直着延长出去
function rail(pts) { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n = pts.length - 1; return { len: l[n], at(s) { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (l[m] <= s) a = m; else b = m; } const t = (s - l[a]) / (l[b] - l[a] || 1); return [lerp(pts[a][0], pts[b][0], t), lerp(pts[a][1], pts[b][1], t)]; } }; }
const DH = {}, dhp = (k, d) => DH[k] || (DH[k] = new Path2D(d));
const DSK = 'M-28-6C-27-20-16-29-2-29C6-30 11-28 15-24C21-21 27-19 34-18C41-18 45-22 52-22C60-22 65-16 64-9C63-4 59-2 55-2C47-1 42 1 35 1C27 1 20 4 14 8C8 13 2 20-8 21C-19 21-28 10-28-6Z';
const DJW = 'M-6 11C4 15 14 15.5 24 14.5C34 13.5 43 13 50 7C55 7 57 11 54 15.5C48 21.5 36 23 25 23.5C10 25-6 25-16 17Z';
// 龙头：侧脸朝 +x。长吻、翘鼻、压低的眉骨，鹿角、长须、颌下的须，鬃毛往后飘
function spiritDrake(c, K, k, jaw, a, far = 1) {
  const G = c.globalAlpha, S = (q, w, col, al = 1, n = 6) => streak(c, crv(q, n), w, col, al * a), W = (x, n = 1) => u => x * Math.pow(1 - u, .7 * n) + .5, sw = (i, m = 1) => Math.sin(k * .5 + i) * m;
  const horn = (x, y, z, al) => { const T = q => q.map(([p, r]) => [x + p * z, y + r * z]), B = [T([[0, 0], [-9, -18], [-25, -31], [-32, -50], [-27, -66]]), T([[-9, -17], [-3, -29], [-7, -42]]), T([[-24, -31], [-39, -35], [-51, -45]])]; for (const [w, col, d] of [[2.6, K.horn[0], 0], [0, K.horn[1], 0], [-3.4, K.horn[2], -.9]]) B.forEach((q, i) => S(q.map(([p, r]) => [p + d, r]), W(Math.max(1, ([7.4, 5, 5][i] + w) * z), .8), col, al)); };
  if (far) horn(5, -25, .86, .7);
  // 鬃毛：一束束墨焰
  for (let i = 0; i < 13; i++) { const t = i / 12, x = -6 - 17 * Math.sin(t * 2.5), y = -27 + 50 * t, L = (62 + 34 * Math.sin(t * 2.9)) * (1 + .08 * sw(i * 2)), dy = (t - .62) * 40; sweep(c, [x + 12, y + 2], [x - L * .42, y + dy * .1 - 8 + sw(i, 4)], [x - L, y + dy + sw(i * 1.7, 7)], i % 3 ? 10 : 17, K.mane[i % 3], a * .82, .25); if (i % 2) sweep(c, [x + 8, y + 2], [x - L * .36, y + dy * .15 - 4 + sw(i, 4)], [x - L * .84, y + dy * .8 + sw(i * 1.7, 6)], 3, K.mane[3], a * .9, .3); }
  // 远侧的长须
  S([[54, -12], [70, -28], [66, -50 + sw(1, 4)], [80, -70 + sw(2, 6)]], W(2.2), K.md, .75);
  const g = c.createLinearGradient(-26, -24, 40, 26); g.addColorStop(0, K.body[0]); g.addColorStop(.55, K.body[0]); g.addColorStop(1, K.body[1]);
  // 下颌绕着嘴角张开
  c.save(); c.translate(0, 13); c.rotate(jaw); c.translate(0, -13); c.globalAlpha = G * a; c.fillStyle = g; c.fill(dhp('j', DJW));
  for (const [x, y, l, d] of [[42, 20, 24, 6], [30, 23, 30, 0], [17, 24, 34, -8], [4, 24, 32, -16]]) { sweep(c, [x, y - 3], [x - 2, y + l * .5], [x - 10 + d * .3 + sw(x, 2), y + l], 6, K.mane[1], a * .85, .3); sweep(c, [x, y - 3], [x - 1, y + l * .45], [x - 8 + d * .3 + sw(x, 2), y + l * .85], 1.8, K.hi, a * .8, .3); } // 颌下的须
  S([[-14, 18], [6, 25], [28, 23.6], [46, 20], [55, 10]], u => 3.4 * Math.sin(u * 3) + .6, K.line, .9); S([[-12, 17.4], [6, 23.6], [28, 22.2], [45, 18.6], [53.6, 10]], u => 1.5 * Math.sin(u * 3) + .3, K.hi, 1);
  c.fillStyle = K.wh; c.globalAlpha = G * a; for (const [x, y, h] of [[47, 9.5, 11], [39, 13.5, 6], [31, 14.5, 5], [23, 15.5, 4]]) { c.beginPath(); c.moveTo(x - 2.4, y); c.quadraticCurveTo(x - .4, y - h * .6, x + .6, y - h); c.quadraticCurveTo(x + 2.4, y - h * .4, x + 2.4, y); c.fill(); } c.restore();
  c.globalAlpha = G * a * .8; c.fillStyle = K.ink; c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(14, 5, 34, 1); c.lineTo(46, 0); c.lineTo(20 + 24 * Math.cos(jaw), 13 + 30 * Math.sin(jaw)); c.quadraticCurveTo(14, 15 + 9 * Math.sin(jaw), 0, 15); c.fill(); S([[8, 15 + jaw * 6], [22, 12 + jaw * 14], [36, 8 + jaw * 26]], u => 5 * Math.sin(u * 2.9 + .1), K.md, .9);
  c.globalAlpha = G * a; c.fillStyle = g; c.fill(dhp('s', DSK)); c.fill(dhp('s', DSK));
  c.fillStyle = K.wh; for (const [x, y, h] of [[52, -2.4, 13], [43, 0, 6.5], [36, .8, 6], [29, 1.6, 5.4], [22, 4, 4.6]]) { c.beginPath(); c.moveTo(x - 2.6, y - .6); c.quadraticCurveTo(x - 1.2, y + h * .6, x - .4, y + h); c.quadraticCurveTo(x + 2.2, y + h * .4, x + 2.6, y - .6); c.fill(); }
  // 脸上的明暗和颊后的骨刺
  for (let i = 0; i < 4; i++) { const y = -4 + i * 7.5, x = -12 + i * 2.5; sweep(c, [x + 10, y], [x - 8, y - 1], [x - 25 + i * 2, y + 1 + i * 4], 9, K.dk, a * .95, .3); sweep(c, [x + 9, y - 1], [x - 7, y - 2], [x - 23 + i * 2, y + i * 4], 2.2, K.hi, a, .3); }
  S([[16, 2], [26, -5], [40, -6], [54, -6]], u => 5 * Math.sin(u * 3), K.dk, .7); S([[-4, 12], [6, 7], [14, 4], [22, -1]], u => 3.6 * Math.sin(u * 3), K.dk, .8); for (const x of [26, 32, 38]) sweep(c, [x - 2, -17], [x + 3, -13], [x + 1, -8], 2.6, K.dk, a * .8);
  // 轮廓：先压一道深墨，再描一线亮光
  for (const [w, col] of [[4.2, K.line], [1.7, K.hi]]) { S([[-22, -18], [-10, -29], [4, -30], [16, -24], [30, -18.6], [42, -19], [52, -22.6], [62, -18], [64, -9]], u => w * Math.sin(u * 2.9 + .15) + .2, col); S([[64, -10], [60, -3], [48, -1.6], [34, 1], [20, 4], [8, 12]], u => w * .8 * Math.sin(u * 2.9 + .2) + .2, col); }
  sweep(c, [63, -12], [55, -18], [50, -11], 4.4, K.line, a, .4); c.globalAlpha = G * a; c.fillStyle = K.ink; c.beginPath(); c.ellipse(57.5, -11.6, 2.8, 1.7, -.5, 0, TAU); c.fill(); // 鼻孔
  // 眼睛：压低的眉骨下一道细长的光
  c.drawImage(glow(K.ey), -2, -31, 36, 36); c.fillStyle = K.ink; c.beginPath(); c.moveTo(6, -17); c.quadraticCurveTo(17, -19, 29, -7); c.quadraticCurveTo(16, -6, 6, -17); c.fill(); c.fillStyle = K.wh; c.beginPath(); c.moveTo(9, -15.6); c.quadraticCurveTo(18, -16.4, 26.4, -8.2); c.quadraticCurveTo(16.6, -8, 9, -15.6); c.fill(); c.fillStyle = K.ink; c.beginPath(); c.ellipse(18, -12, 1.1, 2.7, -.45, 0, TAU); c.fill();
  for (const [w, col, d] of [[9, K.dk, 0], [2.4, K.hi, -2.6]]) { sweep(c, [-12, -27 + d], [10, -25 + d], [32, -8 + d], w, col, a, .6); sweep(c, [2, -24 + d], [-4, -36 + d], [-18, -42 + d], w * .7, col, a, .3); } // 眉骨往后挑出一根尖
  horn(-4, -25, 1, 1);
  S([[56, -6], [74, 2], [88, -14 + sw(0, 3)], [82, -38 + sw(1, 5)], [98, -58 + sw(2, 7)]], W(3.2), K.line, 1, 7); S([[56, -6], [74, 2], [88, -14 + sw(0, 3)], [82, -38 + sw(1, 5)], [98, -58 + sw(2, 7)]], W(1.5), K.hi, 1, 7);
  S([[48, 0], [56, 22], [38, 44 + sw(3, 4)], [10, 50 + sw(4, 6)], [-14, 70 + sw(5, 8)]], W(3), K.line, .95, 7); S([[48, 0], [56, 22], [38, 44 + sw(3, 4)], [10, 50 + sw(4, 6)], [-14, 70 + sw(5, 8)]], W(1.3), K.hi, .95, 7); c.globalAlpha = G;
}
// 一只龙爪：腿短而有力，四趾弯钩
function drakeLeg(c, K, q, w, a, far, k) {
  if (a <= .02) return; const p = crv(q, 6), e = p[p.length - 1], b = p[p.length - 4]; streak(c, p, u => w * (1 - .62 * Math.min(1, u * 1.5)) + .6, far ? K.body[1] : K.body[0], a); streak(c, p, u => w * (1 - .62 * Math.min(1, u * 1.5)) * .5, K.md, a * .4);
  const ed = m => p.map((v, i) => { const r = p[Math.min(p.length - 1, i + 1)], o = p[Math.max(0, i - 1)], dx = r[0] - o[0], dy = r[1] - o[1], d = Math.hypot(dx, dy) || 1, h = w * (1 - .62 * Math.min(1, i / (p.length - 1) * 1.5)) * .5 * m; return [v[0] + dy / d * h, v[1] - dx / d * h]; }); for (const m of [-1, 1]) { streak(c, ed(m), u => w * .2 * Math.sin(u * 3 + .1), K.line, a * .9); streak(c, ed(m), u => w * .08 * Math.sin(u * 3 + .1) + .3, K.hi, a * (far ? .6 : 1)); }
  sweep(c, [p[7][0], p[7][1]], [p[6][0] - w * .8, p[6][1] - w * .1], [p[5][0] - w * 1.5, p[5][1] - w * .5], w * .4, K.mane[2], a, .3); // 肘后一撮火焰
  const t = Math.atan2(e[1] - b[1], e[0] - b[0]); for (let i = 0; i < 5; i++) { const o = i === 4 ? 2.7 : (i - 1.5) * .48, C = Math.cos(t + o), S = Math.sin(t + o), C2 = Math.cos(t + o + .55), S2 = Math.sin(t + o + .55), m = [e[0] + C * w * .62, e[1] + S * w * .62], n = [m[0] + C2 * w * .62, m[1] + S2 * w * .62]; sweep(c, e, [m[0] + S * w * .14, m[1] - C * w * .14], n, w * .36, K.line, a, .35); sweep(c, e, [m[0] + S * w * .14, m[1] - C * w * .14], [lerp(m[0], n[0], .9), lerp(m[1], n[1], .9)], w * .17, i % 2 ? K.hi : K.wh, a, .4); }
}
// 一缕飘开的墨气：顺着身体往后，末端打个卷
function wisp(c, B, [dx, dy], m, l, w, k, col, a) { const R = (f, d) => [B[0] + dx * f * l - dy * d * l * m, B[1] + dy * f * l + dx * d * l * m], q = Math.sin(k * .3) * .12; streak(c, crv([B, R(-.5, .2 + q), R(-1, .28 - q), R(-1.5, .56 + q), R(-1.9, .6 - q)], 5), u => w * 1.5 * Math.sin(Math.pow(u, .6) * Math.PI) + .1, col, a); }
// 整条龙。way(d)：龙颈往后 d 处的位置。o.L 身长，o.s 大小，o.k 时间，o.lo/o.hi 看得见的一段（0 龙头、1 尾尖），o.side 腹部朝哪边
function spiritDragon(c, K, way, o) {
  const { s, L, k } = o, lo = o.lo || 0, hi = o.hi === undefined ? 1 : o.hi, side = o.side || 1, A0 = c.globalAlpha, al = o.a === undefined ? 1 : o.a, N = 60; if (hi - lo < .03 || al <= .01) return;
  const vis = u => clamp((hi - u) / .14, 0, 1) * clamp((u - lo) / .1 + (lo <= 0 ? 1 : 0), 0, 1), gir = u => (u < .1 ? lerp(13, 15.5, u * 10) : u < .42 ? lerp(15.5, 18, (u - .1) / .32) : lerp(18, 2.2, Math.pow((u - .42) / .58, 1.25))) * s * Math.sqrt(vis(u));
  const S = Array.from({ length: N + 1 }, (_, i) => way(i / N * L)), at = u => { const q = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)), t = q - i; return [lerp(S[i][0], S[i + 1][0], t), lerp(S[i][1], S[i + 1][1], t)]; }, T = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / d, (a[1] - b[1]) / d]; }), nor = u => T[clamp(Math.round(u * N), 0, N)];
  const P = (u, v, m = 0) => { const [x, y] = at(u), [dx, dy] = nor(u), h = (gir(u) * v + m) * side; return [x - dy * h - 0, y + dx * h]; }; // v：-1 脊背，1 腹部；m 再往外推几个像素
  const sweepB = (u0, u1, v, m0, m1, w, col, a) => sweep(c, P(u0, v), P((u0 + u1) / 2, v, m0), P(u1, v, m1), w * s, col, a * al * vis(u0), .28);
  // 身后的墨气
  for (let i = 0; i < 10; i++) { const u = i / 9, r = (32 + 14 * hash(i, 4) + u * 14) * s, B = P(u, 0, (8 * Math.sin(k * .22 + i * 2.1)) * s); c.globalAlpha = A0 * al * (.17 + .2 * u) * vis(u); c.drawImage(wash(K.mane[i % 3 ? 0 : 2]), B[0] - r * 1.2, B[1] - r * .85, r * 2.4, r * 1.7); } c.globalAlpha = A0;
  for (let i = 0; i < 9; i++) { const u = .2 + i * .09, m = (i % 2 ? 1 : -1) * side; wisp(c, P(u, m * .6), nor(u), m, (40 + 26 * hash(i, 6)) * s, 9 * s, k + i * 2, K.mane[i % 3], .42 * vis(u) * al); }
  const leg = (u, far, seed) => { const a = vis(u) * al * (far ? .72 : 1); if (a < .05) return; const B = P(u, far ? .1 : .45), [dx, dy] = nor(u), nx = -dy * side, ny = dx * side, sw = Math.sin(k * .42 + seed), R = (f, d) => [B[0] + (dx * f + nx * d) * s, B[1] + (dy * f + ny * d) * s]; drakeLeg(c, K, [B, R(-15 + 3 * sw, 18), R(4 + 7 * sw, 33), R(24 + 6 * sw, 36 + 6 * sw)], (far ? 16 : 19) * s, a, far, k); };
  leg(.27, 1, 2); leg(.62, 1, 4);
  // 躯干：半透明，头这边浓，尾那边淡进墨气里
  const y0 = Math.min(...S.map(p => p[1])), y1 = Math.max(...S.map(p => p[1])), g = c.createLinearGradient(0, y0, 0, y1 + .1), n = 54, V = (v, m) => Array.from({ length: n + 1 }, (_, i) => P(lerp(lo, hi, i / n), v, m)); K.body.forEach((q, i) => g.addColorStop(i / 2, q));
  c.globalAlpha = A0 * al; const top = V(-1), bot = V(1); wFill(c, g, [...top, ...bot.slice().reverse()]); c.globalAlpha = A0 * al * (K.ba || .42); wFill(c, K.belly, [...V(.42), ...bot.slice().reverse()]); c.globalAlpha = A0 * al * (K.ba ? .07 : .2); wFill(c, K.lt, [...V(-.55), ...V(.1).reverse()]);
  // 鳞片：一排排错开的弧，合成一条路径一次画完
  const st = 9.6 * s / L, sc = new Path2D(), be = new Path2D(); let odd = 0; for (let u = Math.max(.02, lo); u < Math.min(.93, hi - .03); u += st * (.7 + .3 * gir(u) / (18 * s)), odd ^= 1) { for (const v of odd ? [-.78, -.3, .18] : [-.54, -.06]) { const a = P(u, v - .24), b = P(u + st * 1.75, v), d = P(u, v + .24); sc.moveTo(...a); sc.quadraticCurveTo(...b, ...d); } const a = P(u, .45), b = P(u + st * .9, .72), d = P(u, .96); be.moveTo(...a); be.quadraticCurveTo(...b, ...d); }
  c.lineCap = 'butt'; c.globalAlpha = A0 * al * .62; c.strokeStyle = K.line; c.lineWidth = 1.9 * s; c.stroke(sc); c.stroke(be); c.globalAlpha = A0 * al * (K.sa || .8); c.strokeStyle = K.lt; c.lineWidth = .8 * s; c.translate(-.6 * s, -.7 * s); c.stroke(sc); c.translate(.6 * s, .7 * s); c.globalAlpha = A0;
  // 脊背上的鬃毛火焰，往尾巴那边倒
  for (let i = 0; i < 25; i++) { const u = .02 + i * .038, q = (1 - u * .55) * (1 + .9 * Math.pow(Math.max(0, 1 - u * 3), 1.5)); if (u > hi) break; const l = (26 + 20 * hash(i, 2)) * s * q, [dx, dy] = nor(u), B = P(u, -.86), R = (f, d) => [B[0] + dx * f * l + dy * d * l * side, B[1] + dy * f * l - dx * d * l * side], t = .1 * Math.sin(k * .5 + i * 1.3), Q = crv([B, R(-.36, .3 + t), R(-.8, .36 - t), R(-1.25, .62 + t * 2)], 4), W = (w, b) => x => w * s * q * Math.sin(Math.min(1, x * 2.2 + .25) * Math.PI / 2) * Math.pow(1 - x, .9) + b; streak(c, Q, W(13, .2), K.mane[i % 3], .88 * al * vis(u)); if (i % 2) streak(c, Q, W(2.4, .2), K.mane[3], .95 * al * vis(u)); }
  // 两侧轮廓：深墨托底，亮光收边；中段有一道流光往头上跑
  const ed = (q, w, col, a) => streak(c, q, u => w * s * (.35 + .65 * Math.sin(Math.min(1, u * 1.02 + .04) * 3)) * (1 - u * .45), col, a * al); for (const [w, col, a] of [[4.6, K.line, .85], [1.8, K.hi, 1]]) { ed(top, w, col, a); ed(bot, w * .8, col, a * .9); }
  for (let j = 0; j < 2; j++) { const h = 1.15 - ((k * .035 + j * .5) % 1) * 1.3, q = []; for (let i = 0; i <= 14; i++) { const u = h + i * .014; if (u > lo + .01 && u < hi - .02) q.push(P(u, -.1)); } if (q.length > 4) { streak(c, q, u => 9 * s * Math.sin(u * 3.1), K.lt, .3 * al); streak(c, q, u => 3 * s * Math.sin(u * 3.1), K.wh, .7 * al); } }
  // 尾巴散成几缕
  if (hi > .97) for (let i = 0; i < 6; i++) { const B = P(.95, 0), [dx, dy] = nor(.96), m = (i - 2.5) * 7 + 5 * Math.sin(k * .5 + i), l = 34 + 14 * hash(i, 3); sweep(c, B, [B[0] + (-dx * l * .5 - dy * m * .9) * s, B[1] + (-dy * l * .5 + dx * m * .9) * s], [B[0] + (-dx * l - dy * m * .7) * s, B[1] + (-dy * l + dx * m * .7) * s], 7 * s, K.mane[i % 4], .85 * al, .3); }
  leg(.3, 0, 0); leg(.66, 0, 3);
  if (lo < .04) { const [dx, dy] = nor(.02), H = at(0), t = o.face === undefined ? Math.atan2(dy, dx) : o.face; c.save(); c.globalAlpha = A0; c.translate(...H); c.rotate(t); c.scale(s * 1.12 * (o.yaw || 1), s * 1.12 * (o.yaw ? 1 : side)); c.translate(13, 0); spiritDrake(c, K, k, o.jaw === undefined ? .34 + .06 * Math.sin(k * .6) : o.jaw, al * clamp(1 - lo / .04, 0, 1)); c.restore(); }
  c.globalAlpha = A0;
}
// ---------- 特效 ----------
for (const k in DRG) { const K = DRG[k]; TCM[k] = { '#1d5551': K.line, '#3d5c66': K.mane[1], '#37a99c': K.md, '#4fb9ad': K.md, '#6fd0c2': K.lt, '#a4dcdc': K.lt, '#dff6f6': K.hi, '#f2fffb': K.wh, '#dffaf4': K.hi, '#e2fff8': K.wh }; }
PALE['#8a66cc'] = '#f1e8ff'; PALE['#3fa592'] = '#e6fff4'; PALE['#e0a52e'] = '#fff1c0';
// 一枚龙鳞：尖朝 +y
const scalePath = (c, x, y, w, h) => { c.moveTo(x - w, y); c.quadraticCurveTo(x - w, y + h * .65, x, y + h); c.quadraticCurveTo(x + w, y + h * .65, x + w, y); c.quadraticCurveTo(x, y - h * .28, x - w, y); };
// 飞散的碎片：玄龙是鳞和墨滴，青龙是叶和风，金龙是金鳞和光点
function chips(c, K, kind, n, r, u, seed, up = 18) { for (let i = 0; i < n; i++) { const t = i / n * TAU + hash(i, seed) * .8, d = r * (.35 + .75 * hash(i, seed + 1)) * out3(u * 1.7), q = (3 + 3 * hash(i, seed + 2)) * (1 - u * .7); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * .85 - up * u + 26 * u * u); c.rotate(t + u * (2 + 3 * hash(i, seed + 3))); c.fillStyle = K.dust[i % 5]; c.beginPath(); if (kind === 'qing') { c.moveTo(-q * 1.7, 0); c.quadraticCurveTo(0, -q, q * 1.7, 0); c.quadraticCurveTo(0, q * .8, -q * 1.7, 0); } else if (i % 3) scalePath(c, 0, -q * .5, q * .7, q * 1.5); else c.ellipse(0, 0, q, q * .5, 0, 0, TAU); c.fill(); c.restore(); } }
// 祥云卷
function yun(c, K, x, y, r, a, m = 1) { const G = c.globalAlpha; c.save(); c.translate(x, y); c.scale(m, 1); c.globalAlpha = G * a * .5; c.drawImage(wash(K.wh), -r * 2.2, -r * 1.1, r * 4.4, r * 2.2); c.globalAlpha = G * a; for (const [w, col] of [[2.8, K.dk], [1.3, K.hi]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 2.3, r * .5); c.quadraticCurveTo(-r * 1.1, r * .8, -r * .2, r * .55); c.arc(0, 0, r * .62, 1.9, 6.9); c.arc(-r * .04, r * .1, r * .28, .6, 3.6); c.moveTo(r * .45, r * .42); c.quadraticCurveTo(r * 1.1, -r * .25, r * 1.55, r * .2); c.quadraticCurveTo(r * 1.5, r * .6, r * 1.15, r * .4); c.stroke(); } c.restore(); }
// 幻剑：竖着、剑尖朝上，原点在剑身中间
function spSword(c, K, kind) { c.drawImage(glow(K.lt), -15, -58, 30, 104); wFill(c, K.line, [[0, -52], [3.9, -44], [3.3, 20], [1.9, 41], [-1.9, 41], [-3.3, 20], [-3.9, -44]]); wFill(c, K.hi, [[0, -49], [2.6, -43], [2.1, 18], [-2.1, 18], [-2.6, -43]]); wFill(c, K.wh, [[0, -46], [.9, -42], [.8, 16], [-.8, 16], [-.9, -42]]); wFill(c, K.line, [[-9, 15], [-4, 17], [0, 15], [4, 17], [9, 15], [5, 22], [0, 20.4], [-5, 22]]); wFill(c, kind === 'xuan' ? K.lt : K.md, [[-7.6, 16.2], [-4, 18], [0, 16.4], [4, 18], [7.6, 16.2], [4.6, 20.8], [0, 19.2], [-4.6, 20.8]]); }
// 剑弧：墨底、本色、亮芯三层，各款皮肤另加一点自己的东西
function drgHook(c, p, u) {
  const K = DRG[p.tm], e = out3(u * 3.4), t = clamp((u - .45) / .55, 0, 1), w = 11 * (p.w || 1) * (1 - t * .7); c.rotate(p.a || 0); const q = cut(arcPts(0, 0, p.rx, p.ry, p.t0, p.t1, 40), t * .5, e); if (q.length < 4) return; const a = (1 - t * t) * .95;
  if (p.tm === 'xuan') for (const m of [.8, .62]) { c.save(); c.rotate((m - 1) * .5); c.globalAlpha = a * .34; lune(c, q.map(v => [v[0] * m, v[1] * m]), w * .8, K.mane[1]); c.restore(); } // 薄墨残影
  if (p.tm === 'qing') for (let i = 0; i < 3; i++) { const m = 1.1 + i * .13, b = cut(arcPts(0, 0, p.rx * m, p.ry * m, p.t0 + .25 * i, p.t1 + .12 + .2 * i, 30), clamp(u * 1.2 - .25, 0, .9), e); c.globalAlpha = a * (.7 - i * .16); if (b.length > 3) lune(c, b, 3.2 - i * .6, i % 2 ? K.hi : K.lt); } // 御风
  c.globalAlpha = a; lune(c, q, w + 3.4, K.line); lune(c, q, w, p.tm === 'qing' ? K.lt : K.md); lune(c, q, w * .52, K.wh);
  if (p.tm === 'jin') { c.strokeStyle = K.dk; c.lineWidth = 1; c.beginPath(); for (let i = 4; i < q.length - 4; i += 3) { const [x, y] = q[i], m = .97; c.moveTo(q[i - 1][0], q[i - 1][1]); c.quadraticCurveTo(x * .9, y * .9, q[i + 1][0] * m, q[i + 1][1] * m); } c.stroke(); } // 刃光里的龙鳞纹
  const A = p.a || 0; for (let i = 0; i < 6; i++) { const b = q[(hash(i, p.seed) * (q.length - 1)) | 0], h = 1 + u * (.25 + .3 * hash(i, p.seed + 3)), x = b[0] * h, y = b[1] * h + 14 * u * u, r = (2 + 2.6 * hash(i, p.seed + 1)) * (1 - u * .6); if (x * Math.sin(A) + y * Math.cos(A) > p.y - 5) continue; c.save(); c.translate(x, y); c.rotate(p.seed + i + u * 3); c.globalAlpha = 1 - u; c.fillStyle = K.dust[i % 5]; c.beginPath(); if (p.tm === 'qing') c.ellipse(0, 0, r * 1.5, r * .55, 0, 0, TAU); else scalePath(c, 0, 0, r * .7, r * 1.5); c.fill(); c.restore(); }
}
// 一道往前穿的剑芒：尾细头尖
function lance(c, K, x0, x1, w, a) { const m = lerp(x0, x1, .62), q = k => [[x0, 0], [m, -w * k], [x1 - w * (1 - k) * 1.5, 0], [m, w * k]]; const G = c.globalAlpha; c.globalAlpha = G * a; wFill(c, K.line, q(1)); wFill(c, K.md, q(.72)); wFill(c, K.hi, q(.44)); wFill(c, K.wh, q(.2)); c.globalAlpha = G; }
const DFX = {
  hook: drgHook,
  mark(c, p, u) { if (p.r > 60) return; const K = DRG[p.tm], e = out3(u * 7), t = clamp((u - .4) / .6, 0, 1), r = p.r; c.globalAlpha = 1 - t * t; lance(c, K, lerp(-r, r * .2, t), lerp(-r, r, e), (p.w || 3) * 2.6 * (1 - t * .8), 1); },
  // 命中点：十来道光刺加飞散的碎片
  rays(c, p, u) { const K = DRG[p.tm], r = p.r, e = out3(u * 2.2), n = 11; c.globalAlpha = 1 - u * u; for (const [w, col, m] of [[6, K.line, 1.06], [3.6, K.md, 1], [1.5, K.wh, .92]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + p.seed, l = r * m * (i % 2 ? .78 : 1.15) * (.4 + .7 * e), b = l * (.1 + .6 * u); sweep(c, [Math.cos(a) * b, Math.sin(a) * b], [Math.cos(a) * (b + l) / 2, Math.sin(a) * (b + l) / 2], [Math.cos(a) * l, Math.sin(a) * l], w * (1 - u * .6), col, 1, .25); } chips(c, K, p.tm, 9, r * 1.5, u, p.seed); },
  // 挡住的一瞬：护盾碎成龙鳞往外弹
  ring(c, p, u) { const K = DRG[p.tm], e = out3(u * 1.9), r = p.r; c.globalAlpha = 1 - u; for (const [w, col] of [[7, K.line], [4, K.md], [1.6, K.wh]]) { c.strokeStyle = col; c.lineWidth = w * (1 - u) + .3; c.beginPath(); c.ellipse(0, 0, r * .55 * e, r * e, 0, 0, TAU); c.stroke(); } chips(c, K, p.tm, 16, r * 1.3, u, p.seed, 8); },
  u_chen(c, p, u) { const K = DRG[p.tm], a = Math.min(1, u * 7, (1 - u) * 4); FX.u_chen(c, p, u); for (let i = 0; i < 9; i++) { const q = (hash(i, 8) + u * .8) % 1, x = (hash(i, 2) - .5) * 250, r = 26 + 20 * hash(i, 4); c.globalAlpha = a * Math.sin(q * Math.PI) * .42; c.drawImage(wash(p.tm === 'xuan' ? K.mane[i % 3] : K.mane[2]), x - r, -130 * q - r * .7, r * 2, r * 1.4); } c.globalAlpha = a; if (p.tm === 'jin') for (let i = 0; i < 4; i++) yun(c, K, (i % 2 ? 1 : -1) * (52 + i * 26) + 14 * u, -8 - i * 6, 12 - i, 1, i % 2 ? -1 : 1); },
};
for (const k in DRG) FXT[k] = DFX;
