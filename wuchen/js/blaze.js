// 赤烈皮肤「炎虎武尊」：无袖武者服、虎纹披肩、绳结腰带、虎纹拳套，和一只水墨火焰画成的猛虎。
// 只管画，不碰动作、判定和数值。不用 Math.random，换不换皮肤战斗过程一模一样
const BLZ = { dk: '#150d0a', cl: '#261b17', cl2: '#3a2a23', or: '#d9621f', or2: '#a8430f', gd: '#c98f3c', hi: '#ffc25a', hot: '#fff1c4', st: '#26110a', red: '#c23a12', lit: '#f58a22' };
// ---------- 火虎虚影 ----------
// 没有整张贴图：脊背沿着一条路径弯过去，虎头、前爪、后腿各自摆姿势，所以扑出去时身体是活的。
// 全用半透明的墨焰和发光的笔触勾形，不描黑边，后面的敌人始终看得见
const SP = Object.fromEntries(Object.entries({
  skull: 'M-34-10C-30-25-17-33-4-31C7-30 15-26 22-19C30-17 38-16 45-13C50-11 50-6 47-3C47 1 45 4 41 5C33 3 26 3 20 5C13 7 7 11 4 17C-6 24-20 24-30 15Z',
  jaw: 'M3 14C8 23 14 27 21 28C27 30 32 29 35 24C39 28 39 34 33 38C22 43 3 39-9 30C-16 24-10 14 3 14Z', maw: 'M5 15C10 9 20 5 40 5L35 26C24 31 10 26 5 15Z',
  ear: 'M-12-30C-18-41-27-44-34-42C-34-33-30-26-22-22Z', eye: 'M7-12.5Q16-13 25-5.5Q14-6.5 7-12.5Z', eye2: 'M29-14Q34-13.5 37-10.5Q32-10.5 29-14Z', nose: 'M41-14Q50-13 49-7Q46-3 43-7Z',
  f1: 'M35 4.5L41 5Q41.5 14 36 22Q33 13 35 4.5Z', f2: 'M24 4.6L28 4Q27 9 25 12Z', f3: 'M31 28L35.5 25Q35 18 32 13Q28 20 31 28Z'
}).map(([k, d]) => [k, d])), SP2 = {}, sp2 = k => SP2[k] || (SP2[k] = new Path2D(SP[k]));
const INKY = '#2a1f1c', FR = '#a5260a', FO = '#e2551a', FA = '#ff9a2c', FG = '#ffd27a', FW = '#fff3cf';
// 三点一笔：两头尖，中间宽，像毛笔扫过去；k 是最宽处的位置
function sweep(c, p0, p1, p2, w, col, a = 1, k = .4) {
  if (a <= .01) return; const A = [], B = [], n = 10; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, x = v * v * p0[0] + 2 * u * v * p1[0] + u * u * p2[0], y = v * v * p0[1] + 2 * u * v * p1[1] + u * u * p2[1]; let dx = v * (p1[0] - p0[0]) + u * (p2[0] - p1[0]), dy = v * (p1[1] - p0[1]) + u * (p2[1] - p1[1]); const d = Math.hypot(dx, dy) || 1, h = w * .5 * (u < k ? Math.sin(u / k * Math.PI / 2) : Math.cos((u - k) / (1 - k) * Math.PI / 2)); A.push([x - dy / d * h, y + dx / d * h]); B.push([x + dy / d * h, y - dx / d * h]); }
  const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, a); wFill(c, col, [...A, ...B.reverse()]); c.globalAlpha = g;
}
// 沿一串点的长笔，w(u) 给宽度
function streak(c, pts, w, col, a = 1) { if (a <= .01) return; const n = pts.length - 1, A = [], B = []; pts.forEach((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(n, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], d = Math.hypot(dx, dy) || 1, h = w(i / n) / 2; A.push([p[0] - dy / d * h, p[1] + dx / d * h]); B.push([p[0] + dy / d * h, p[1] - dx / d * h]); }); const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, a); wFill(c, col, [...A, ...B.reverse()]); c.globalAlpha = g; }
// 虎头：侧脸，额头平、鼻梁长直、下颌有力。jaw 是张口的幅度，a 是浓度
function spiritHead(c, k, jaw, a) {
  const G = c.globalAlpha, g1 = c.createRadialGradient(10, 2, 4, 6, 2, 46); g1.addColorStop(0, 'rgba(255,214,122,.86)'); g1.addColorStop(.45, 'rgba(255,148,44,.74)'); g1.addColorStop(.8, 'rgba(214,72,18,.5)'); g1.addColorStop(1, 'rgba(165,38,10,.02)');
  // 颊毛顺着风往后扫
  for (let i = 0; i < 9; i++) { const t = i / 8, x = -14 - 12 * Math.sin(t * 3), y = -28 + 62 * t, L = (48 + 22 * Math.sin(t * 3)) * (1 + .1 * Math.sin(k * 1.1 + i * 2)), dy = (t - .45) * 26 + 4 * Math.sin(k + i); sweep(c, [x + 10, y], [x - L * .45, y + dy * .2 - 3], [x - L, y + dy], i % 2 ? 9 : 14, [FR, FO, FA][i % 3], a * .62, .3); if (i % 2) sweep(c, [x + 8, y + 2], [x - L * .3, y + dy * .2], [x - L * .7, y + dy * .8], 4, FG, a * .7, .3); }
  c.globalAlpha = G * a; c.fillStyle = 'rgba(226,85,26,.6)'; c.fill(sp2('ear')); sweep(c, [-12, -30], [-24, -43], [-34, -42], 2.6, FG, 1); sweep(c, [-18, -28], [-25, -34], [-30, -38], 4, FR, .9);
  // 下颌绕着嘴角张开
  c.save(); c.translate(2, 14); c.rotate(jaw); c.translate(-2, -14); c.fillStyle = g1; c.fill(sp2('jaw')); sweep(c, [-10, 30], [14, 44], [36, 35], 4.6, FR, .8, .6); sweep(c, [-6, 30], [14, 42], [37, 33], 1.8, FW, 1, .7); sweep(c, [6, 20], [16, 29], [34, 27], 2.4, FR, .9); c.fillStyle = FW; c.fill(sp2('f3')); sweep(c, [-16, 30], [-4, 27], [8, 32], 4, FR, .75); c.restore();
  c.save(); c.globalAlpha = G * a * .8; c.fillStyle = '#4a0d05'; c.translate(5, 15); c.transform(1, 0, 0, 1 + jaw * .9, 0, 0); c.translate(-5, -15); c.fill(sp2('maw')); c.restore(); sweep(c, [8, 19 + jaw * 12], [20, 15 + jaw * 16], [31, 22 + jaw * 24], 5, FO, .9);
  c.fillStyle = g1; c.fill(sp2('skull')); c.fillStyle = FW; c.fill(sp2('f1')); c.fill(sp2('f2'));
  // 轮廓：一道橙红托底，上面压一线金白
  for (const [w, col, al] of [[7, FO, .4], [3.6, FR, .85], [1.7, FW, 1]]) { sweep(c, [-34, -16], [-14, -42], [21, -20], w, col, al, .55); sweep(c, [17, -22], [34, -17], [48, -11], w * .9, col, al, .6); sweep(c, [49, -10], [50, 2], [41, 5], w * .7, col, al); sweep(c, [42, 5], [16, 1], [4, 17], w * .7, col, al); }
  c.fillStyle = '#6b1606'; c.fill(sp2('nose'));
  // 虎纹和皱起的鼻梁
  for (const [p, q, r, w] of [[[-36, -12], [-14, -20], [-1, -12], 5.6], [[-38, 0], [-16, -8], [-3, 1], 5.8], [[-34, 13], [-15, 3], [0, 10], 5.2], [[-24, 25], [-12, 13], [-2, 19], 4.4], [[-20, -31], [-9, -24], [2, -23], 4], [[-8, -33], [3, -28], [10, -23], 3.2], [[20, 1], [27, -5], [37, -6], 2.6], [[27, 2], [33, -2], [41, -2], 2], [[17, -3], [22, -2], [14, 5], 2.4]]) sweep(c, p, q, r, w, FR, .88, .35);
  // 眼睛：细长、往鼻梁压下去
  c.drawImage(glow('#ffb03b'), 2, -23, 28, 28); sweep(c, [-3, -20], [14, -19], [29, -5], 6, '#5c1305', 1, .6); c.fillStyle = '#fffbe2'; c.fill(sp2('eye')); c.fill(sp2('eye2')); sweep(c, [25, -18], [32, -18], [39, -10], 3, '#5c1305', 1, .5); sweep(c, [10, -8.5], [18, -5], [27, -4], 1.6, '#5c1305', .9); c.fillStyle = '#7a1a06'; c.beginPath(); c.ellipse(17.2, -9.7, 1.1, 2.3, -.5, 0, TAU); c.fill(); c.globalAlpha = G;
}
// 一条腿：三节，肩宽爪窄；爪子张开，露出弯钩
function spiritLeg(c, q, w, far, a, claws, k) {
  const pts = []; for (let i = 0; i < q.length - 1; i++) for (let s = 0; s < 5; s++) { const P = j => q[clamp(j, 0, q.length - 1)], u = s / 5, [A, B, C, D] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = n => .5 * (2 * B[n] + (C[n] - A[n]) * u + (2 * A[n] - 5 * B[n] + 4 * C[n] - D[n]) * u * u + (3 * B[n] - A[n] - 3 * C[n] + D[n]) * u * u * u); pts.push([f(0), f(1)]); } pts.push(q[q.length - 1]);
  const W = u => w * (u < .12 ? .7 + u * 2.5 : 1 - .62 * Math.min(1, (u - .12) / .62)) * (claws ? u > .82 ? 1 + (u - .82) * 1.6 : 1 : Math.sqrt(Math.max(0, 1 - u * u * u))), e = pts[pts.length - 1], g = c.createLinearGradient(...pts[0], ...e); g.addColorStop(0, far ? 'rgba(165,38,10,.1)' : 'rgba(255,148,44,.12)'); g.addColorStop(.35, far ? 'rgba(190,52,14,.5)' : 'rgba(246,122,32,.58)'); g.addColorStop(1, far ? 'rgba(226,85,26,.62)' : claws ? 'rgba(255,205,112,.84)' : 'rgba(226,85,26,.1)');
  streak(c, pts, W, g, a); const edge = (m, w, col, al, from = 3) => streak(c, pts.slice(from).map((p, i, L) => { const r = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)], dx = r[0] - o[0], dy = r[1] - o[1], d = Math.hypot(dx, dy) || 1, h = W((i + from) / (pts.length - 1)) * .5 * m; return [p[0] + dy / d * h, p[1] - dx / d * h]; }), u => w * Math.sin(Math.min(1, u * 1.1 + .05) * Math.PI * .9), col, al);
  edge(1, 3.4, FR, a * .8); edge(-1, 3.4, FR, a * .7); edge(1, 1.4, far ? FA : FW, a); edge(-1, 1.2, FG, a * .9);
  for (let i = 0; i < 3; i++) { const n = 5 + i * 2 + (i > 1 ? 1 : 0), p = pts[Math.min(n, pts.length - 2)], r = pts[Math.min(n + 1, pts.length - 1)], dx = r[0] - p[0], dy = r[1] - p[1], d = Math.hypot(dx, dy) || 1, h = W(n / (pts.length - 1)) * .5; sweep(c, [p[0] + dy / d * h, p[1] - dx / d * h], [p[0] + dx / d * 5, p[1] + dy / d * 5], [p[0] - dy / d * h * .5, p[1] + dx / d * h * .5], 4.4, FR, a * .85, .3); }
  if (!claws) return; const b = pts[pts.length - 3], t = Math.atan2(e[1] - b[1], e[0] - b[0]); c.save(); c.translate(...e); c.rotate(t); const G = c.globalAlpha;
  for (let i = 0; i < 4; i++) { const y = (i - 1.5) * w * .2, x = w * (.16 - Math.abs(i - 1.4) * .07), o = (i - 1.5) * .22; c.globalAlpha = G * a * .55; c.fillStyle = far ? FO : '#ffb757'; c.beginPath(); c.ellipse(x * .4, y, w * .24, w * .13, o, 0, TAU); c.fill(); c.globalAlpha = G; sweep(c, [x, y - 1], [x + w * .42, y + o * 8 - w * .07], [x + w * .66 * claws, y + o * 16 + w * .2], w * .2, FR, a * .8, .2); sweep(c, [x, y - 1], [x + w * .4, y + o * 8 - w * .07], [x + w * .6 * claws, y + o * 16 + w * .17], w * .115, FW, a, .2); } c.restore();
}
// 整只虎。way(d)：虎颈往后 d 距离处的身体位置；o.s 大小，o.g 0~1 从蜷身到完全伸展，o.out 0~1 从尾到头散成墨焰
const GIRTH = [[0, 17], [.14, 25], [.3, 28], [.5, 22], [.68, 19], [.86, 22], [1, 11], [1.3, 6], [1.9, 2]];
function spiritTiger(c, way, o) {
  const s = o.s, k = o.k, g = o.g, L = 168 * s * (.55 + .45 * g), a0 = c.globalAlpha, front = 2.2 - (o.out || 0) * 2.5, fade = u => clamp((front - u) / .5, 0, 1) * clamp((o.in === undefined ? 1 : o.in) * 2.6 - u, 0, 1), cut1 = clamp(front, .05, 1.9), N = 28;
  const gir = u => { let i = 1; while (i < GIRTH.length - 1 && GIRTH[i][0] < u) i++; const [x0, y0] = GIRTH[i - 1], [x1, y1] = GIRTH[i], t = clamp((u - x0) / (x1 - x0), 0, 1); return lerp(y0, y1, t * t * (3 - 2 * t)) * s; };
  const S = Array.from({ length: N + 1 }, (_, i) => way(i / N * 1.9 * L)), at = u => { const q = clamp(u / 1.9, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)), t = q - i, A = S[i], B = S[i + 1]; return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; }, nor = u => { const A = at(u - .06), B = at(u + .06), dx = A[0] - B[0], dy = A[1] - B[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const P = (u, v) => { const [x, y] = at(u), [dx, dy] = nor(u), h = gir(u) * v + (u > 1 ? Math.sin(k * .5 - u * 5) * 9 * s * (u - 1) : 0); return [x - dy * h, y + dx * h]; }; // v：-1 脊背，1 腹部
  const [hx, hy] = nor(.02), dir = Math.atan2(hy, hx), face = o.look === undefined ? dir * .55 : o.look, R = (x, y, t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  // 身后的墨气和火舌，都顺着脊背往后流
  for (let i = 0; i < 9; i++) { const u = .15 + i * .15, A = P(u, -.7), f = fade(u) * .34; sweep(c, A, P(u + .32, -1.5 - .2 * Math.sin(k * .6 + i)), P(u + .62, -1.5 - .6 * hash(i, 4)), (13 - i * .6) * s, INKY, f, .3); }
  for (let i = 0; i < 6; i++) { const u = .5 + i * .2; sweep(c, P(u, .6), P(u + .3, 1.5 + .2 * Math.sin(k * .7 + i)), P(u + .6, 1.7), 11 * s, INKY, fade(u) * .28, .3); }
  const leg = (u, v, q, w, far, al, claw) => { const A = P(u, v), t = o.reach === undefined ? dir * .6 : o.reach; spiritLeg(c, [A, ...q.map(([x, y]) => { const r = R(x * s, y * s, t); return [A[0] + r[0], A[1] + r[1]]; })], w * s, far, al, claw, k); };
  const mix = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]), ex = out3(clamp(g * 1.15, 0, 1)), hind = (u, v, q, w, far) => { const A = P(u, v), [dx, dy] = nor(u), t = Math.atan2(dy, dx); spiritLeg(c, [A, ...q.map(([x, y]) => { const r = R(x * s, y * s, t); return [A[0] + r[0], A[1] + r[1]]; })], w * s, far, fade(u + .1) * .8, 0, k); };
  hind(.9, -.1, mix([[14, 22], [-6, 36], [8, 44]], [[-20, 20], [-52, 18], [-84, 30]], ex), 30, 1); leg(.2, .2, mix([[-10, 26], [12, 36], [22, 30]], [[22, 24], [62, 28], [106, 14 + 3 * Math.sin(k * .5)]], ex), 25, 1, fade(.1), 1);
  // 躯干：半透明，越往尾巴越淡
  const C = at(0), T = at(Math.min(1.5, cut1)), b = c.createLinearGradient(C[0], C[1], T[0] + .01, T[1]); b.addColorStop(0, 'rgba(255,170,64,.62)'); b.addColorStop(.3, 'rgba(240,112,30,.52)'); b.addColorStop(.65, 'rgba(206,64,16,.42)'); b.addColorStop(1, 'rgba(165,38,10,0)');
  const top = [], bot = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * Math.min(1.5, cut1); top.push(P(u, -1)); bot.push(P(u, 1)); } c.globalAlpha = a0 * fade(0); wFill(c, b, [...top, ...bot.reverse()]); c.globalAlpha = a0;
  // 腹部透出的金光、肩胛和后胯的肌肉线
  const fl = (u0, u1, v0, v1, v2, w, col, al, kk) => sweep(c, P(u0, v0), P((u0 + u1) / 2, v1), P(u1, v2), w * s, col, al * fade((u0 + u1) / 2), kk); fl(.08, .78, .5, .62, .55, 15, FG, .42); fl(.1, .46, -.35, .5, .9, 4, FR, .7); fl(.72, 1.02, -.3, .1, .9, 4, FR, .6); fl(.12, .44, -.3, .42, .85, 1.5, FG, .8);
  // 脊背和腹部的发光轮廓，分几笔接起来，断口处露气
  for (const [w, col, al] of [[9, FO, .4], [4.4, FR, .8], [2, FW, .95]]) { fl(-.04, .46, -1, -1.12, -1, w, col, al, .5); fl(.36, .92, -1, -1.04, -1.02, w, col, al, .4); fl(.82, 1.5, -1, -1.25, -1, w * .8, col, al, .3); fl(.2, .66, 1, 1.05, 1, w * .6, col, al * .8, .4); fl(.6, .96, 1, .95, 1.05, w * .6, col, al * .7); }
  // 虎纹：从脊背往下咬，略向后斜，长短不一
  for (let i = 0; i < 9; i++) { const u = .1 + i * .105, d = .1 + .9 * hash(i, 11) * .8; sweep(c, P(u, -1.02), P(u + .075, -.35), P(u + .02 + .05 * hash(i, 3), d), (6.4 - i * .25) * s, FR, .86 * fade(u), .3); if (i % 2) sweep(c, P(u + .05, .98), P(u + .09, .5), P(u + .05, .1), 4.4 * s, FR, .7 * fade(u), .3); }
  // 背上往后飘的火苗，尾巴是三股拧在一起的火
  for (let i = 0; i < 8; i++) { const u = .12 + i * .15, L1 = .34 + .1 * Math.sin(k * .8 + i * 2); sweep(c, P(u, -.95), P(u + L1 * .5, -1.4), P(u + L1, -1.55 - .3 * hash(i, 8)), 7.5 * s, i % 2 ? FO : FA, .62 * fade(u), .25); }
  for (let j = 0; j < 3; j++) { const q = []; for (let i = 0; i <= 12; i++) { const u = .96 + i / 12 * .9; q.push(P(Math.min(1.9, u), Math.sin(u * 7 - k * .6 + j * 2.1) * (1.2 + j * .5) * (u - .8))); } streak(c, q, u => [13, 8, 4][j] * s * (1 - u) * (.5 + u), [FR, FA, FG][j], [.55, .7, .8][j] * fade(1.1)); }
  hind(.92, .1, mix([[16, 24], [-4, 40], [12, 48]], [[-16, 26], [-46, 30], [-80, 46]], ex), 36, 0); leg(.24, .3, mix([[-14, 26], [6, 42], [18, 40]], [[12, 32], [50, 48], [94, 46 - 3 * Math.sin(k * .5)]], ex), 31, 0, fade(.1), 1);
  const H = P(0, -.12); c.save(); c.translate(...H); c.rotate(face); c.translate(17 * s, -3 * s); c.scale(.84 * s, .84 * s); spiritHead(c, k, .06 + .24 * ex + .03 * Math.sin(k * .8), fade(0)); c.restore();
  // 散开：从尾巴开始一路化成墨点和火星
  if (o.out > 0) for (let i = 0; i < 34; i++) { const u = 1.5 * hash(i, 21), t = clamp(((o.out * 2.5 - (2.2 - u)) + .55) / 1.1, 0, 1); if (t <= 0 || t >= 1) continue; const A = P(u, (hash(i, 5) - .5) * 2), [dx, dy] = nor(u), v = (26 + 50 * hash(i, 6)) * t * s; c.save(); c.globalAlpha = a0 * (1 - t) * Math.min(1, t * 5); c.translate(A[0] - dx * v + 8 * Math.sin(i), A[1] - dy * v - 26 * t * s * hash(i, 7)); c.rotate(i + t * 2); c.fillStyle = [INKY, FO, FA, INKY, FG][i % 5]; c.beginPath(); c.ellipse(0, 0, (2 + 4 * hash(i, 9)) * s * (1 - t * .6), (1 + 1.6 * hash(i, 10)) * s, 0, 0, TAU); c.fill(); c.restore(); }
}
// 一条路径：t=0 是现在的虎颈位置，往回走 d 就是身体该在的地方
const wayOf = (f, t1, span, back = 0) => { const q = [f(t1)]; let n = 40; for (let i = 1; i <= n; i++) q.push(f(t1 - i / n * span)); return d => { let i = 0; while (i < n) { const l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]); if (d <= l && l > 0) { const t = d / l; return [lerp(q[i][0], q[i + 1][0], t), lerp(q[i][1], q[i + 1][1], t)]; } d -= l; i++; } const A = q[n - 1], B = q[n], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [B[0] + (B[0] - A[0]) / l * d, B[1] + (B[1] - A[1]) / l * d]; }; };
// 一条火舌：根部宽、尾巴尖，往后甩
function lick(c, x, y, L, w, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(-L * .3, -w * 1.5, -L * .5, w * .5, -L, -w * .9); c.bezierCurveTo(-L * .62, w * 1.1, -L * .3, w * .6, 0, w); c.closePath(); c.fill(); c.restore(); }
// ---------- 人物外观 ----------
// 裙片的坐标：u 是从前到后，L 是离腰的长度；抬腿时布只跟一半
function blazeHem(j, p, at) { const S = robeShape(j, p, at), R = p.rot, dir = u => { const v = S.dir(u) + R; return (v > .6 ? .6 + (v - .6) * .45 : v < -.8 ? -.8 + (v + .8) * .5 : v) - R; }; return (u, L) => { const q = dir(u), A = [j.hip.x + Math.sin(q) * L, Math.min(-.6, j.hip.y + Math.cos(q) * L)], B = S.W(clamp(u, 0, 1), .05), m = clamp((L - 2) / 8, 0, 1); return [lerp(B[0], A[0], m), lerp(B[1], A[1], m)]; }; }
function blazeSkirt(c, j, p, at, solid, back) {
  const I = blazeHem(j, p, at), pane = (o, i, Lo, Li, col) => { const e = o < i ? -1 : 1, a = I(i, 1), b = I(o, 1), q = I(o + .05 * e, Lo * .5), t = I(o + .1 * e, Lo), m = I(lerp(o, i, .5), Lo * .84), n = I(i, Li); wFill(c, solid || col, [a, b, q, t, m, n]); if (solid) return; c.lineJoin = 'round';
    if (!back) for (const [x, y, w] of [[.24, .36, 1], [.34, .62, 1.1]]) { const Q = (d, l) => I(lerp(o, i, clamp(x + d, 0, 1)), Lo * (y + l)); wFill(c, BLZ.or, [Q(-.24, .13), Q(.04, -.02 * w), Q(.42, -.13), Q(.08, .06 * w)]); } // 虎纹
    wLine(c, back ? .7 : .9, back ? '#7d5526' : BLZ.gd, b, q, t, m, n, a); };
  if (back) { pane(-.16, .46, 18, 11, BLZ.dk); pane(1.18, .58, 17, 11, BLZ.dk); return; }
  pane(-.1, .46, 20.5, 12, BLZ.cl); pane(1.1, .56, 19.5, 12, BLZ.cl);
}
// 虎纹拳套：黑皮拳面，四道古铜虎爪压在指节上，护腕橙金两道边。lit 是命中那一瞬的亮度
function blazeGlove(c, e, h, r, lit = 0) {
  const a = Math.atan2(h.y - e.y, h.x - e.x), fl = Math.cos(a) < -.2 ? -1 : 1; c.save(); c.translate(h.x, h.y);
  if (lit > 0) { const g = c.globalAlpha, R = r * (2 + 1.5 * lit); c.globalAlpha = g * Math.min(1, lit * 1.2) * .95; c.drawImage(glow('#ffa02e'), -R, -R, R * 2, R * 2); c.globalAlpha = g; }
  c.rotate(a); c.scale(r / 4.6, r / 4.6 * fl); if (lit > 1) for (const [y, L, w, col] of [[-3, 24, 3.6, '#d9480f'], [3, 20, 3.4, '#d9480f'], [0, 19, 3, '#ffb03b']]) lick(c, 3, y, L, w, y * .05, col); c.lineJoin = c.lineCap = 'round';
  wFill(c, '#1d1512', [[-8.4, -3.1], [-2.4, -3.9], [-2.4, 3.9], [-8.4, 3.1]]); wFill(c, BLZ.or, [[-7.6, 2.6], [-5.6, -3.2], [-4.6, -3.3], [-6, 2.9]]); wFill(c, BLZ.or, [[-5, 3], [-3.9, -1], [-2.9, -1.4], [-3.6, 3.4]]); wLine(c, 1.1, BLZ.gd, [-8.4, -3.3], [-8.4, 3.3]); // 护腕
  c.beginPath(); c.moveTo(-2.4, -4.2); c.quadraticCurveTo(1, -5.6, 4, -4.3); c.quadraticCurveTo(6.4, -2.6, 6.2, .8); c.quadraticCurveTo(5.9, 4.4, 2.6, 4.9); c.lineTo(-2.4, 4.3); c.closePath(); c.fillStyle = lit > .3 ? '#5a2410' : '#2b201b'; c.fill(); c.strokeStyle = '#0c0706'; c.lineWidth = .9; c.stroke();
  wLine(c, 1.35, BLZ.gd, [-2.4, -4.5], [-2.1, 0], [-2.4, 4.6]);
  for (let i = 0; i < 4; i++) { const y = -3.5 + i * 2.2, x = 2.4 - Math.abs(i - 1.4) * .5; c.beginPath(); c.moveTo(x - 1, y - .5); c.quadraticCurveTo(x + 2.6, y - 1.3, x + 4.9, y + .9); c.quadraticCurveTo(x + 2, y + .5, x - 1, y + .55); c.closePath(); c.fillStyle = lit > .3 ? BLZ.hot : '#d99a3e'; c.fill(); } c.restore();
}
// 短披肩：只搭在一侧肩上，往背后垂，下沿撕碎
function blazeCape(c, at, p, solid, sg) {
  const q = [at(1.13, 2.2 * sg), at(1.05, 5 * sg), at(.9, 3.6 * sg), at(.84, .6 * sg), at(.62, -.6 * sg), at(.68, -3 * sg), at(.42, -5.2 * sg), at(.52, -6.6 * sg), at(.3, -10 * sg), at(.56, -9.6 * sg), at(.6, -11.6 * sg), at(.86, -9 * sg), at(1.04, -6 * sg), at(1.14, -2 * sg)]; wFill(c, solid || BLZ.or, q); if (solid) return; c.lineJoin = 'round';
  wFill(c, BLZ.or2, [q[3], q[4], q[5], q[6], q[7], q[8], at(.62, -7 * sg), at(.8, -3.4 * sg)]); for (const [a, b, d, e] of [[1.06, 1.6, .9, -3.6], [1.0, -2.4, .74, -7.4], [.84, -1, .6, -5.4], [.94, -6, .58, -9.8]]) wFill(c, BLZ.dk, [at(a, b * sg), at((a + d) / 2 - .05, ((b + e) / 2 - .6) * sg), at(d, e * sg), at((a + d) / 2 + .05, ((b + e) / 2 + .2) * sg)]);
  wLine(c, .7, '#5a220a', ...q, q[0]);
}
const blazeBack = (c, j, p, at, solid) => blazeSkirt(c, j, p, at, solid, 1);
function blazeFront(c, j, p, at, B, solid, arm, ink, look, lit) {
  const C = p.th === undefined ? 1 : Math.cos(p.th), sg = C >= 0 ? 1 : -1, back = p.th !== undefined && Math.sin(p.th) < -.3, r = B.fi * 1.16; if (solid) { blazeSkirt(c, j, p, at, solid); blazeCape(c, at, p, solid, back ? -sg : sg); return; }
  const ch = B.ch, wa = B.wa, L = (w, col, ...q) => wLine(c, w, col, ...q), ahead = j.hF.x >= j.hB.x, foot = Math.max(j.fF.x, j.fB.x) > Math.max(j.hF.x, j.hB.x) + 6, lF = lit > 1 ? 1 : !foot && ahead ? lit : 0, lB = lit > 1 ? .45 : !foot && !ahead ? lit : 0; c.lineCap = 'butt'; c.lineJoin = 'round';
  const wrap = (e, h, u0, u1, r0, r1, n) => { const nx = -(h.y - e.y), ny = h.x - e.x, d = Math.hypot(nx, ny) || 1, q = (u, s) => { const r = lerp(r0, r1, (u - u0) / (u1 - u0)) * s; return [lerp(e.x, h.x, u) + nx / d * r, lerp(e.y, h.y, u) + ny / d * r]; }; wFill(c, '#b9501f', [q(u0, -1), q(u1, -1), q(u1, 1), q(u0, 1)]); for (let i = 0; i <= n; i++) { const a = lerp(u0, u1, i / n); L(.65, '#6a2a0e', q(a, -1), q(Math.min(u1, a + .05), 1)); } }; // 哑光缠布
  wrap(j.eB, j.hB, .24, .72, B.el * 1.08, B.wr * 1.35, 3); blazeGlove(c, j.eB, j.hB, r, lB); if (p.wb) { wrap(j.eF, j.hF, .24, .72, B.el * 1.08, B.wr * 1.35, 3); blazeGlove(c, j.eF, j.hF, r, lF); }
  for (const [k, f] of [[j.kB, j.fB], [j.kF, j.fF]]) wrap(k, f, .5, .9, B.kn * .9, B.an * 1.4, 4);
  // 无袖武者服
  const V = [at(1.06, -2.6), at(1, -ch * .82), at(.84, -ch), at(.58, -ch * .9), at(.28, -wa * 1.05), at(.28, wa * 1.05), at(.58, ch * .9), at(.84, ch), at(1, ch * .82), at(1.06, 2.6)]; wFill(c, BLZ.cl, V); wFill(c, BLZ.cl2, [at(1, .4 * sg), at(1, ch * .8 * sg), at(.84, ch * sg), at(.58, ch * .9 * sg), at(.5, ch * .3 * sg)]);
  const T = (...q) => wFill(c, BLZ.or, q.map(([u, f]) => at(u, f * sg))); T([.86, -5.8], [.72, -1.6], [.66, -.4], [.72, -5.4]); T([.64, -5.2], [.5, -1], [.45, .2], [.52, -4.6]); T([.8, 5.8], [.72, 2.6], [.66, 1.2], [.68, 5.4]); T([.58, 5], [.47, 1.8], [.42, 1.2], [.48, 4.2]);
  L(.95, BLZ.gd, V[1], V[2], V[3]); L(.95, BLZ.gd, V[8], V[7], V[6]); if (!back) { L(2, BLZ.dk, at(1.05, -1.6 * sg), at(.66, 1.7 * sg), at(.3, .6 * sg)); L(1.1, BLZ.gd, at(1.05, -1.6 * sg), at(.66, 1.7 * sg), at(.3, .6 * sg)); }
  blazeSkirt(c, j, p, at);
  // 绳结腰带：两股粗绳拧在一起，结下垂两条穗子
  const w = wa + 1.9, K = at(.16, (back ? -9 : 1.5) * sg); for (const u of [.235, .09]) { L(3, '#5a220a', at(u, -w), at(u - .01, w)); L(2.1, '#e0702a', at(u, -w), at(u - .01, w)); for (let i = 0; i < 5; i++) { const f = lerp(-w * .85, w * .85, i / 4); L(.6, '#7a3210', at(u + .055, f - .5), at(u - .055, f + .7)); } }
  if (!back) { const q = Math.sin(p.rot + p.to) * .3; for (const [x, l, s] of [[-1.3, 13, -1], [1.4, 15, 1]]) { const e = [K[0] + x + s * 1.1 - q * l, Math.min(-1.5, K[1] + l)], m = [lerp(K[0], e[0], .6), lerp(K[1], e[1], .6)]; L(2.5, '#5a220a', K, m); L(1.6, '#e0702a', K, m); wFill(c, '#c85a1e', [[m[0] - .9, m[1]], [m[0] + .9, m[1]], [e[0] + 1.7, e[1]], [e[0] - 1.5, e[1] + .5]]); L(1, BLZ.gd, [m[0] - 1.2, m[1]], [m[0] + 1.2, m[1]]); } c.fillStyle = '#5a220a'; blob2(c, K[0], K[1], 3); c.fillStyle = '#e0702a'; blob2(c, K[0], K[1], 2.3); L(.7, '#7a3210', [K[0] - 1.6, K[1] - 1], [K[0] + 1.5, K[1] + 1.1]); L(.7, '#7a3210', [K[0] - 1.3, K[1] + 1.2], [K[0] + 1.4, K[1] - 1.2]); }
  if (!p.wb) { arm(); c.fillStyle = ink; c.fill(); wrap(j.eF, j.hF, .24, .72, B.el * 1.08, B.wr * 1.35, 3); }
  blazeCape(c, at, p, 0, back ? -sg : sg); wFill(c, BLZ.cl2, [at(1.0, -3.4), at(1.24, -3), at(1.24, 3), at(1.0, 3.4)]); L(.95, BLZ.gd, at(1.24, -3), at(1.24, 3)); // 立领
  if (!p.wb) blazeGlove(c, j.eF, j.hF, r, lF);
}
// 拳脚的火痕：外面淡墨，里面橙金，中间一线亮白
const blazeTrail = (line, sk) => { line(.24, .95, sk ? 15 : 10, sk ? .5 : .34, INK); line(.13, .9, sk ? 11 : 7.5, .85, '#d9480f'); line(.08, .82, sk ? 6.5 : 4.6, .95, '#ffa02e'); line(.03, .7, sk ? 2.6 : 1.8, 1, '#fff4cc'); };
const blazeLit = f => { const A = f.act; if (A && A.sk && A.d.n === '升炎' && A.t > .1 && A.t < .58) return 1.1; return f.lit ? clamp(1 - (W.t - f.lit) / .13, 0, 1) : 0; };
// 飘带上的虎纹
function tigerCloth(c, A, B, col) { const P = (i, v) => { const k = clamp(Math.floor(i), 0, A.length - 2), u = i - k; return [lerp(lerp(A[k][0], A[k + 1][0], u), lerp(B[k][0], B[k + 1][0], u), v), lerp(lerp(A[k][1], A[k + 1][1], u), lerp(B[k][1], B[k + 1][1], u), v)]; }; for (let i = .5, n = 0; i < A.length - 1.2; i += 1.05, n++) { const s = n % 2, a = s ? 1 : 0, b = s ? .28 : .72; wFill(c, col, [P(i, a), P(i + .5, lerp(a, b, .6)), P(i + .95, b), P(i + .62, a)]); } }

