// 青羽两款朱雀系皮肤穿在身上的东西。黑色头部、骨架和比例沿用原版，衣服都是哑光的
// 朱雀翎羽：红金战袍，硬朗、直线、分叉；丹凰天弓：白金长衫，柔和、修长、带一条朱红飘带
const PW = {
  zhu: { a: '#a3211f', b: '#b92e27', dk: '#5c1115', in: '#3b0c10', bk: '#241315', e: '#dca544', em: '#edc069', g2: '#a86a22', g3: '#f7dc98', ln: '#240709' },
  dan: { a: '#f8f4ea', b: '#fffdf7', dk: '#d9d6cd', in: '#c9c8c4', bk: '#e9e3d5', e: '#cda050', em: '#dcb96e', g2: '#a87c34', g3: '#f4e2b4', ln: '#4a3a2c', rd: '#c8372d' }
};
// 一片衣摆：K 画描边，底边 B 是一串 [u, 长度]，按曲线走；inset 是里面那道金边离底边多远
function coatPane(c, I, K, solid, ua, ub, B, col, o = {}) {
  const low = o.cut ? B.map(([u, l]) => I(u, l)) : crv(B.map(([u, l]) => I(u, l)), 5), a = B[0], b = B[B.length - 1], S0 = [.25, .5, .75].map(t => I(lerp(ua, a[0], t), a[1] * t)), S1 = [.75, .5, .25].map(t => I(lerp(ub, b[0], t), b[1] * t)), q = [I(ua, 1), ...S0, ...low, ...S1, I(ub, 1)];
  if (!solid) { c.lineJoin = 'round'; wLine(c, 1.5, K.ln, ...q, q[0]); } wFill(c, solid || col, q); if (solid) return;
  if (o.sh) { const m = (t, l) => I(lerp(a[0], b[0], t), lerp(a[1], b[1], t) * l); for (const t of o.sh) wFill(c, 'rgba(30,10,10,.13)', [m(t, .12), m(t - .07, .97), m(t + .07, .97)]); }
  if (o.fold) for (const t of o.fold) { const m = (v, l) => I(lerp(a[0], b[0], v), lerp(a[1], b[1], v) * l); streak(c, crv([m(t, .16), m(t - .02, .55), m(t, .93)], 5), v => .3 + 2 * v, K.dk, .75); }
  if (o.e) wLine(c, o.e, K.e, ...S0.slice(1), ...low, ...S1.slice(0, 2)); if (o.in) { const B2 = B.map(([u, l], i) => I(u + (i === 0 ? .035 : i === B.length - 1 ? -.035 : 0), l - o.in)); wLine(c, .6, K.em, ...(o.cut ? B2 : crv(B2, 5))); }
}
// 刺绣：云纹和一只侧飞的凤，都落在衣摆的坐标里，会跟着布走
function sewCloud(c, I, K, u, l, r, w = .8) { const q = I(u, l); c.strokeStyle = K.em; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(q[0], q[1], r, .4, 4.6); c.arc(q[0], q[1], r * .5, 4.6, 8); c.moveTo(q[0] - r * .3, q[1] + r); c.quadraticCurveTo(q[0] + r * 1.3, q[1] + r * 1.1, q[0] + r * 2.2, q[1] + r * .2); c.stroke(); c.lineCap = 'butt'; }
function sewPhoenix(c, I, K, u, l, s) {
  const P = (x, y) => I(u + x * .028 * s, l + y * s), cu = (...q) => crv(q.map(v => P(...v)), 4); c.lineCap = 'round';
  streak(c, cu([5.4, -5.6], [3.6, -5.8], [3, -3.4], [1.2, -1.4], [-1.4, 0]), t => .9 + 2 * Math.sin(t * 2.6) * t, K.em); wFill(c, K.em, [P(5, -6.5), P(7.4, -5), P(5, -4.8)]); // 头、弯颈、身
  for (const [x, y, w] of [[-5, -8, 1.3], [-7, -5, 1], [-7, -2.4, .8]]) streak(c, cu([1.4, -1.6], [x * .5, y * .75 - .6], [x, y]), t => w * 1.5 * Math.sin(.5 + t * 2.5) + .2, K.em); // 展开的翼，三笔
  for (const [x, y] of [[-8, 2.4], [-6, 6], [-1, 7.4]]) wLine(c, .75, K.em, ...cu([-1.2, 0], [x * .45 - .8, y * .25 + .6], [x, y], [x + 1.2, y + 1.2])); c.lineCap = 'butt';
}
function phxBack(c, j, p, at, solid, kind, B) {
  const K = PW[kind], I = dragonHem(j, p, at);
  if (kind === 'zhu') coatPane(c, I, K, solid, 0, 1, [[.02, 25], [.5, 22], [.98, 24]], K.in); else coatPane(c, I, K, solid, -.02, 1, [[-.06, 36], [.3, 35], [.7, 33.5], [1.04, 34]], K.in);
}
// 朱雀的深色长靴：膝下一截筒子，靴口镶金
function phxBoots(c, j, B, solid) { const K = PW.zhu; for (const [k, f] of [[j.kB, j.fB], [j.kF, j.fF]]) { const dx = f.x - k.x, dy = f.y - k.y, d = Math.hypot(dx, dy) || 1, q = (u, r) => [lerp(k.x, f.x, u) - dy / d * r, lerp(k.y, f.y, u) + dx / d * r], O = [q(.12, 2.9), q(.55, 2.7), q(1, 1.9), q(1, -1.9), q(.55, -2.3), q(.12, -2.9)]; wFill(c, solid || '#2c1517', O); if (solid) continue; wLine(c, 1.5, K.e, q(.14, 2.9), q(.2, 0), q(.14, -2.9)); wLine(c, .7, K.g2, q(.3, 2.4), q(.36, -2.3)); } }
function phxFront(c, j, p, at, B, solid, arm, ink, look) {
  const kind = look.phx, d = kind === 'dan', K = PW[kind], C = p.th === undefined ? 1 : Math.cos(p.th), sg = C >= 0 ? 1 : -1, back = p.th !== undefined && Math.sin(p.th) < -.3, I = dragonHem(j, p, at), ch = B.ch * 1.06, wa = B.wa, L = (w, col, ...q) => wLine(c, w, col, ...q), rot = p.rot + p.to, X = (...q) => coatPane(c, I, K, solid, ...q); c.lineCap = 'butt'; c.lineJoin = 'round';
  if (!d) { // 战袍前后两大片，侧面开衩露出长靴；正中一条玄色蔽膝
    phxBoots(c, j, B, solid); X(.56, 1.06, [[.6, 25.5], [.86, 29], [1.14, 28]], K.a, { cut: 1, e: 1.5, in: 3, sh: [.35] }); X(-.06, .5, [[-.2, 30], [.1, 32.5], [.42, 27.5]], K.a, { cut: 1, e: 1.5, in: 3, sh: [.3, .66] });
    if (!solid) { sewPhoenix(c, I, K, .13, 18.6, 1); sewCloud(c, I, K, -.1, 25, 1.4); sewCloud(c, I, K, .78, 20, 1.5); sewCloud(c, I, K, .98, 21.6, 1.5); sewCloud(c, I, K, .9, 13, 1.3); }
    X(.38, .68, [[.4, 17], [.53, 20], [.66, 17]], K.bk, { cut: 1, e: 1.1 });
  } else { // 长衫一直盖到脚踝，底边是一条柔和的弧线，前襟压后襟
    X(-.06, .7, [[-.18, 38], [.08, 39], [.4, 37], [.68, 35]], K.a, { e: 1.1, fold: [.2, .42, .64] }); X(.5, 1.06, [[.56, 34.5], [.8, 36.5], [1.1, 36]], K.b, { e: 1.1, fold: [.36, .68] });
    if (!solid) { sewCloud(c, I, K, .02, 32, 1.8, .7); sewCloud(c, I, K, .3, 31, 1.5, .7); sewCloud(c, I, K, .84, 30, 1.7, .7); }
  }
  const tube = (e, h, u0, u1, r0, r1, col, rim, rw = 1.2) => { const nx = -(h.y - e.y), ny = h.x - e.x, g = Math.hypot(nx, ny) || 1, q = (u, r) => [lerp(e.x, h.x, u) + nx / g * r, lerp(e.y, h.y, u) + ny / g * r]; if (!solid) L(1.2, K.ln, q(u0, -r0), q(u1, -r1), q(u1, r1), q(u0, r0)); wFill(c, solid || col, [q(u0, -r0), q(u1, -r1), q(u1, r1), q(u0, r0)]); if (!solid && rim) L(rw, rim, q(u1, -r1), q(u1, r1)); return q; };
  const joint = (e, r, col) => { c.fillStyle = solid || col; blob2(c, e.x, e.y, r); };
  const sleeve = (s, e, h, far) => { const A = far ? K.dk : K.a; if (d) joint(s, 2.9, A); if (d) { tube(s, e, -.06, 1, 2.5, 2.7, A); joint(e, 2.7, A); tube(e, h, 0, .84, 2.7, 4.2, A, K.e, 1.2); } else { tube(s, e, -.06, 1, 2.5, 2.3, A); joint(e, 2.3, A); const q = tube(e, h, 0, .86, 2.3, 2, K.bk, K.e, 1.4); if (!solid) { L(1.3, K.e, q(.3, -2.3), q(.3, 2.3)); L(.7, K.em, q(.42, -1.2), q(.56, 1.1), q(.7, -1)); } } };
  // 单侧金护肩：两层整片甲板，肩尖上挑，中间刻一只简化的凤
  const guard = s => { c.save(); c.translate(s.x, s.y); c.rotate(rot * .7); c.scale(sg, 1); const T = [...crv([[4.4, -2.8], [1, -5.2], [-4, -5.4], [-8, -6.6], [-10.6, -9.8]], 4), ...crv([[-10.4, -5], [-8.2, -.4], [-3, 1.6], [3.8, .8]], 4)], U = [[3.8, 0], ...crv([[-7.6, -.4], [-7.4, 3.4], [-3, 6], [2, 5.2], [4, 2]], 4)]; if (!solid) { L(1.6, K.ln, ...U, U[0]); } wFill(c, solid || K.g2, U); if (!solid) { L(.9, K.em, ...crv([[-7.2, 3.2], [-3, 5.5], [1.8, 4.7], [3.7, 1.9]], 4)); L(1.6, K.ln, ...T, T[0]); } wFill(c, solid || K.e, T); if (!solid) { sweep(c, [3.6, -3], [-3, -5.6], [-9.6, -8.2], 1.5, K.g3, 1, .4); L(.8, K.g2, ...crv([[-9.2, -5.4], [-5, -2.4], [-1, -1.8], [1.6, -2.8], [.4, -3.8]], 4)); L(.8, K.g2, ...crv([[-7, -1.2], [-3, .2], [2.8, -.4]], 4)); c.fillStyle = '#a3211f'; blob2(c, 2.4, -1.5, 1); } c.restore(); };
  const F = p.wb ? [[j.sF, j.eF, j.hF], [j.sB, j.eB, j.hB]] : [[j.sB, j.eB, j.hB], [j.sF, j.eF, j.hF]]; sleeve(...F[0], 1); if (!d && p.wb) guard(j.sF);
  const V = [at(1.08, -2.4), at(1.02, -ch * .9), at(.84, -ch * 1.02), at(.56, -ch * .9), at(.22, -wa * 1.12), at(.05, -wa * 1.3), at(.05, wa * 1.3), at(.22, wa * 1.12), at(.56, ch * .9), at(.84, ch * 1.02), at(1.02, ch * .9), at(1.08, 2.4)]; if (!solid) L(1.4, K.ln, ...V, V[0]); wFill(c, solid || K.a, V);
  if (!solid) {
    wFill(c, 'rgba(30,10,10,.13)', [at(1, -ch * .9 * sg), at(.84, -ch * sg), at(.56, -ch * .9 * sg), at(.24, -wa * 1.1 * sg), at(.3, -.2 * sg), at(.8, -1.4 * sg)]);
    if (!back) { const M = [at(1.08, 2.5 * sg), at(.68, 1.1 * sg), at(.24, -1.7 * sg)], N = [at(1.08, -2.3 * sg), at(.9, -.5 * sg), at(.74, 1.1 * sg)], w = d ? 1.9 : 2.3; for (const q of d ? [M] : [N, M]) { L(w + 1.3, K.e, ...q); L(w, d ? K.b : K.bk, ...q); } if (d) L(.8, K.e, ...N); if (!d) L(.6, K.em, at(1.04, 2.5 * sg), at(.68, 1.1 * sg), at(.26, -1.6 * sg)); }
    const w = wa + 1.4, bw = (u0, u1, col) => wFill(c, col, [at(u0, -w), at(u1, -w + .2), at(u1, w - .2), at(u0, w)]);
    if (d) { bw(.02, .29, K.ln); bw(.04, .27, K.bk); bw(.1, .21, K.rd); L(.8, K.e, at(.05, -w), at(.05, w)); L(.8, K.e, at(.26, -w), at(.26, w)); if (!back) { const b = at(.155, 1.3 * sg); c.fillStyle = K.e; blob2(c, b[0], b[1], 1.7); c.fillStyle = '#fffdf7'; blob2(c, b[0], b[1], .9); } }
    else { bw(0, .31, K.ln); bw(.02, .29, K.bk); L(1, K.e, at(.05, -w), at(.05, w)); L(1, K.e, at(.26, -w), at(.26, w)); if (!back) { const P = (x, y) => at(.155 + y, x * sg); wFill(c, K.ln, [P(-2.6, .02), P(-3.4, .17), P(.4, .1), P(4.2, .17), P(3.4, .02), P(.4, -.17)]); wFill(c, K.e, [P(-1.9, .02), P(-2.6, .12), P(.4, .06), P(3.4, .12), P(2.7, .02), P(.4, -.12)]); c.fillStyle = K.a; const b = P(.4, .0); blob2(c, b[0], b[1], .9); } }
    L(d ? 2.6 : 3.2, K.ln, at(1.11, -2.5), at(1.11, 2.5)); L(d ? 1.5 : 2, d ? K.b : K.bk, at(1.11, -2.3), at(1.11, 2.3)); L(.7, K.e, at(1.17, -2.3), at(1.17, 2.3));
  }
  if (!p.wb && !solid) { arm(); c.fillStyle = ink; c.fill(); } sleeve(...F[1]); if (!d && !p.wb) guard(j.sF);
}
// 发饰：朱雀是高束的发髻和一支横插的小金簪；丹凰保留原来的发髻，只簪一只细巧的凤
function phxHead(c, kind) {
  const d = kind === 'dan', K = PW[kind], rim = (x, y, r, a, b) => { c.strokeStyle = 'rgba(255,241,215,.45)'; c.lineWidth = .7; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); }; c.lineCap = c.lineJoin = 'round'; c.fillStyle = INK;
  if (!d) { c.beginPath(); c.moveTo(-6.6, -5); c.bezierCurveTo(-5.6, -8, -5.6, -10, -6.8, -12.6); c.bezierCurveTo(-9.4, -17.4, -8, -22.6, -4.4, -23); c.bezierCurveTo(-.6, -23.2, .6, -17.4, -1.4, -12.4); c.bezierCurveTo(-2, -10, -1.6, -9, -.4, -7.6); c.closePath(); c.fill(); rim(-4.2, -18.4, 4.3, 2.8, 5); wLine(c, 3.2, K.ln, [-6, -11.2], [-2.4, -11.8]); wLine(c, 2, K.e, [-5.9, -11.2], [-2.5, -11.8]);
    wLine(c, 1.8, K.ln, [-9.6, -10.6], [1, -18.6]); wLine(c, .9, K.e, [-9.6, -10.6], [1, -18.6]); const W = [...crv([[-.4, -16.8], [1.8, -17.4], [3, -19.6], [5.8, -19.4]], 4), ...crv([[3.8, -21], [1.6, -21], [-.6, -24.6]], 4), ...crv([[-1.6, -21.4], [-1.2, -18.8], [-.4, -16.8]], 4)]; wLine(c, 1.3, K.ln, ...W, W[0]); wFill(c, K.e, W); wLine(c, .6, K.g2, [-.2, -18.4], [-.2, -21.6]); c.fillStyle = '#8f1a18'; blob2(c, 2.9, -20.1, .6); }
  else { blob2(c, -7.6, -10.4, 4.5); rim(-7.6, -10.4, 4.5, 2.6, 5.6); const s = (w, k, q, v) => streak(c, crv(q, 5), v || (u => w), k), T = [[[-8, -13], [-12, -16], [-15.6, -19]], [[-8, -12.6], [-13, -13.6], [-17, -14.6]]], Y = [[-9, -12.4], [-6, -13.8], [-3.4, -13], [-2.4, -16.2], [.4, -17]]; for (const t of T) s(1.7, K.ln, t); s(2.9, K.ln, Y); for (const t of T) s(.9, K.e, t); s(0, K.e, Y, u => 2 - u * .9); wFill(c, K.e, [[.2, -18], [3.4, -16.4], [.2, -16]]); wLine(c, .7, K.e, [-10, -11], [-11, -5.6]); c.fillStyle = K.ln; blob2(c, -11, -4.8, 1.5); c.fillStyle = '#fffdf7'; blob2(c, -11, -4.8, 1); }
  c.lineCap = 'butt';
}
// 长弓：握点、弓弦两端和拉弦的位置与原来的弓完全一样，只换弓臂造型
function phxBow(c, kind, g, solid) {
  const { R, Rq, bx, sx, sy, s } = g, d = kind === 'dan', K = PW[kind], N = 12;
  const limb = m => { const b = d ? [[bx, m * (Rq - 1)], [bx - .6, m * R * .66], [8.4, m * R * .52], [3, m * 4]] : [[bx, m * (Rq - 1)], [bx + 4, m * R * .66], [8, m * R * .46], [3, m * 4]], o = d ? crv([[bx + 8.4, m * (Rq + 7.6)], [bx + 4.4, m * (Rq + 7.2)], [bx + 1, m * (Rq + 3.4)], [bx, m * (Rq - 1)]], 4).slice(0, -1) : []; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; o.push([0, 1].map(k => v * v * v * b[0][k] + 3 * u * v * v * b[1][k] + 3 * u * u * v * b[2][k] + u * u * u * b[3][k])); } return o; };
  // 朱雀弓梢：一整片收拢的翼形金板，尖端向前挑
  const wing = m => [...crv([[bx + 4.6, m * (Rq - 15)], [bx + .4, m * (Rq - 6)], [bx - .8, m * (Rq + 1)], [bx + 1.6, m * (Rq + 5)], [bx + 9.4, m * (Rq + 8.4)]], 4), ...crv([[bx + 9.4, m * (Rq + 8.4)], [bx + 5.4, m * (Rq + 2.6)], [bx + 4.6, m * (Rq - 3)], [bx + 7.4, m * (Rq - 12)]], 4)];
  if (solid) { for (const m of [-1, 1]) { streak(c, limb(m), d ? u => 1.8 + 1.8 * Math.sin(u * 2.9) : u => 3 + 3 * Math.sin(u * 2.9), solid); if (!d) wFill(c, solid, wing(m)); } c.fillStyle = solid; c.fillRect(1, -5, 3, 10); return; }
  c.lineCap = c.lineJoin = 'round'; wLine(c, .8, d ? '#b99a62' : '#e9c06a', [bx, -Rq], [sx, sy], [bx, Rq]);
  for (const m of [-1, 1]) { const Q = limb(m);
    if (d) { streak(c, Q, u => 2.3 + 1.5 * Math.sin(u * 2.9), K.ln); streak(c, Q, u => 1.1 + 1.4 * Math.sin(u * 2.9), '#f4f5ec'); streak(c, Q.slice(6).map(([x, y]) => [x - .5, y]), u => .3 + .6 * Math.sin(u * 2.9), '#c9d6c6'); const n = Q.length; for (const i of [n - 10, n - 4]) { const a = Q[i], b = Q[i + 1], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / h * 1.3, y = (b[0] - a[0]) / h * 1.3; wLine(c, 1, K.e, [a[0] - x, a[1] - y], [a[0] + x, a[1] + y]); } wLine(c, 1.2, K.e, ...Q.slice(0, 4)); }
    else { const W = wing(m); streak(c, Q, u => 4.2 + 3 * Math.sin(u * 2.9), K.ln); wLine(c, 1.6, K.ln, ...W, W[0]); streak(c, Q, u => 2.8 + 2.6 * Math.sin(u * 2.9), K.b); streak(c, Q.map(([x, y]) => [x + .8, y]), u => .8 + 1.1 * Math.sin(u * 2.9), K.e); wFill(c, K.e, W); wLine(c, .8, K.g2, ...crv([[bx + 3.6, m * (Rq - 9)], [bx + 1.8, m * (Rq - 1)], [bx + 4.2, m * (Rq + 4)]], 4)); wLine(c, .7, K.g3, ...crv([[bx + .9, m * (Rq - 4)], [bx + .6, m * (Rq + 1.4)], [bx + 3, m * (Rq + 4.8)]], 4)); } }
  wLine(c, 4, K.ln, [2.4, -5.4], [2.4, 5.4]); wLine(c, 2.8, d ? '#efe6d2' : K.bk, [2.4, -5], [2.4, 5]); for (const y of [-5, 5]) wLine(c, 1.4, K.e, [.8, y], [4.2, y]);
  const z = d ? .72 : 1.12, H = q => q.map(([x, y]) => [3.2 + x * z, -6 + y * z]); wFill(c, K.ln, H([[-.8, 1], [-.6, -3.6], [3.4, -5], [6, -3.4], [10.2, -1.2], [5.4, -.2], [3.4, 2]])); wFill(c, K.e, H([[.1, .4], [.2, -3], [3.4, -4.1], [5.4, -2.6], [8.2, -1.3], [4.8, -1], [3, 1]])); { const [a, b, e] = H([[1.6, -3.6], [-.8, -6.6], [-4, -6.8]]); sweep(c, a, b, e, 1.8 * z, K.e, 1, .3); const [y] = H([[3.8, -2.6]]); c.fillStyle = '#8c1a18'; blob2(c, y[0], y[1], .65 * z + .1); } // 凤首
  if (s > .3) { const f = d ? '#fffdf7' : K.b, a = Math.atan2(-sy, 10 - sx), P = (x, y) => [sx + Math.cos(a) * x - Math.sin(a) * y, sy + Math.sin(a) * x + Math.cos(a) * y]; wLine(c, 1.5, K.ln, [sx, sy], [10, 0]); wLine(c, .9, d ? '#e8d9b4' : '#c2352c', [sx, sy], [10, 0]); for (const m of [-1, 1]) { const q = [P(1, 0), P(0, 2 * m), P(6, 2 * m), P(8.4, 0)]; wLine(c, .9, K.ln, ...q); wFill(c, f, q); } wFill(c, K.ln, [[8, -3.2], [18, 0], [8, 3.2], [10, 0]]); wFill(c, '#f0c060', [[9, -2.2], [16.6, 0], [9, 2.2], [10.4, 0]]); }
}
