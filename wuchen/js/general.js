// 岳锋皮肤「镇岳将军」：玄甲、战裙、黑金重剑和专属特效。只管画，不碰动作、判定和数值。
// 这里不用 Math.random，随机感都来自 hash，所以换不换皮肤，战斗过程一模一样
const GEN = { plate: '#241d19', dk: '#15110f', lit: '#3a3028', gd: '#c8952f', hi: '#f3cf74', br: '#6b4a14', red: '#b8321f' };
// 剑身上的山岳裂纹：一条主脉，两条支脉。坐标和重剑一致，x 沿剑身
const VEIN = [[[7, 1.2], [13, -1.8], [18, 1.6], [24, -2.4], [30, .8], [36, -1.6], [41, .9]], [[18, 1.6], [22, 3.4], [27, 2.6]], [[30, .8], [33, 3.2], [37, 2.8]]];
const veins = (c, k = 1, n = 9) => { c.beginPath(); for (const v of VEIN) { const m = Math.max(1, Math.ceil(v.length * k)); v.slice(0, Math.min(m, n)).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); } };
function generalBlade(c, k) {
  const s = k[7] === 'S', B = (o = 0) => { c.beginPath(); c.moveTo(4, -5 + o); c.lineTo(38, -5 + o); c.lineTo(46.5 - o * 1.6, .4); c.lineTo(38, 5 - o); c.lineTo(4, 5 - o); c.closePath(); }, G = (o = 0) => { c.beginPath(); c.moveTo(2 + o, -8.6 + o); c.lineTo(6.8 - o, -8.6 + o); c.lineTo(6.8 - o, -5.6); c.lineTo(5.8 - o, -5.2); c.lineTo(5.8 - o, 5.2); c.lineTo(6.8 - o, 5.6); c.lineTo(6.8 - o, 8.6 - o); c.lineTo(2 + o, 8.6 - o); c.closePath(); };
  if (s) { c.fillStyle = k.slice(0, 7); B(); c.fill(); G(); c.fill(); c.fillRect(-10, -1.6, 13, 3.2); return; }
  c.lineJoin = 'round'; c.strokeStyle = PAPER; c.lineWidth = 1.4; B(); c.stroke(); G(); c.stroke();
  c.fillStyle = GEN.gd; B(); c.fill(); c.fillStyle = GEN.dk; c.beginPath(); c.moveTo(4, -4); c.lineTo(37.4, -4); c.lineTo(43.6, .2); c.lineTo(37, 3); c.lineTo(4, 3); c.closePath(); c.fill(); // 刀口一侧的金边更宽
  c.lineCap = 'round'; c.strokeStyle = GEN.br; c.lineWidth = 2; veins(c); c.stroke(); c.strokeStyle = GEN.hi; c.lineWidth = .95; veins(c); c.stroke();
  c.fillStyle = INK; c.fillRect(-9, -1.5, 12, 3); c.fillStyle = GEN.br; for (const x of [-7, -4.4, -1.8]) c.fillRect(x, -1.5, .8, 3); c.fillStyle = GEN.gd; c.fillRect(-11.4, -2.5, 3, 5); c.fillStyle = GEN.dk; c.fillRect(-10.6, -1.2, 1.3, 2.4);
  c.fillStyle = GEN.gd; G(); c.fill(); c.fillStyle = GEN.dk; G(1.1); c.fill();
}
// 天罚的巨剑：和手里的重剑同一个造型，放大后重新画细节。剑尖在原点，朝下
const SKYV = [[[2, -34], [-7, -58], [6, -84], [-5, -108], [8, -134], [-3, -158], [3, -186]], [[-7, -58], [-13, -72], [-11, -86]], [[6, -84], [13, -96], [11, -112]], [[-5, -108], [-13, -122], [-12, -136]], [[8, -134], [14, -146], [12, -164]], [[-3, -158], [-12, -170], [-10, -186]]];
function skySword(c, lit) {
  const P = (col, ...q) => { c.fillStyle = col; poly(c, ...q); }, V = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.lineCap = 'round'; for (const [n, v] of SKYV.entries()) { c.lineWidth = n ? w * .6 : w; c.beginPath(); v.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } };
  P(INK, 0, 4, -25, -31, -25, -200, 25, -200, 25, -31); P(GEN.gd, 0, 0, -22.5, -32, -22.5, -200, 22.5, -200, 22.5, -32); P(GEN.hi, 0, 0, -22.5, -32, -22.5, -200, -20.5, -200, -20.5, -33); P(GEN.dk, 0, -9, -17, -35, -17, -200, 19.5, -200, 19.5, -34); P(GEN.lit, 1, -11, 1, -200, 19.5, -200, 19.5, -34);
  V(6.5, GEN.br); V(3.4, GEN.gd); V(1.3, '#ffe9ae'); if (lit > .03) { const a = c.globalAlpha; c.globalAlpha = a * lit; V(5, GEN.hi); V(2.4, '#fffbe8'); c.globalAlpha = a; }
  // 护手：回纹方框；剑柄缠带；八角柄头
  P(INK, -43, -196, 43, -196, 43, -222, -43, -222); P(GEN.gd, -41, -198, 41, -198, 41, -220, -41, -220); P(GEN.dk, -37, -201.5, 37, -201.5, 37, -216.5, -37, -216.5); c.strokeStyle = GEN.gd; c.lineWidth = 2; c.beginPath(); for (const m of [-1, 1]) { c.moveTo(m * 12, -209); c.lineTo(m * 31, -209); c.lineTo(m * 31, -205); c.lineTo(m * 20, -205); } c.stroke(); c.fillStyle = GEN.gd; blob2(c, 0, -209, 5); c.fillStyle = GEN.red; blob2(c, 0, -209, 2.6);
  P(INK, -7, -220, 7, -220, 7, -262, -7, -262); c.fillStyle = GEN.br; for (let y = -228; y > -260; y -= 7) poly(c, -7, y, 7, y - 4, 7, y - 1.5, -7, y + 2.5); P(GEN.gd, -10, -260, 10, -260, 12, -266, 8, -275, -8, -275, -12, -266); P(GEN.dk, -5, -263, 5, -263, 5, -271, -5, -271);
}
// 战裙：前后两大片，跟着两条大腿张开，中间开衩，腿始终露在外面
function skirt(c, j, p, at, solid, back) {
  const S0 = robeShape(j, p, at), R0 = p.rot, S = { ...S0, P: (u, L) => { const q = (v => v > .55 ? .55 + (v - .55) * .45 : v < -.75 ? -.75 + (v + .75) * .5 : v)(S0.dir(u) + R0) - R0; return [j.hip.x + Math.sin(q) * L, Math.min(-.6, j.hip.y + Math.cos(q) * L)]; } }, /* 抬腿时裙摆只跟一半，布是垂着的 */ I = (a, b, L) => { const A = S.P(a, L), B = S.W(clamp(b, 0, 1), .06), m = clamp((L - 2) / 9, 0, 1); return [lerp(B[0], A[0], m), lerp(B[1], A[1], m)]; };
  const pane = (o, i, Lo, Li, col) => { // o 外侧，i 开衩一侧；下摆是外长内短的尖角
    const a = I(i, i, 1), b = I(o, o, 1), e = I(o, o, Lo), m = I(lerp(o, i, .55), lerp(o, i, .55), Lo * .8), f = I(i, i, Li), sway = (o < .5 ? -1 : 1) * S.s;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.quadraticCurveTo(...I(o + .08 * (o < .5 ? -1 : 1), o, Lo * .5), e[0] + sway * 1.5, e[1]); c.lineTo(...m); c.lineTo(...f); c.closePath(); c.fillStyle = solid || col; c.fill(); if (solid) return;
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = GEN.gd; c.lineWidth = 1.15; c.beginPath(); c.moveTo(...b); c.quadraticCurveTo(...I(o + .08 * (o < .5 ? -1 : 1), o, Lo * .5), e[0] + sway * 1.5, e[1]); c.lineTo(...m); c.lineTo(...f); c.lineTo(...a); c.stroke();
    if (!back) { const q = (u, l) => I(lerp(o, i, u), lerp(o, i, u), l); c.strokeStyle = GEN.gd; c.lineWidth = .85; c.beginPath(); [[.14, .8], [.34, .56], [.46, .66], [.56, .58], [.8, .74]].forEach(([u, l], n) => { const v = q(u, Lo * l); n ? c.lineTo(...v) : c.moveTo(...v); }); c.stroke(); } // 山岳纹
  };
  if (back) { pane(-.2, .44, 20, 13, GEN.dk); pane(1.2, .56, 18, 13, GEN.dk); return; }
  pane(-.14, .4, 21, 11, GEN.plate); pane(1.12, .62, 19.5, 11, GEN.plate);
}
// 肩甲：三层叠片，由大到小，每层压一道金边
function pauldron(c, s, e, lean, solid, k = 1) {
  const a = Math.atan2(e.y - s.y, e.x - s.x) - Math.PI / 2; c.save(); c.translate(s.x - Math.sin(a) * 4, s.y + Math.cos(a) * 4); c.rotate(a * .5 + lean * .4); c.scale(k * 1.08, k * 1.08);
  for (const [y, w, h] of [[2.6, 5.6, 5], [-.2, 6.4, 5.2], [-3.2, 6.6, 5.6]]) { c.beginPath(); c.moveTo(-w, y + h * .55); c.quadraticCurveTo(-w * .95, y - h * .35, -w * .1, y - h * .5); c.quadraticCurveTo(w * .8, y - h * .5, w * 1.08, y + h * .6); c.quadraticCurveTo(0, y + h * .12, -w, y + h * .55); c.closePath(); if (solid) { c.fillStyle = solid; c.fill(); continue; } c.fillStyle = y < -1 ? GEN.lit : GEN.plate; c.fill(); c.strokeStyle = GEN.gd; c.lineWidth = .95; c.lineJoin = 'round'; c.stroke(); }
  c.restore();
}
const mailBack = (c, j, p, at, solid) => { skirt(c, j, p, at, solid, 1); pauldron(c, j.sB, j.eB, p.rot + p.to, solid, .86); };
// 身体剪影之后画：胸甲、战裙、腰带、护腕、肩甲。arm 重画前臂，让手臂压在甲片前面
function mailFront(c, j, p, at, B, solid, arm, ink) {
  const back = p.th !== undefined && Math.sin(p.th) < -.3, sg = p.th === undefined || Math.cos(p.th) >= 0 ? 1 : -1;
  if (!solid) { const w = B.ch * .8; c.fillStyle = GEN.plate; c.beginPath(); c.moveTo(...at(.98, -w)); c.lineTo(...at(.98, w)); c.lineTo(...at(.6, w * 1.02)); c.lineTo(...at(.3, B.wa * .9)); c.lineTo(...at(.3, -B.wa * .9)); c.lineTo(...at(.6, -w * 1.02)); c.closePath(); c.fill(); c.strokeStyle = GEN.gd; c.lineWidth = .8; c.beginPath(); c.moveTo(...at(.92, (back ? 0 : 2.2) * sg)); c.lineTo(...at(.3, (back ? 0 : .9) * sg)); c.moveTo(...at(.56, -w)); c.lineTo(...at(.5, 0)); c.lineTo(...at(.56, w)); c.stroke(); }
  skirt(c, j, p, at, solid, 0);
  if (!solid) {
    const w = B.wa + 1.9; c.strokeStyle = GEN.dk; c.lineCap = 'butt'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(...at(.15, -w)); c.lineTo(...at(.15, w)); c.stroke(); c.strokeStyle = GEN.gd; c.lineWidth = .95; c.beginPath(); for (const u of [.05, .26]) { c.moveTo(...at(u, -w)); c.lineTo(...at(u, w)); } c.stroke();
    if (!back) { const b = at(.15, 2 * sg); c.fillStyle = GEN.gd; blob2(c, b[0], b[1], 2.5); c.fillStyle = GEN.dk; blob2(c, b[0], b[1], 1.55); c.fillStyle = GEN.hi; blob2(c, b[0], b[1], .75); }
  }
  if (!p.wb) { arm(); c.fillStyle = ink; c.fill(); }
  if (!solid) for (const [e, h] of [[j.eB, j.hB], [j.eF, j.hF]]) { const L = u => ({ x: lerp(e.x, h.x, u), y: lerp(e.y, h.y, u) }), a = L(.3), b = L(.84), nx = -(h.y - e.y), ny = h.x - e.x, d = Math.hypot(nx, ny) || 1; c.beginPath(); cap(c, a, b, B.el * 1.12, B.wr * 1.3); c.fillStyle = GEN.plate; c.fill(); c.strokeStyle = GEN.gd; c.lineWidth = 1; c.beginPath(); for (const [q, r] of [[a, B.el * 1.2], [b, B.wr * 1.45]]) { c.moveTo(q.x - nx / d * r, q.y - ny / d * r); c.lineTo(q.x + nx / d * r, q.y + ny / d * r); } c.stroke(); }
  if (solid) pauldron(c, j.sF, j.eF, p.rot + p.to, solid);
}
// ---------- 特效 ----------
// 黑金剑气：宽墨、暗金、亮金、一线白
function gslash(c, pts, w, seed, a = 1) { if (pts.length < 3) return; c.globalAlpha = a * .9; brush(c, pts, w * 1.15, INK, seed, { dry: 6, peak: 1.25 }); c.globalAlpha = a; const k = (q, m) => q.map(p => [p[0] * m, p[1] * m]); brush(c, k(pts, .97), w * .66, GEN.br, seed + 2, { dry: 3, peak: 1.35 }); brush(c, k(pts, .98), w * .4, GEN.gd, seed + 3, { dry: 2, peak: 1.4 }); brush(c, k(pts, .992), w * .13, '#fff2c8', seed + 4, { dry: 0, peak: 1.4 }); }
// 飞石：黑色碎块，一面亮金
function stones(c, n, r, u, seed, up = 90) { for (let i = 0; i < n; i++) { const h = hash(i, seed), x = (hash(i, seed + 3) * 2 - 1) * r * (.35 + .65 * out3(u * 1.4)), y = -up * (.4 + h * .8) * Math.sin(Math.min(1, u * (1.15 + h * .3)) * Math.PI), z = 2 + 4 * hash(i, seed + 5); if (y > 2) continue; c.save(); c.translate(x, y); c.rotate(i + u * (4 + 6 * h)); c.fillStyle = INK; poly(c, -z, -z * .4, 0, -z, z * 1.1, -z * .2, z * .5, z * .8, -z * .6, z * .7); if (i % 2) { c.fillStyle = GEN.gd; poly(c, 0, -z, z * 1.1, -z * .2, z * .1, 0); } c.restore(); } }
// 贴地裂纹：从中心往外劈开的折线，底下黑、缝里金
function cracks(c, n, R, k, seed, a = 1, w = 1) {
  const L = []; for (let i = 0; i < n; i++) { const t = (i + .5 * hash(i, seed)) / n * TAU, q = [[0, 0]]; let b = t; for (let s = 1; s <= 5; s++) { b += (hash(i * 7 + s, seed) - .5) * .55; const r = R * k * (s / 5) * (.7 + .3 * hash(i, seed + 2)); q.push([Math.cos(b) * r, Math.sin(b) * r]); } L.push(q); if (i % 2) L.push([q[3], [q[3][0] + Math.cos(b + .8) * R * k * .24, q[3][1] + Math.sin(b + .8) * R * k * .24]]); }
  c.save(); c.scale(1, .2); c.lineJoin = 'miter'; c.lineCap = 'round'; for (const [col, m] of [[INK, 15], [GEN.gd, 7.5], ['#ffe9ae', 2.6]]) { c.globalAlpha = a; c.strokeStyle = col; for (const q of L) for (let s = 1; s < q.length; s++) { c.lineWidth = m * w * (1 - (s - 1) / 6); c.beginPath(); c.moveTo(...q[s - 1]); c.lineTo(...q[s]); c.stroke(); } } c.restore();
}
const redInk = (c, n, r, u, seed) => { c.fillStyle = GEN.red; for (let i = 0; i < n; i++) { const t = Math.PI + hash(i, seed) * Math.PI, d = r * (.3 + .8 * hash(i, seed + 1)) * out3(u * 1.8); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * .8 + 46 * u * u); c.rotate(t + u); c.beginPath(); c.ellipse(0, 0, 4.6 * (1 - u * .6), 1.5, 0, 0, TAU); c.fill(); c.restore(); } };
FXT.general = {
  rise(c, p, u) { if (p.flip) { c.beginPath(); c.rect(-300, -400, 600, 406); c.clip(); c.scale(1, -1); c.translate(0, 118); } const e = out3(u * 2.6), t = clamp((u - .3) / .7, 0, 1), pts = arcPts(0, -62, 92, 104, 1.5, -2.35, 34); gslash(c, cut(pts, t * .9, e), 18 * (1 - t * .6), p.seed, 1 - t * t); if (u < .6) gslash(c, cut(arcPts(4, -60, 72, 84, 1.35, -2.05, 28), t, e), 8, p.seed + 9, .85 - u); c.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const q = pts[Math.min(33, (i + 1) * 3.4 * e | 0)], d = 1.06 + .3 * u * hash(i, p.seed); c.fillStyle = i % 3 ? GEN.hi : INK; c.save(); c.translate(q[0] * d, q[1] * d); c.rotate(i); c.fillRect(-2.2, -.9, 4.4, 1.8); c.restore(); } },
  wheel(c, p, u) { const a = -1.9 + u * 7.5, r = p.r, al = Math.min(1, (1 - u) * 3); gslash(c, arcPts(0, 0, r, r, a - 3.6, a, 32), 13, p.seed, al); gslash(c, arcPts(0, 0, r * .78, r * .78, a - 2.2, a - .2, 22), 6, p.seed + 5, al * .7); },
  // 震地：裂开的黑岩，棱上带金脉；两侧铺开时地面同时炸出裂纹和碎石
  spikes(c, p, u) { const n = p.n || 7, r = p.r, fade = Math.min(1, (1 - u) * 2.4); if (!p.one) { cracks(c, 7, r, out3(u * 3.2), p.seed, fade, .8); c.globalAlpha = fade; stones(c, 12, r, u, p.seed, 80); } for (const m of p.one ? [1] : [-1, 1]) for (let i = 0; i < n; i++) { const d = (i + .7) / n, k = clamp((u - d * .16) * 9, 0, 1), dn = clamp((u - .55 - d * .1) * 4, 0, 1), h = (26 + 42 * hash(i, p.seed + m)) * (1.15 - d * .55) * (p.h || 1) * Math.sin(k * 1.9) * (1 - dn * dn), x = m * d * r, l = m * (6 + 12 * d), w = 8 + 5 * hash(i, p.seed + 7); if (h < 1.5) continue; c.globalAlpha = 1; shard(c, x, h, w, l, '#3b2f26'); c.strokeStyle = GEN.gd; c.lineWidth = 1.7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + w * .2, 2); c.lineTo(x + l * .3 - 2, -h * .32); c.lineTo(x + l * .5 + 2, -h * .55); c.lineTo(x + l, -h); c.stroke(); } },
  bring(c, p, u) { const e = out3(u * 1.5), r = p.r * (.25 + .75 * e); c.save(); c.scale(1, .2); c.globalAlpha = (1 - u * u) * .9; for (const [q, w, col, o] of [[1, 17, INK, 0], [.985, 10, GEN.gd, 1], [.975, 3.4, '#ffe9ae', 2]]) for (let i = 0; i < 3; i++) { const a = i * 2.094 + p.seed; brush(c, arcPts(0, 10, r * q, r * q, a, a + 2.3, 24), w * (1 - u * .8) + 1, col, p.seed + i + o, { dry: o ? 1 : 4, peak: 1 }); } c.restore(); },
  crown(c, p, u) { const e = out3(u * 2.2), n = p.n || 11, r = p.r; c.globalAlpha = Math.min(1, (1 - u) * 2.2); for (let i = 0; i < n; i++) { const t = Math.PI + (i + .5) / n * Math.PI, L = r * (.6 + .55 * hash(i, p.seed)) * e, sx = Math.cos(t), sy = Math.sin(t) * (.8 + .4 * hash(i, 3)), q = linePts(sx * L * .25 * (1 + u), sy * L * .2 * (1 + u), sx * L, sy * L, 12 * sx), w = (7 + 5 * hash(i, p.seed + 1)) * (1 - u * .8); brush(c, q, w, INK, i + p.seed, { dry: 3, peak: 1.5 }); if (i % 2) brush(c, q, w * .5, GEN.gd, i + 2, { dry: 1, peak: 1.5 }); } stones(c, 9, r * 1.2, u, p.seed + 2, r); redInk(c, 4, r, u, p.seed); },
  // 旋风：剑扫过的圆面铺成不断的黑金环，外面再套两圈高低错开的剑气
  whirl(c, p) {
    const f = p.f, F = p.back, dp = f.dp, on = Math.min(1, p.t * 7, (p.life - p.t) * 6), th = dp ? dp.th : p.t * 21, S = f.sw3 || [58, -40, 0], R = Math.max(40, Math.abs(S[0])) * f.s * 1.04, H = S[1] * f.s, ox = S[2] * f.s;
    const ring = (y, r, sw, e, w, al) => { c.save(); c.beginPath(); c.rect(-280, F ? -420 : y, 560, F ? 420 + y : 440); c.clip(); c.translate(ox, y); c.scale(1, TILT + .03); const A = (k, q = sw) => arcPts(0, 0, r * k, r * k, e - q, e, 44); c.globalAlpha = al * (F ? .6 : .95); brush(c, A(.8), R * .26 * w, INK, 3, { dry: 6, peak: 1.7 }); brush(c, A(.88), R * .13 * w, GEN.br, 5, { dry: 4, peak: 1.8 }); brush(c, A(.94), R * .085 * w, GEN.gd, 6, { dry: 2, peak: 1.9 }); brush(c, A(.99, sw * .85), R * .032 * w, '#fff2c8', 7, { dry: 0, peak: 2 }); c.restore(); };
    const sw = Math.min(5.7, th); if (dp) { ring(H, R, sw, th, 1, on); ring(H - 34 * on, R * .78, Math.min(4.4, th), th * .9 - 2, .55, on * .8); ring(H + 26, R * .9, Math.min(4.4, th), th * .95 - 3.6, .5, on * .75); }
    for (let i = 0; i < 16; i++) { const k = (hash(i, 4) + p.t * (.7 + hash(i, 5) * .6)) % 1, a = th * (.6 + .25 * hash(i, 6)) + i * 1.9, r = (46 + k * 84) * on; if ((Math.sin(a) < 0) !== !!F) continue; c.save(); c.globalAlpha = on * Math.sin(k * Math.PI); c.translate(Math.cos(a) * r, -k * 140 + Math.sin(a) * r * TILT); c.rotate(a * 2); const z = 2 + 3 * hash(i, 7); c.fillStyle = i % 3 ? INK : GEN.gd; poly(c, -z, 0, 0, -z * .6, z, 0, 0, z * .6); c.restore(); }
  },
  swordring(c, p, u) { const r = p.r * (.14 + .9 * out3(u * 1.5)), a = Math.min(1, (1 - u) * 1.2), f = p.far; for (const [h, w] of [[16, 1], [62, .5]]) { const k = h > 20 ? .72 : 1, pts = arcPts(0, -h, r * k, r * k * .2, f ? Math.PI : 0, f ? TAU : Math.PI, 30); c.globalAlpha = a; brush(c, pts, 13 * w * (1 - u * .7), INK, p.seed, { dry: 3, peak: 1 }); brush(c, pts, 7 * w * (1 - u * .7), GEN.gd, p.seed + 1, { dry: 1, peak: 1 }); brush(c, pts, 2.2 * w, '#fff2c8', 2, { dry: 0, peak: 1 }); } },
  // 剑阵：外圈是实际伤害范围。黑底金环，八柄小剑朝外慢慢转，中间的地裂随每次剑气亮起来
  field(c, p) {
    const J = p.J; if (!J.land && J.A.t > 1.1 || J.end > 1.45) { p.t = p.life; return; } const e = out3(p.t * 2.6), al = J.end ? clamp(1.45 - J.end, 0, .45) / .45 : 1, R = J.R * e, b = J.beat || 0;
    c.save(); c.scale(1, .17); c.translate(0, 12); c.globalAlpha = al * .34; c.fillStyle = '#120d0a'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.globalAlpha = al * (.1 + b * .3); c.fillStyle = GEN.hi; c.fill(); c.globalAlpha = al; for (const [q, w, col] of [[1, 15, INK], [1, 7, GEN.gd], [1, 2.4, '#ffe9ae'], [.66, 9, INK], [.66, 4.4, GEN.gd]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, R * q, 0, TAU); c.stroke(); }
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(p.t * .6 + i * TAU / 8); c.translate(R * .69, 0); c.scale(R / 165, R / 165); for (const [k, col] of [[1, INK], [.62, GEN.gd]]) { c.fillStyle = col; poly(c, 0, -7 * k, 30, -7 * k, 44 * (k < 1 ? .92 : 1), 0, 30, 7 * k, 0, 7 * k); c.fillRect(2, -15 * k, 7 * k, 30 * k); } c.restore(); } c.restore();
    if (J.land) { c.translate(0, 2); cracks(c, 9, J.R * .92, clamp((J.land - 1) * 1.6 + .35, 0, 1), 5, al * (.8 + .2 * b), .85 + b * .5); }
  },
  // 天剑：巨大的黑金宽刃，剑身裂纹在落地时和每次剑气时发亮
  heaven(c, p) {
    const s = heavenAt(p); if (!s) return; const { J, q, y, gone, jolt } = s, b = J.beat;
    if (!J.land) { c.globalAlpha = q; for (let i = 0; i < 9; i++) { const x = (i - 4) * 15, h = 150 + 200 * hash(i, 3); brush(c, linePts(x, y - 140 - h, x, y - 60 + 40 * hash(i, 5), 0, 10), i % 2 ? 2.4 : 4.4, i % 3 ? INK : GEN.hi, i, { dry: 0, peak: 1.5 }); } }
    c.translate(jolt, y); c.globalAlpha = (1 - gone) * (.34 + b * .45); const gl = glow(GEN.gd); for (const h of [40, 130, 220]) c.drawImage(gl, -84, -h - 84, 168, 168);
    c.save(); c.beginPath(); c.rect(-110, -460, 220, 464); c.clip(); c.globalAlpha = 1 - gone * gone;
    c.translate(0, 26); skySword(c, clamp((J.land ? .3 : 0) + b, 0, 1)); c.restore();
    if (J.land && J.land < 2) { c.translate(-jolt, 0); c.globalAlpha = 1; redInk(c, 7, 120, J.land - 1, 11); }
  }
};
