// 赤烈皮肤「炎虎武尊」：无袖武者服、虎纹披肩、绳结腰带、虎纹拳套，和一只水墨火焰画成的猛虎。
// 只管画，不碰动作、判定和数值。不用 Math.random，换不换皮肤战斗过程一模一样
const BLZ = { dk: '#150d0a', cl: '#261b17', cl2: '#3a2a23', or: '#d9621f', or2: '#a8430f', gd: '#c98f3c', hi: '#ffc25a', hot: '#fff1c4', st: '#26110a', red: '#c23a12', lit: '#f58a22' };
// 颊毛：一簇簇往后扫的火舌
function ruffOf(R, L) { const P = a => [-4 + Math.cos(a) * R, 2 + Math.sin(a) * R * 1.12], n = 7; let d = `M${P(-1.5)}`; for (let i = 0; i < n; i++) { const a = -1.6 - i * .47, b = a - .47, [x, y] = P((a + b) / 2), [u, v] = P(b), l = L * (.62 + .38 * Math.sin((i + .6) / n * Math.PI)) * (i % 2 ? .8 : 1), e = Math.sin((a + b) / 2), tx = x - l, ty = y + e * l * .34 - 3; d += `Q${x - l * .35} ${y + e * 9 - 3} ${tx} ${ty}Q${x - l * .5} ${(ty + v) / 2 + 4} ${u} ${v}`; } return d + 'L12 32Z'; }
const TGR = Object.fromEntries(Object.entries({
  body: 'M-28-26C-44-35-58-34-69-29L-80-41L-84-25C-96-22-104-18-110-12L-127-20L-120-5C-128 2-130 12-126 20L-112 37C-100 34-92 26-84 24C-70 31-58 31-46 32L-26 36Z',
  belly: 'M-112 30C-100 28-92 22-84 19C-70 26-54 26-40 27L-26 36L-46 32C-58 31-70 31-84 24C-92 26-100 34-112 37Z',
  hind: 'M-114 2C-134 12-140 28-154 38L-176 44L-160 50L-180 60L-150 58C-130 54-110 44-94 26Z',
  tail: 'M-122-4C-142-12-150-30-170-32C-162-26-162-20-166-14C-174-20-186-18-194-10C-182-10-176-4-172 2C-160 4-140 8-124 12Z',
  far: 'M-34 16C-20 32 0 38 22 38L42 38C52 36 60 41 61 47C61 54 53 57 45 56L20 54C-6 54-28 46-46 30Z',
  near: 'M-60 4C-50 26-36 42-16 48L8 51C17 48 27 51 30 57C32 65 24 70 15 69L-8 67C-32 64-54 54-70 28Z',
  ruff: ruffOf(31, 40), ruff2: ruffOf(28, 24),
  earF: 'M2-32L5-47Q15-42 13-29Z', earN: 'M-22-27L-25-46Q-10-45-6-32Z', earI: 'M-18-30L-20-40Q-12-39-10-32Z',
  mouth: 'M2 13Q10 5 22 5L43 4L38 31L10 28Z', throat: 'M5 14Q12 8 22 8L32 8L30 27L12 25Z', tongue: 'M10 24Q20 14 30 20Q36 23 35 28L14 29Z',
  jaw: 'M0 12Q5 22 14 25Q26 29 33 26Q41 25 41 32Q39 41 29 43C16 46-4 42-16 32C-22 24-16 10 0 12Z', chin: 'M12 29Q26 33 33 30Q39 29 38 34Q35 40 28 40Q16 41 6 34Z',
  top: 'M-24 12C-32-4-28-22-18-29C-8-36 6-36 13-29C19-26 22-21 25-17L37-15Q48-14 49-6Q50 3 43 6Q32 8 22 6Q10 6 2 14Q-12 22-24 12Z',
  muz: 'M23-3Q34-7 47-7Q50 3 43 6Q32 8 22 6Q15 6 8 9Q12 0 23-3Z', cheek: 'M-16-2Q-4 0 4 8Q-4 16-16 14Q-24 6-16-2Z', nose: 'M39-14Q49-15 50-7Q46-5 43-8Z',
  fang: 'M35 6L42 5Q42 15 38 21Q34 14 35 6Z', fang2: 'M25 7L29 7L27 13Z', fang3: 'M31 27L36 26Q36 20 35 14Q30 19 31 27Z', fang4: 'M21 27L25 28L24 21Z',
  eyeN: 'M0-15Q9-16 17-7Q7-5 0-15Z', eyeF: 'M25-15Q30-17 35-12Q30-9 25-15Z', brow: 'M-4-20Q9-22 20-9L17-7Q9-15-4-20Z', browF: 'M24-18Q31-21 37-13L35-12Q31-17 24-18Z',
  // 虎纹：额上王字，两颊弯纹，身上斜纹
  s1: 'M-2-33Q3-29 6-23Q0-26-5-29ZM4-34Q9-29 11-22Q6-26 1-31ZM10-30Q15-26 16-20Q11-23 8-26Z', s2: 'M-26-14Q-15-18-7-12Q-16-13-24-8ZM-28-2Q-16-8-8-3Q-17-4-27 5ZM-26 14Q-16 6-8 8Q-15 11-20 20ZM-14 34Q-10 24-2 22Q-6 28-5 38Z',
  s3: 'M-44-32Q-40-14-50 2Q-52-14-56-33ZM-66-30Q-62-10-72 8Q-76-10-78-27ZM-88-24Q-84-6-94 12Q-100-6-102-18ZM-110-12Q-106 4-112 20Q-120 8-119-5Z',
  s4: 'M-44 30Q-36 36-34 47L-42 42ZM-26 41Q-18 50-18 62L-28 60ZM-4 50Q2 58 0 67L-8 67Z', s5: 'M2 38Q6 46 2 54L-6 53ZM22 38Q27 46 24 54L16 54Z'
}).map(([k, d]) => [k, d])), TP = {}, tp = k => TP[k] || (TP[k] = new Path2D(TGR[k]));
// 猛虎：朝右，鼻尖约在 x=50，尾巴在 x=-190。k 是时间，火苗会跟着抖
function fireTiger(c, k = 0) {
  const G = (x0, y0, x1, y1, ...q) => { const g = c.createLinearGradient(x0, y0, x1, y1); q.forEach((v, i) => g.addColorStop(i / (q.length - 1), v)); return g; }, gB = G(0, -46, 0, 40, '#c8380f', '#f27a1c', '#ffb640', '#ffdf8a'), gT = G(-190, 0, -96, 0, '#a82a0c', '#e0571a', '#f58a22'), gH = G(-34, -20, 44, 16, '#d9480f', '#f58a22', '#ffc24d', '#ffeaa8'), gA = G(-60, 10, 30, 62, '#e0571a', '#f9962a', '#ffd06a');
  const F = (n, col) => { c.fillStyle = col; c.fill(tp(n)); }, S = (n, w, col = BLZ.st) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(tp(n)); }, sway = (x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); fn(); c.restore(); }; c.lineJoin = 'round';
  const claw = (x, y) => { for (let i = 0; i < 4; i++) { const Y = y + i * 4.6, X = x - Math.abs(i - 1.2) * 1.6; c.beginPath(); c.moveTo(X - 5, Y - 2); c.quadraticCurveTo(X + 7, Y - 3, X + 12, Y + 5); c.quadraticCurveTo(X + 4, Y + 1.6, X - 5, Y + 2.4); c.closePath(); c.strokeStyle = BLZ.st; c.lineWidth = 2; c.stroke(); c.fillStyle = BLZ.hot; c.fill(); } };
  sway(-122, 4, Math.sin(k) * .14, () => { S('tail', 4.5); F('tail', gT); }); sway(-104, 20, Math.sin(k * .8 + 1) * .08, () => { S('hind', 4.5); F('hind', gT); });
  S('far', 5); F('far', BLZ.red); F('s5', BLZ.st); claw(57, 41);
  S('body', 5); F('body', gB); F('s3', BLZ.st); S('near', 5); F('near', gA); F('s4', BLZ.st); claw(27, 53);
  sway(-10, 0, Math.sin(k * 1.3) * .03, () => { S('ruff', 4.5); F('ruff', '#c8380f'); }); sway(-10, 0, -Math.sin(k * 1.3) * .05, () => F('ruff2', '#f27a1c'));
  S('earF', 4.5); F('earF', BLZ.red); S('mouth', 4.5); S('jaw', 4.5); S('top', 4.5); S('earN', 4.5);
  F('mouth', '#4a0f08'); F('throat', '#1c0503'); F('tongue', '#e0562a'); F('fang4', BLZ.hot); F('fang3', BLZ.hot); F('jaw', gH); F('chin', BLZ.hot); F('fang2', BLZ.hot); F('fang', BLZ.hot);
  F('earN', BLZ.lit); F('earI', BLZ.st); F('top', gH); F('muz', '#fff4d2'); F('nose', BLZ.st); F('s1', BLZ.st); F('s2', BLZ.st);
  for (const e of ['eyeN', 'eyeF']) { S(e, 3); F(e, '#fffbe0'); } F('brow', BLZ.st); F('browF', BLZ.st); c.fillStyle = BLZ.red; blob2(c, 9.4, -10.6, 2); blob2(c, 30.6, -13, 1.5);
  c.fillStyle = BLZ.st; for (const [x, y] of [[32, -1], [36, 1], [31, 3]]) blob2(c, x, y, .8);
}
// 一条火舌：根部宽、尾巴尖，往后甩
function lick(c, x, y, L, w, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(-L * .3, -w * 1.5, -L * .5, w * .5, -L, -w * .9); c.bezierCurveTo(-L * .62, w * 1.1, -L * .3, w * .6, 0, w); c.closePath(); c.fill(); c.restore(); }
// 带火的整只虎：身后墨云、往后拖的火舌，再压上虎身
const LICK = [[-46, -32, 78, 9], [-84, -26, 84, 9], [-120, -10, 92, 10], [-112, 30, 96, 10], [-70, 30, 90, 8], [-30, 50, 82, 8], [-62, -8, 120, 10], [-24, -46, 58, 7], [4, 64, 62, 6]];
function tigerSpirit(c, k, seed = 3, burn = 0) { // burn 0 完整，1 散成火舌
  const w = Math.sin(k * .6); LICK.forEach(([x, y, L, h], i) => { const l = L * (.9 + .22 * Math.sin(k + i * 1.7) + burn * .7), a = .1 * Math.sin(k * .7 + i) + y * .0016 + burn * .22; if (i % 2 === 0) lick(c, x - 10, y - 2, l * 1.12, h * 1.25, a, 'rgba(20,12,10,.72)'); lick(c, x, y, l, h, a, i % 3 ? '#c8380f' : '#e0571a'); lick(c, x + 4, y, l * .66, h * .52, a, i % 2 ? '#ffb03b' : '#ffd97c'); });
  fireTiger(c, k); for (let i = 0; i < 9; i++) { const q = (hash(i, seed) + k * .045) % 1, x = 30 - 210 * q, y = (hash(i, seed + 3) - .5) * 130 - 20 * q; c.fillStyle = i % 3 ? '#ffb03b' : '#c8380f'; c.save(); c.translate(x, y); c.rotate(i + q * 4); c.scale(1.9, .75); blob2(c, 0, 0, 2.3 * (1 - q)); c.restore(); }
}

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
  // 虎啸：掌前先聚一团墨火，猛虎从里面扑出来，虎头扑到招式真正的最远处
  tiger(c, p, u) {
    const e = out3(u * 1.7), s = .44 + .48 * e, x = 60 + 90 * e, y = -2 - 13 * Math.sin(Math.min(1, u * 1.6) * Math.PI) + 2 * e, out = clamp((u - .58) / .42, 0, 1);
    c.save(); c.globalAlpha = Math.min(1, u * 12) * (1 - u) * .5; inkPuff(c, 26 + 30 * e, 22, 26 + 24 * e, 1, 2); inkPuff(c, 70 + 60 * e, 42, 22 + 20 * e, .8, 5); c.restore();
    c.globalAlpha = Math.min(1, u * 14) * (1 - out * out * .55 - out * .45); c.translate(x + out * 10, y - out * 8); c.rotate(-.1 + .16 * e); c.scale(s * (1 + out * .05), s); tigerSpirit(c, p.t * 24, p.seed, out); c.restore(); c.save(); c.translate(p.x, -p.y); c.scale(p.dir, 1);
    const B = p.B; if (B && B.hp > 0 && B.j) { c.save(); c.scale(p.dir, 1); c.translate(B.x - p.x, p.y - B.y); c.scale(B.dir * B.s * (1 - (B.sq || 0) * .6), B.s * (1 + (B.sq || 0))); drawBody(c, B.j, B.cur, B.look, { sway: B.sway, lit: blazeLit(B) }); c.restore(); } // 人始终在虎前面，不被挡住
    if (u < .2) { c.globalAlpha = 1 - u / .2; c.translate(34, 0); flare(c, 30, 3, .6 + u * 3); }
  },
  comet(c, p, u) {
    const f = p.f, F = f.j.fF, x = f.x, y = f.y - F.y * f.s, l = p.l || (p.l = [x - 4 * f.dir, y + 3]), dx = (x - l[0]) * f.dir, dy = l[1] - y; if (Math.hypot(dx, dy) > 1) { const a = Math.atan2(dy, dx); p.a = p.a === undefined ? a : p.a + (a - p.a) * .35; p.l = [x, y]; }
    const on = Math.min(1, p.t * 9), al = Math.min(1, (p.life - p.t) * 12), k = p.t * 30; c.globalAlpha = al; c.translate(F.x * f.s, F.y * f.s); c.rotate(p.a || .5);
    if (p.cap) { for (let i = 0; i < 4; i++) { const t = -.75 + i * .5; brush(c, arcPts(-6, 0, 33, 33, t - .1, t + .2, 6), 9 * on, INK, i, { dry: 0, peak: 1 }); const q = linePts(Math.cos(t) * 16, Math.sin(t) * 18, Math.cos(t * .6) * 44, Math.sin(t) * 26, -4, 8); brush(c, q, 7 * on, BLZ.st, i, { dry: 0, peak: 1.6 }); brush(c, q, 4.4 * on, '#fff1c4', i, { dry: 0, peak: 1.6 }); } return; } // 扑击时脚前张开的虎爪
    c.save(); c.translate(-30, 26); c.scale(.72 * (.5 + .5 * on), .72 * on); tigerSpirit(c, k, 4, .25); c.restore(); c.globalAlpha = al; c.translate(-40, 0); c.scale(-1, 1); cinders(c, 9, 170, (p.t * 2.6) % 1, 5, 0);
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
  // 百裂拳最后一拳：更大的火虎从身后越过头顶扑出去，随冲击波很快散掉
  bigtiger(c, p, u) {
    const e = out3(u * 2), s = 1 + .62 * e, out = clamp((u - .5) / .5, 0, 1), x = 26 + 104 * e; c.save(); c.globalAlpha = Math.min(1, u * 14) * (1 - u) * .55; inkPuff(c, -30, 30, 44 + 24 * e, 1, 1); inkPuff(c, 60 + 50 * e, 62, 40 + 22 * e, .9, 4); inkPuff(c, 10, -50, 34 + 24 * e, .7, 7); c.restore();
    c.globalAlpha = Math.min(1, u * 16) * (1 - out) * .97; c.translate(x + out * 14, -32 - 16 * e); c.rotate(-.2 + .24 * e); c.scale(s, s); tigerSpirit(c, p.t * 26, 6, out);
  }
};
// 大火虎只是多画一层，随机数一个都不用，所以和原皮肤的战斗完全同步
const blazeTiger = f => P({ k: 'fx', fn: 'bigtiger', x: f.x, y: f.y + 52, dir: f.dir, col: f.look.col, life: .62, seed: 6, tm: f.look.fxs, back: 1 });
