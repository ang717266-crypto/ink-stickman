// 夜刃两款皮肤穿在身上的衣服：面具、兜帽、围巾、轻甲、腰带、护腕绑腿。
// 残影、分身和描边用的剪影在 shade.js 里，和特效共用，这里一概不碰
const WEAR = {
  shade: { a: '#35205a', b: '#1a102b', c: '#513582', line: '#7f60b5', sil: '#cfc2e8', sh: '#8f7bb8', dk: '#150c22', cuf: '#291943', cuL: '#7450aa', s1: '#6d42a8', s2: '#4a2a7c' },
  oni: { a: '#2f282b', b: '#1b1618', c: '#473c40', line: '#6b5b5f', sil: '#f6eddc', sh: '#cbb999', dk: '#0c090a', cuf: '#ab2130', cuL: '#5a0e18', s1: '#c02738', s2: '#851522' }
};
const wFill = (c, col, q) => { c.fillStyle = col; c.beginPath(); for (const v of q) c.lineTo(...v); c.closePath(); c.fill(); }, wLine = (c, w, col, ...q) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); q.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); };
// 腰间布片：中线一明一暗像有折痕，边线很细
function wearTails(c, j, p, at, back, oni) {
  const K = WEAR[oni ? 'oni' : 'shade'], S = robeShape(j, p, at), R = p.rot, dir = u => { const v = S.dir(u) + R; return (v > .6 ? .6 + (v - .6) * .45 : v < -.8 ? -.8 + (v + .8) * .5 : v) - R; }, I = (u, L) => { const q = dir(u), A = [j.hip.x + Math.sin(q) * L, Math.min(-.6, j.hip.y + Math.cos(q) * L)], B = S.W(clamp(u, 0, 1), .05), m = clamp((L - 2) / 8, 0, 1); return [lerp(B[0], A[0], m), lerp(B[1], A[1], m)]; };
  const leaf = (u, w, L, A, B, e, mark) => {
    const t = I(u + (u - .5) * .12, L), a = I(u - w * .7, 1), b = I(u + w * .7, 1), m = I(u + w, L * .62), n = I(u - w, L * .62), o = I(u, 1), k = I(u, L * .6); c.lineJoin = 'round';
    wFill(c, B, [a, n, t, m, b]); wFill(c, A, [a, n, t, k, o]); if (e) wLine(c, .75, e, a, n, t, m, b);
    if (mark) { const q = (d, l) => I(u + d * w, L * l); wLine(c, .85, mark, q(-.42, .56), q(0, .74), q(.42, .56)); }
  };
  if (oni) {
    if (back) { leaf(.3, .24, 12, K.b, K.dk); leaf(.76, .2, 12, K.b, K.dk); return; }
    leaf(.5, .2, 11.5, K.b, K.dk); leaf(.06, .26, 13.5, K.a, K.b, K.line); leaf(.94, .24, 13, K.a, K.b, K.line); // 短摆只到大腿中段
    leaf(.44, .075, 16, K.s1, K.s2); leaf(.62, .065, 12.5, K.s1, K.s2); return; // 腰带垂下的两头
  }
  if (back) { leaf(.28, .2, 17, K.b, K.dk); leaf(.74, .18, 16, K.b, K.dk); return; }
  leaf(.26, .15, 16.5, K.b, K.dk); leaf(.76, .14, 15.5, K.b, K.dk); leaf(-.02, .2, 22, K.a, K.b, K.line, K.sil); leaf(1.04, .17, 19, K.a, K.b, K.line, K.sil); leaf(.5, .14, 13.5, K.c, K.a);
}
const wearBack = (c, j, p, at, k) => wearTails(c, j, p, at, 1, k === 'oni');
function wearDress(c, j, p, at, B, arm, ink, look) {
  const oni = look.shade === 'oni', K = WEAR[look.shade], back = p.th !== undefined && Math.sin(p.th) < -.3, sg = p.th === undefined || Math.cos(p.th) >= 0 ? 1 : -1, ch = B.ch * .9, wa = B.wa * .98, L = (w, col, ...q) => wLine(c, w, col, ...q); c.lineCap = 'butt'; c.lineJoin = 'round';
  // 贴身上衣：暗面打底，再叠亮面的衣襟
  wFill(c, K.b, [at(1, -ch * .8), at(.84, -ch), at(.58, -ch * .9), at(.3, -wa), at(.3, wa), at(.58, ch * .9), at(.84, ch), at(1, ch * .8)]);
  if (oni) {
    wFill(c, K.a, [at(.97, .2 * sg), at(.84, ch * sg), at(.58, ch * .88 * sg), at(.3, wa * sg), at(.34, .2 * sg)]); L(.7, K.c, at(.56, -ch * .6), at(.44, -wa * .2)); L(.7, K.c, at(.5, ch * .7), at(.4, wa * .2)); // 布褶
    for (const m of [-1, 1]) { const u = at(1, -ch * .78 * m), v = at(.27, wa * 1.02 * m); L(2.3, '#120c0e', u, v); L(1.35, K.s1, u, v); } // 交叉束带，深边衬亮面
  } else {
    const s = back ? -sg : sg; wFill(c, K.a, [at(1, ch * .8 * s), at(.84, ch * s), at(.56, ch * .55 * s), at(.3, -wa * .75 * s), at(.3, -wa * s), at(.5, -ch * .8 * s), at(.74, -.2 * s), at(.98, -1.2 * s)]); L(.75, K.line, at(.84, ch * .96 * s), at(.56, ch * .5 * s), at(.3, -wa * .8 * s)); // 斜襟
    if (!back) { const q = [at(1, -1.9 * sg), at(.7, 1.1 * sg), at(.96, B.ch * .84 * sg)]; L(1.9, K.dk, ...q); L(1, K.sil, ...q); }
  }
  wearTails(c, j, p, at, 0, oni);
  const w = B.wa + 1.6;
  if (oni) { wFill(c, K.cuL, [at(.04, -w), at(.3, -w * .95), at(.3, w * .95), at(.04, w)]); L(1.75, K.s1, at(.225, -w), at(.235, w)); L(1.75, K.s1, at(.1, -w), at(.09, w)); if (!back) { const b = at(.16, 1.7 * sg); wFill(c, K.cuL, [[b[0] - 2.1, b[1] - 1.7], [b[0] + 2, b[1] - 2], [b[0] + 2.2, b[1] + 1.6], [b[0] - 1.9, b[1] + 1.9]]); wFill(c, '#d83a4b', [[b[0] - 1.4, b[1] - 1.1], [b[0] + 1.3, b[1] - 1.3], [b[0] + 1.5, b[1] + 1], [b[0] - 1.2, b[1] + 1.2]]); } }
  else { wFill(c, K.c, [at(.03, -w), at(.3, -w * .94), at(.3, w * .94), at(.03, w)]); wFill(c, K.b, [at(.03, -w), at(.1, -w), at(.1, w), at(.03, w)]); L(.8, K.line, at(.3, -w * .94), at(.3, w * .94)); L(.6, K.b, at(.2, -w), at(.19, w)); if (!back) { const m = 1.7 * sg, v = [at(.3, m - 2), at(.02, m), at(.3, m + 2), at(.3, m + .9), at(.16, m), at(.3, m - .9)]; L(1.2, K.dk, ...v, v[0]); wFill(c, K.sil, v); } }
  if (!p.wb) { arm(); c.fillStyle = ink; c.fill(); }
  // 护腕、绑腿：实心的一段，里面交叉缠带
  const cuff = (e, h, u0, u1, r0, r1, n) => {
    const nx = -(h.y - e.y), ny = h.x - e.x, d = Math.hypot(nx, ny) || 1, q = (u, s) => { const r = lerp(r0, r1, (u - u0) / (u1 - u0)) * s; return [lerp(e.x, h.x, u) + nx / d * r, lerp(e.y, h.y, u) + ny / d * r]; }; wFill(c, K.cuf, [q(u0, -1), q(u1, -1), q(u1, 1), q(u0, 1)]);
    if (oni) { for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), b = lerp(u0, u1, (i + 1) / n); L(.7, K.cuL, q(a, i % 2 ? 1 : -1), q(b, i % 2 ? -1 : 1)); } L(.9, '#d83a4b', q(u0, -1.12), q(u0, 1.12)); L(.9, '#d83a4b', q(u1, -1.15), q(u1, 1.15)); }
    else { L(.65, K.cuL, q(u0, -1), q(u1, 1)); L(.65, K.cuL, q(u0, 1), q(u1, -1)); L(1, '#8d6cc0', q(u0, -1.15), q(u0, 1.15)); L(1, '#8d6cc0', q(u1, -1.2), q(u1, 1.2)); }
  };
  for (const [e, h] of [[j.eB, j.hB], [j.eF, j.hF]]) cuff(e, h, .2, .82, B.el * 1.08, B.wr * 1.35, 4); for (const [k, f] of [[j.kB, j.fB], [j.kF, j.fF]]) cuff(k, f, .42, .9, B.kn * .98, B.an * 1.4, 4); cuff(j.sB, j.eB, .62, .8, B.up * .98, B.el * 1.15, 1);
}
// 单侧肩甲：罗刹三层叠片，鬼面只有一片薄皮
function wearPad(c, s, e, lean, k) {
  const oni = k === 'oni', K = WEAR[k], a = Math.atan2(e.y - s.y, e.x - s.x) - Math.PI / 2; c.save(); c.translate(s.x - Math.sin(a) * 2.6, s.y + Math.cos(a) * 2.6); c.rotate(a * .5 + lean * .4); c.lineJoin = 'round';
  for (const [y, w, A, B] of oni ? [[1.6, 3.9, K.b, K.dk], [-.8, 4.6, K.c, K.a]] : [[4.2, 4.7, K.b, K.dk], [1.5, 5.7, K.a, K.b], [-1.5, 6.5, K.c, K.a]]) {
    const q = [[-w * 1.28, y - 3.5], [-w * .2, y - 4.7], [w * .85, y - 1.7], [w * 1.02, y + 3.1], [w * .1, y + 1.5], [-w * .8, y + 2.6]]; wFill(c, B, q); wFill(c, A, [q[0], q[1], q[2], [w * .2, y - .7], [-w * .95, y - .5]]); wLine(c, oni ? .65 : .75, oni ? K.line : K.sil, q[5], q[4], q[3], q[2], q[1], q[0], q[5]);
  }
  if (oni) { c.fillStyle = K.s1; blob2(c, .4, -1.6, 1.05); } else wLine(c, .65, K.line, [-3.6, -2.4], [-.6, -1.2], [1.6, -3.4], [3.6, -.6]); c.restore();
}
// 脖子上的围巾：上下两道卷边。鬼面那条更厚，胸前垂一截撕破的布头
function wearScarf(c, at, p, k) {
  const oni = k === 'oni', K = WEAR[k], [x, y] = at(oni ? .99 : 1.04, oni ? .5 : .9); c.save(); c.translate(x, y); c.rotate(p.rot + p.to * (oni ? .75 : 1) + (oni ? .12 : .32)); if (p.th !== undefined && Math.cos(p.th) < 0) c.scale(-1, 1); if (oni) c.scale(1.08, .92);
  const roll = (dy, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-6.6, -1.7 + dy); c.quadraticCurveTo(0, -3.7 + dy, 6.4, -2.5 + dy); c.quadraticCurveTo(7.9, .2 + dy, 5.4, h + dy); c.quadraticCurveTo(-.8, h + 1.5 + dy, -6.2, h - .8 + dy); c.quadraticCurveTo(-7.8, .2 + dy, -6.6, -1.7 + dy); c.fill(); };
  if (oni) { wFill(c, K.cuL, [[1, 2.4], [5.4, 1.6], [6.9, 8.4], [5.5, 7.4], [4.9, 10.4], [3.7, 8], [2.4, 9]]); wFill(c, K.s1, [[1.7, 2.4], [4.9, 1.8], [6, 7], [4.9, 6.4], [4.5, 8.8], [3.4, 6.8], [2.6, 7.4]]); }
  roll(1.5, 2.9, K.s2); roll(0, 2.2, K.s1); c.lineCap = 'round'; c.strokeStyle = oni ? '#e05562' : K.line; c.lineWidth = .7; c.beginPath(); c.moveTo(-5.6, -.9); c.quadraticCurveTo(0, -2.3, 5.6, -1.3); c.stroke(); c.strokeStyle = oni ? K.cuL : K.b; c.lineWidth = .7; c.beginPath(); c.moveTo(-5.8, 1); c.quadraticCurveTo(0, 2.6, 5.7, .6); c.moveTo(-4.8, 3); c.quadraticCurveTo(0, 4.4, 4.6, 2.8); c.stroke(); c.restore();
}
// 兜帽：帽顶受光、帽檐压暗，后面收一个小尖
function wearHood(c, th = 0) {
  const K = WEAR.oni, m = Math.cos(th) < 0 ? -1 : 1, X = Math.abs(Math.cos(th)), Z = Math.sin(th), z = Math.abs(Z), F = (a, b) => Math.hypot(a * X, b * z); c.save(); c.scale(m, 1); c.lineJoin = c.lineCap = 'round';
  const P = () => { c.beginPath(); c.moveTo(F(7, 7.5), -8.4); c.bezierCurveTo(F(3, 4), -14.2, -F(5.6, 4), -14.6, -F(11, 8.4), -9.6); c.bezierCurveTo(-F(15.8, 12.4), -4.6, -F(13.8, 11.8), 5, -F(10.2, 8.6), 11); c.lineTo(F(3.4, 8.4), 10.6); c.bezierCurveTo(F(6, 11.8), 5, F(7.6, 12.4), -4, F(7, 7.5), -8.4); c.closePath(); };
  P(); c.strokeStyle = PAPER; c.lineWidth = 1.3; c.stroke(); c.fillStyle = K.a; c.fill(); c.save(); P(); c.clip();
  c.fillStyle = K.c; c.beginPath(); c.moveTo(F(8, 8), -9); c.bezierCurveTo(F(2, 3), -16, -F(8, 7), -16, -F(14, 11), -8); c.quadraticCurveTo(-F(7, 6), -12, F(8, 8), -9); c.fill(); // 帽顶
  c.fillStyle = K.b; c.beginPath(); c.moveTo(-F(16, 13), -3); c.quadraticCurveTo(-F(9, 7), 4, -F(7, 3), 12); c.lineTo(-F(16, 13), 12); c.fill(); c.strokeStyle = K.b; c.lineWidth = .9; c.beginPath(); c.moveTo(-4 * X, -12); c.quadraticCurveTo(-9.6 * X, -5, -7.6 * X, 6); c.moveTo(-9 * X, -9.6); c.quadraticCurveTo(-11.8 * X, -4, -10.4 * X, 3); c.stroke(); c.restore();
  c.restore();
}
// 帽口：里面全黑，檐边一圈亮面
function hoodGap(c, th = 0) {
  const K = WEAR.oni, m = Math.cos(th) < 0 ? -1 : 1, X = Math.abs(Math.cos(th)), Z = Math.sin(th); c.save(); c.scale(m, 1);
  if (Z > -.35) { const rx = 5.4 + 2.4 * Math.max(0, Z); c.fillStyle = K.c; c.beginPath(); c.ellipse(3.5 * X, -.9, rx + 1, 8.3, -.16 * X, 0, TAU); c.fill(); c.fillStyle = '#050404'; c.beginPath(); c.ellipse(3.8 * X, -.6, rx, 7.5, -.16 * X, 0, TAU); c.fill(); } c.restore();
}
// 鬼面的兜帽和围巾：先帽子，再围巾压住帽子下沿，脸最后画
function wearCowl(c, j, p, at, look) { const q = boneOf(look).head * (look.hs || 1) / 8.6; c.save(); c.translate(j.head.x, j.head.y); c.rotate(p.rot + p.to * .3 + p.hd * .6); c.scale(q, q); wearHood(c, p.th); c.restore(); wearScarf(c, at, p, 'oni'); }
// 半面具：y0 上沿，y1 下沿，绕着头算，转身时跟着脸走
function wearFace(c, th = 0, k) {
  const oni = k === 'oni', K = WEAR[k]; if (oni) hoodGap(c, th); if (Math.sin(th) < -.7) return;
  const X = (a, y) => Math.cos(a) * Math.sqrt(Math.max(0, (oni ? 82 : 76) - y * y)), E = (oni ? 1.62 : 1.72) + .42 * Math.abs(Math.cos(th)), band = (y0, y1, col) => { const T = [], U = []; for (let i = 0; i <= 24; i++) { const e = lerp(-E, E, i / 24), a = th + e; if (Math.sin(a) < -.02) continue; const f = Math.cos(e / E * Math.PI / 2), t = y0(f), b = Math.max(t, y1(f)); T.push([X(a, t), t]); U.push([X(a, b), b]); } if (T.length > 2) wFill(c, col, [...T, ...U.reverse()]); };
  // 上沿从颧骨到鼻梁几乎是直的，下沿收成尖下巴
  const top = oni ? f => 2.5 + .5 * f : f => 2.9 + .5 * f, bot = oni ? f => 3.1 + 5.9 * Math.pow(f, .6) : f => 3.5 + 5 * Math.pow(f, .6); c.lineCap = c.lineJoin = 'round';
  band(f => top(f) - .8, f => bot(f) + .5, oni ? '#1c1210' : K.dk); band(top, bot, K.sil); band(f => lerp(top(f), bot(f), .66), bot, K.sh); // 深边，亮面，下颌暗面
  const q = (e, y) => [X(th + e, y), y], on = e => Math.sin(th + e) > .08;
  for (const s of [-1, 1]) if (on(.8 * s)) {
    if (oni) { c.strokeStyle = K.s1; c.lineWidth = 1.15; c.beginPath(); c.moveTo(...q(1.12 * s, 3.7)); c.quadraticCurveTo(...q(.95 * s, 5.2), ...q(.72 * s, 4.6)); c.stroke(); wLine(c, .9, '#1a0f0d', q(.8 * s, 6.5), q(.42 * s, 6.1)); } // 颊纹、口线
    else wLine(c, .8, '#6a5296', q(.95 * s, 5.2), q(.5 * s, 6.4));
  }
}