// ---------- 特效 ----------
const HOT = [['rgba(20,12,10,.8)', 1.2], ['#d9480f', 1], ['#ffa02e', .68], ['#fff1c4', .34]];
// 爆开的光芒：长短不齐的尖刺，由外到内越来越亮
function flare(c, R, seed, k, n = 11, sq = 1) { c.save(); c.scale(1, sq); for (const [col, m] of HOT.slice(1)) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i / n / 2 * TAU + seed, r = R * m * (i % 2 ? .36 : .62 + .5 * hash(i, seed)) * k; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.fill(); } c.restore(); }
// 火星：往前上方飘，越飘越小
function cinders(c, n, r, u, seed, up = 40) { for (let i = 0; i < n; i++) { const t = (hash(i, seed) - .5) * 2.6, d = r * (.3 + .9 * hash(i, seed + 1)) * out3(u * 1.6); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * .8 - up * u * hash(i, seed + 2)); c.rotate(t + i); c.fillStyle = i % 3 ? '#ffb03b' : '#d9480f'; c.beginPath(); c.ellipse(0, 0, 3.4 * (1 - u), 1.3 * (1 - u * .6), 0, 0, TAU); c.fill(); c.restore(); } }
// 一卷墨云
function inkPuff(c, x, y, r, a, seed) { c.save(); c.globalAlpha *= a; c.fillStyle = '#3a3230'; c.translate(x, y); for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + seed; blob2(c, Math.cos(t) * r * .7, Math.sin(t) * r * .32, r * (.42 + .25 * hash(i, seed))); } c.restore(); }
// 四道虎爪痕，烧红的裂口
function clawMarks(c, R, k, a, seed = 1) { c.save(); c.globalAlpha = a; for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const y = (i - 1.5) * 9, x0 = m * (16 + Math.abs(i - 1.5) * 7), x1 = m * R * (.98 - Math.abs(i - 1.3) * .12), q = cut(linePts(x0, y * .55, x1, y * 1.7, m * (i - 1.5) * 4, 14), 0, k); if (q.length < 3) continue; brush(c, q, 9, INK, seed + i, { dry: 0, peak: 1.7 }); brush(c, q, 4.8, '#e0571a', seed + i, { dry: 0, peak: 1.7 }); brush(c, q, 1.8, '#ffe08a', seed + i, { dry: 0, peak: 1.7 }); } c.restore(); }
// 虎纹火柱：三层火焰，外面一圈圈深色虎纹往上卷
function tigerPillar(c, p, u) {
  if (p.z) c.scale(p.z, p.z); const on = out3(u * 4), a = Math.min(1, (1 - u) * 2.6), k = p.t * 22, H = 172 * on * (1 + u * .2), W0 = 40 * (1 - u * .3), side = (y, m, s) => m * s * W0 * (.72 + .42 * Math.sin(Math.min(1, y * 1.3) * 2.3)) * Math.pow(Math.max(0, 1 - y), .62) * (1 + .13 * Math.sin(y * 15 - k * .9 + m * 1.4)) + Math.sin(y * 7 - k * .55) * 11 * y; c.globalAlpha = a;
  for (const [s, h, col] of [[1.22, 1.06, 'rgba(20,12,10,.78)'], [1.05, 1, '#c8380f'], [.78, .9, '#f58a22'], [.44, .74, '#ffe08a']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 26; i++) c.lineTo(side(i / 26, -1, s), -H * h * i / 26); for (let i = 26; i >= 0; i--) c.lineTo(side(i / 26, 1, s), -H * h * i / 26); c.fill(); } for (let i = 0; i < 6; i++) { const y = .12 + i * .13, m = i % 2 ? 1 : -1; lick(c, side(y, m, .9), -H * y, 44 * on * (1 - y * .5), 8 * (1 - y * .5), Math.PI / 2 + m * .38, i % 3 ? '#c8380f' : '#f58a22'); }
  for (let i = 0; i < 6; i++) { const q = (i / 6 + u * 1.3) % 1, y = -H * q * .92, w = side(q, 1, .98) - side(q, -1, .98), m = i % 2 ? 1 : -1, x = Math.sin(q * 7 - k * .55) * 7 * q, e = Math.min(1, q * 6, (1 - q) * 3); c.fillStyle = BLZ.st; c.globalAlpha = a * e; c.beginPath(); c.moveTo(x + m * w * .5, y - 5); c.quadraticCurveTo(x + m * w * .1, y + 13, x - m * w * .2, y + 1); c.quadraticCurveTo(x + m * w * .1, y + 24, x + m * w * .48, y + 9); c.fill(); } // 虎纹从两侧往里咬
  c.globalAlpha = a; for (let i = 0; i < 3; i++) { const h = (i / 3 + u * 1.5) % 1, r = 50 * (1 - h * .5), t = u * 15 + i * 2.1; brush(c, arcPts(0, -h * 165, r, r * .27, t, t + 2.2, 14), 4.5 * (1 - h), i ? '#ffb03b' : '#c8380f', i + 3, { dry: 2 }); } c.translate(0, -H * .5); c.rotate(-Math.PI / 2); cinders(c, 9, 130, u, p.seed, 0);
}
FXT.blaze = {
  hpunch(c, p, u) { const e = out3(u * 2), r = p.r; c.globalAlpha = (1 - u) * .95; c.rotate(p.a || 0); for (let i = -2; i <= 2; i++) { const t = i * .36, L = r * (1.9 - Math.abs(i) * .35) * e; brush(c, linePts(Math.cos(t) * L * .35, Math.sin(t) * L * .35, Math.cos(t) * L, Math.sin(t) * L, i * 3, 8), 7.5 * (1 - u * .7), i % 2 ? '#d9480f' : '#ffa02e', i + 9, { dry: 1, peak: 1.5 }); } cinders(c, 8, r * 2.1, u, p.seed, 16); },
  tap(c, p, u) { const k = .55 + .6 * out3(u * 2.5); c.globalAlpha = 1 - u * u; flare(c, p.r * 1.15, p.seed, k); c.strokeStyle = '#ffd97c'; c.lineWidth = 2.4 * (1 - u); c.beginPath(); c.ellipse(0, 0, p.r * .7 * (1 + u), p.r * 1.15 * (1 + u), 0, 0, TAU); c.stroke(); },
  burst(c, p, u) { const e = out3(u * 1.7), r = p.r; c.globalAlpha = Math.min(1, (1 - u) * 1.8); for (let i = 0; i < 13; i++) { const t = i / 13 * TAU + p.seed, L = r * (.55 + .6 * hash(i, p.seed)) * e; brush(c, linePts(Math.cos(t) * L * (.3 + u * .4), Math.sin(t) * L * (.3 + u * .4), Math.cos(t) * L, Math.sin(t) * L, 5, 8), (r * .055 + 2) * (1 - u), i % 4 === 0 ? INK : i % 2 ? '#d9480f' : '#ffa02e', i, { dry: 1, peak: 1.5 }); } if (u < .45) flare(c, r * .5, p.seed + 1, 1 - u * 1.4); c.strokeStyle = '#ffb03b'; c.lineWidth = 3 * (1 - u) * (1 - u); c.beginPath(); c.arc(0, 0, r * .95 * e, 0, TAU); c.stroke(); },
  // 火焰拳影：拳头后面拖三道火舌
  fist(c, p, u) { const s = p.r / 20, e = out3(u * 2.4), big = p.r > 25; c.globalAlpha = 1 - u * u; c.translate((-26 + 40 * e) * s, 0); c.scale(s, s); for (const [y, L, w, col] of [[-10, 78, 9, '#c8380f'], [10, 70, 9, '#c8380f'], [0, 104, 15, '#e0571a'], [1, 76, 10, '#ffa02e'], [1, 46, 6, '#ffe08a']]) lick(c, 2, y, L * (.7 + .3 * e), w, .05 * Math.sin(p.t * 60 + y), col); if (big) return; c.lineJoin = 'round'; c.strokeStyle = BLZ.st; c.lineWidth = 3.4; c.beginPath(); SHAPE.fist(c, '#f58a22', '#7a240a'); },
  gather(c, p, u) { const r = p.r * (1 - out3(u) * .8); c.globalAlpha = Math.min(1, u * 5) * .92; for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + p.seed + u * 2, a = r * .4, b = r * (.9 + .5 * hash(i, p.seed)); c.save(); c.translate(Math.cos(t) * a, Math.sin(t) * a); lick(c, 0, 0, b * .8, 4.5, t + Math.PI + .35, i % 3 ? '#e0571a' : 'rgba(20,12,10,.8)'); lick(c, 0, 0, b * .5, 2.4, t + Math.PI + .35, '#ffb03b'); c.restore(); } flare(c, p.r * .3, 2, u, 9); },
  flames: tigerPillar,
  roar(c, p, u) { const r = p.r * (.45 + .75 * out3(u * 1.4)), h = Math.min(.62, 52 / r); c.globalAlpha = (1 - u) * .9; brush(c, arcPts(0, 0, r, r, -h * 1.15, h * 1.1, 20), 6.5 * (1 - u) + 1, INK, p.seed); brush(c, arcPts(-5, 0, r, r, -h, h, 18), 5 * (1 - u) + .5, '#e0571a', p.seed + 1); brush(c, arcPts(-8, 0, r, r, -h * .7, h * .7, 14), 2.4 * (1 - u), '#ffd97c', p.seed + 2, { dry: 0 }); },
  // 虎啸的地面：往前烧过去的一排虎纹火刺
  spikes(c, p, u) { const n = p.n || 6, a = Math.min(1, (1 - u) * 2.2); c.globalAlpha = a; for (const d of p.one ? [1] : [-1, 1]) for (let i = 0; i < n + 2; i++) { const q = i / (n + 1), on = clamp(u * 7 - q * 2.2, 0, 1); if (on <= 0) continue; const x = d * p.r * (.12 + .95 * q), h = (26 + 24 * hash(i, p.seed)) * (p.h || 1) * 1.35 * on * (1 - u * .4), w = 9 + 4 * hash(i, 2); for (const [m, col] of [[1.25, 'rgba(20,12,10,.85)'], [1, '#d9480f'], [.62, '#ffb03b']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * m, 3); c.quadraticCurveTo(x - w * .4 * m, -h * m * .5, x + d * 9, -h * m); c.quadraticCurveTo(x + w * .9 * m, -h * m * .4, x + w * m, 3); c.fill(); } } c.scale(1, .5); const q = cut(linePts(8, 4, p.r * 1.05, 4, 0, 16), 0, u * 4); if (q.length > 2) { brush(c, q, 10, INK, 4, { dry: 2 }); brush(c, q, 4, '#ffa02e', 5, { dry: 2 }); } },
  // 虎啸：掌前先聚一团墨火，虎头从火里成形，身子被它一路拖出来，前爪扑到招式真正的最远处
  tiger(c, p, u) {
    const e = out3(u * 1.9), way = wayOf(t => [14 + 108 * t, (t > 0 ? -34 * Math.sin(Math.min(1, t) * 2.5) : 9 * -t) + 2], .12 + .88 * e, 2), B = p.B, on = Math.min(1, .25 + u * 9);
    c.globalAlpha = (1 - clamp(u * 3.2, 0, 1)) * .85; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + u * 9, d = 46 * (1 - out3(u * 4)) + 8; sweep(c, [34 + Math.cos(t) * d * 1.5, Math.sin(t) * d * 1.2], [34 + Math.cos(t + .5) * d, Math.sin(t + .5) * d], [34, 0], 8, [FO, FA, INKY][i % 3], .8); } // 聚焰
    c.globalAlpha = on; spiritTiger(c, way, { s: .58 + .3 * e, k: p.t * 22, g: clamp(u * 2.6, 0, 1), in: .3 + u * 5, out: clamp((u - .42) / .54, 0, 1), look: -.12 + .2 * e, reach: -.16 + .2 * e });
    if (B && B.hp > 0 && B.j) { c.save(); c.globalAlpha = 1; c.scale(p.dir, 1); c.translate(B.x - p.x, p.y - B.y); c.scale(B.dir * B.s * (1 - (B.sq || 0) * .6), B.s * (1 + (B.sq || 0))); drawBody(c, B.j, B.cur, B.look, { sway: B.sway, lit: blazeLit(B) }); c.restore(); } // 人始终在虎前面，不被挡住
    if (u < .2) { c.globalAlpha = 1 - u / .2; c.translate(34, 0); flare(c, 30, 3, .6 + u * 3); }
  },
  comet(c, p, u) {
    const f = p.f, F = f.j.fF, x = f.x, y = f.y - F.y * f.s, l = p.l || (p.l = [x - 4 * f.dir, y + 3]), dx = (x - l[0]) * f.dir, dy = l[1] - y; if (Math.hypot(dx, dy) > 1) { const a = Math.atan2(dy, dx); (p.h = p.h || []).unshift([x, y]); p.a = p.a === undefined ? a : p.a + (a - p.a) * .35; p.l = [x, y]; }
    const on = Math.min(1, p.t * 9), al = Math.min(1, (p.life - p.t) * 12), k = p.t * 30; c.globalAlpha = al; c.translate(F.x * f.s, F.y * f.s); if (p.cap) c.rotate(p.a || .5);
    if (p.cap) { for (let i = 0; i < 3; i++) { const t = -.62 + i * .5; sweep(c, [6, Math.sin(t) * 30 - 4], [26 + 4 * i, Math.sin(t) * 30 - 6], [40 - 8 * Math.abs(i - 1), Math.sin(t) * 22 + 2], 4.6 * on, FO, .75, .6); sweep(c, [8, Math.sin(t) * 30 - 4], [27 + 4 * i, Math.sin(t) * 30 - 6], [41 - 8 * Math.abs(i - 1), Math.sin(t) * 22 + 2], 2 * on, FW, .95, .6); } return; } // 脚前只留三道细火痕，虎脸露出来
    // 身体沿着脚真正飞过的轨迹排开，更早的一段接上起跳时的弧线：虎头先到，脊背和后腿依次跟过来
    const H = (p.h || [[x, y]]).map(q => [(q[0] - x) * f.dir, y - q[1]]), z = H[H.length - 1], a = p.a || .5, way = d => { let i = 0; while (i < H.length - 1) { const l = Math.hypot(H[i + 1][0] - H[i][0], H[i + 1][1] - H[i][1]); if (d <= l && l > 0) return [lerp(H[i][0], H[i + 1][0], d / l), lerp(H[i][1], H[i + 1][1], d / l)]; d -= l; i++; } const q = a, w = d / 220; /* 越往后越平 */ return [z[0] - d * Math.cos(q * (1 - .34 * Math.min(1, w))), z[1] - d * Math.sin(q * (1 - .34 * Math.min(1, w)))]; };
    c.save(); c.translate(-6 + 8 * Math.cos(a) - 24 * Math.sin(a), 8 * Math.sin(a) + 27 * Math.cos(a)); spiritTiger(c, way, { s: .58 + .2 * on, k, g: clamp(p.t * 6, 0, 1), in: .35 + p.t * 9, out: clamp((p.t - p.life + .07) / .14, 0, 1), look: a * .72, reach: a * .8 }); c.restore();
    c.rotate(a);
  },
  wake(c, p, u) { const a = (1 - u) * (1 - u), e = .55 + .45 * (1 - u), at = Math.atan2(p.H, p.L); c.globalAlpha = a; for (const [o, w, h, col] of [[-16, 8, .8, INK], [-8, 11, 1, '#d9480f'], [2, 8, .92, '#ffa02e'], [11, 9, .7, '#d9480f'], [18, 5, .5, INK]]) brush(c, linePts(-10, -14 + o, -p.L * h - 10, -p.H * h - 14 + o * 1.5, 10), w * e, col, o + 20, { dry: 3 }); c.rotate(at); for (let i = 0; i < 5; i++) { const x = -40 - i * Math.hypot(p.L, p.H) * .16; wFill(c, BLZ.st, [[x, -24 + i * 2], [x - 9, -4], [x - 4, 8 - i], [x - 16, -3]]); } },
  crown(c, p, u) { const e = out3(u * 2.2), n = p.n || 11, r = p.r; c.globalAlpha = Math.min(1, (1 - u) * 2.2); for (let i = 0; i < n; i++) { const t = Math.PI + (i + .5) / n * Math.PI, L = r * (.6 + .55 * hash(i, p.seed)) * e, x = Math.cos(t), y = Math.sin(t) * (.75 + .35 * hash(i, 3)), a = Math.atan2(-y, -x), w = (9 + 5 * hash(i, p.seed + 1)) * (1 - u * .7); lick(c, x * L * .2, y * L * .2, L * .9, w * 1.2, a, i % 3 === 1 ? 'rgba(20,12,10,.85)' : '#d9480f'); lick(c, x * L * .2, y * L * .2, L * .62, w * .6, a, '#ffb03b'); } cinders(c, 10, r, u, 3, 60); },
  // 落地：两边各四道虎爪裂口，外面一圈爆发的火环
  bring(c, p, u) { const e = out3(u * 1.8), r = p.r * e, big = p.r > 100; c.save(); c.scale(1, .24); c.globalAlpha = Math.min(1, (1 - u) * 1.7); if (big) { c.save(); c.scale(1, 1.25); clawMarks(c, p.r * .86, clamp(u * 5, 0, 1), Math.min(1, (1 - u) * 2.4), 3); c.restore(); } for (const [m, w, col] of [[1.02, 15, INK], [.97, 12, '#d9480f'], [.92, 6, '#ffb03b'], [.9, 2, '#fff1c4']]) { c.strokeStyle = col; c.lineWidth = w * (1 - u * .75); c.beginPath(); c.arc(0, 0, r * m, 0, TAU); c.stroke(); } c.restore(); c.globalAlpha = Math.min(1, (1 - u) * 1.8); const n = big ? 18 : 8; for (let i = 0; i < n; i++) { const t = (i + .5) / n * TAU, h = (big ? 24 : 12) * (.6 + .8 * hash(i, 6)) * (1 - u) * Math.min(1, u * 8), x = Math.cos(t) * r, y = Math.sin(t) * r * .24; for (const [m, col] of [[1, '#d9480f'], [.58, '#ffc24d']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 7 * m, y + 2); c.quadraticCurveTo(x - 3 * m, y - h * .5 * m, x + Math.cos(t) * 7, y - h * m * 1.3); c.quadraticCurveTo(x + 5 * m, y - h * .4 * m, x + 7 * m, y + 2); c.fill(); } } },
  // 百裂拳起手：身后亮起一双虎眼，左右各三道爪痕
  u_quan(c, p, u) {
    const a = Math.min(1, u * 8, (1 - u) * 4); c.globalAlpha = a; for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const k = out3(clamp(u * 4.5 - i * .2, 0, 1)), y = -132 + i * 33, x = 158 - Math.abs(i - 1.5) * 14, q = cut(linePts(m * x, y - 14, m * (66 + (i % 2) * 10), y + 12, m * 5, 15), 0, k); brush(c, q, 9, INK, i + 3, { dry: 1, peak: 1.4 }); brush(c, q, 6, '#d9480f', i + 8, { dry: 0, peak: 1.4 }); brush(c, q, 2.4, '#ffc24d', i + 5, { dry: 0, peak: 1.4 }); }
    const o = out3(clamp(u * 3 - .25, 0, 1)); for (const m of [-1, 1]) { c.save(); c.translate(m * 31, -128); c.scale(m, .35 + .65 * o); c.rotate(.22); for (const [s, col] of [[1.28, INK], [1.1, '#e0571a'], [.86, '#ffe9a0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-19 * s, 5 * s); c.quadraticCurveTo(-2, -15 * s, 23 * s, -9 * s); c.quadraticCurveTo(8 * s, 9 * s, -19 * s, 5 * s); c.fill(); } c.fillStyle = BLZ.st; c.beginPath(); c.ellipse(1, -2.5, 2.3, 6.6, 0, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.scale(1, .22); for (let i = 0; i < 4; i++) brush(c, arcPts(0, 8, 122, 122, i * 1.57 + u * 3, i * 1.57 + 1.25 + u * 3, 18), 13, ['#d9480f', INK, '#ffa02e', INK][i], i, { dry: 3 }); c.restore();
  },
  // 百裂拳最后一拳：拳势往前一冲，火焰沿着出拳的方向汇成更大的火虎扑出去，尾巴先散成墨焰
  bigtiger(c, p, u) {
    const e = out3(u * 2.3), way = wayOf(t => [-16 + 130 * t, -20 - (t > 0 ? 28 * Math.sin(t * 1.9) : 7 * t)], .2 + .8 * e, 2.4); c.globalAlpha = (1 - clamp(u * 3, 0, 1)) * .8; for (let i = 0; i < 8; i++) { const y = (i - 3.5) * 13; sweep(c, [-120 + 40 * hash(i, 2), y * 1.5 - 20], [-30, y], [62, y * .15], 12, [FO, FA, INKY, FR][i % 4], .8, .7); }
    c.globalAlpha = Math.min(1, .3 + u * 9); spiritTiger(c, way, { s: .92 + .42 * e, k: p.t * 22, g: clamp(u * 3, 0, 1), in: .3 + u * 5.5, out: clamp((u - .28) / .64, 0, 1), look: -.14 + .24 * e, reach: -.1 + .22 * e });
  }
};
// 大火虎只是多画一层，随机数一个都不用，所以和原皮肤的战斗完全同步
const blazeTiger = f => P({ k: 'fx', fn: 'bigtiger', x: f.x, y: f.y + 52, dir: f.dir, col: f.look.col, life: .62, seed: 6, tm: f.look.fxs, back: 1 });
