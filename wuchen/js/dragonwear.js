// 无尘三款龙系皮肤穿在身上的东西：分叉剑袍、龙鳞肩饰、发饰和龙首长剑。白发、黑色身体和比例都沿用原版
const DW = {
  xuan: { a: '#2b2533', b: '#3a3345', dk: '#1a161f', in: '#55233f', in2: '#3b172c', e: '#a8a2b4', em: '#cfc9da', sc: ['#56505f', '#8d8798', '#dcd8e4'], ln: '#0c090f', belt: '#15111a', be: '#8f899c', buck: '#e8e4ef', cuff: '#bdb7c8' },
  qing: { a: '#1f4f49', b: '#2f6b61', dk: '#133632', in: '#5aa997', in2: '#2f7a6c', e: '#e0cb8c', em: '#a5dccb', sc: ['#c3ac72', '#f6efd8', '#fffdf2'], ln: '#0d2422', belt: '#7dbb9f', be: '#e0cb8c', buck: '#9fdcc0', cuff: '#e0cb8c' },
  jin: { a: '#f5efe2', b: '#fffaf0', dk: '#d8cdb8', in: '#1d1713', in2: '#120e0b', e: '#d49a25', em: '#dca32c', sc: ['#a8700f', '#e6ae35', '#ffe08a'], ln: '#1a120a', belt: '#1a1410', be: '#d49a25', buck: '#f0bd48', cuff: '#fbf6ea' }
};
// 裙摆坐标：u 从后到前，L 是离腰的长度；抬腿时布只跟一半
function dragonHem(j, p, at) { const S = robeShape(j, p, at), R = p.rot, dir = u => { const v = S.dir(u) + R; return (v > .7 ? .7 + (v - .7) * .5 : v < -.9 ? -.9 + (v + .9) * .5 : v) - R; }; return (u, L) => { const q = dir(u), A = [j.hip.x + Math.sin(q) * L, Math.min(-.6, j.hip.y + Math.cos(q) * L)], B = S.W(clamp(u, 0, 1), .05), m = clamp((L - 2) / 8, 0, 1); return [lerp(B[0], A[0], m), lerp(B[1], A[1], m)]; }; }
// 一片衣摆：两边垂到 La、Lb，中间一角尖到 (ut, Lt)
function dragonPane(c, I, K, solid, [ua, ub, La, Lb, ut, Lt], col, e = 1, ew = .85) {
  const q = [I(ua, 1), I(lerp(ua, ut, .2), La * .55), I(ua, La), I(ut, Lt), I(ub, Lb), I(ub, Lb * .5), I(ub, 1)]; if (!solid) { c.lineJoin = 'round'; wLine(c, 1.5, K.ln, ...q, q[0]); } wFill(c, solid || col, q); if (solid || !e) return;
  wFill(c, 'rgba(0,0,0,.14)', [I(lerp(ua, ub, .45), 4), I(lerp(ut, ub, .35), Lb * .96), I(ub, Lb), I(ub, 2)]); wLine(c, ew, K.e, I(lerp(ua, ut, .2), La * .55), I(ua, La), I(ut, Lt), I(ub, Lb), I(ub, Lb * .5));
}
const scaleArcs = (c, pts, w, col, r) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const [a, b, d] of pts) { c.moveTo(...a); c.quadraticCurveTo(...b, ...d); } c.stroke(); };
function dragonBack(c, j, p, at, solid, kind) {
  const K = DW[kind], I = dragonHem(j, p, at), X = (q, col, e) => dragonPane(c, I, K, solid, q, col, e, .7);
  X([-.06, .5, 21, 20, .2, 31], K.in2, 0); X([.5, 1.06, 20, 21, .84, 29], K.in2, 0); X([.2, .74, 18, 19, .42, 27], kind === 'jin' ? K.dk : K.in, 0);
}
function dragonFront(c, j, p, at, B, solid, arm, ink, look) {
  const kind = look.dragon, K = DW[kind], C = p.th === undefined ? 1 : Math.cos(p.th), sg = C >= 0 ? 1 : -1, back = p.th !== undefined && Math.sin(p.th) < -.3, I = dragonHem(j, p, at), X = (q, col, e = 1, w) => dragonPane(c, I, K, solid, q, col, e, w), ch = B.ch * 1.06, wa = B.wa, L = (w, col, ...q) => wLine(c, w, col, ...q), rot = p.rot + p.to; c.lineCap = 'butt'; c.lineJoin = 'round';
  const dragon = (m, col) => { const g = crv(m.map(([u, l]) => I(u, l)), 5); streak(c, g, u => 2.7 * (1 - u * .75), col); const h = g[0], t = g[3]; wFill(c, col, [[h[0], h[1] - 1.5], [h[0] + 3.4 * sg, h[1] - .2], [h[0] + 2.6 * sg, h[1] + 1.2], [h[0], h[1] + 1.3]]); L(.7, col, [h[0], h[1] - 1], [h[0] - 1.6 * sg, h[1] - 3.4]); L(.7, col, t, [t[0] + 1.5, t[1] + 2.6]); const v = g[Math.floor(g.length * .55)]; L(.7, col, v, [v[0] + 2.4, v[1] + 1.4]); };
  const cloud = (u, l, r) => { const q = I(u, l); c.strokeStyle = K.em; c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); c.arc(q[0], q[1], r, .4, 4.6); c.arc(q[0] + r * .1, q[1] - r * .1, r * .5, 4.6, 8); c.moveTo(q[0] - r * .3, q[1] + r); c.quadraticCurveTo(q[0] + r * 1.3, q[1] + r * 1.1, q[0] + r * 2.1, q[1] + r * .2); c.stroke(); c.lineCap = 'butt'; };
  // 裙摆：每款的层次和主次不同
  if (kind === 'xuan') {
    X([.34, .7, 20, 21, .52, 28], K.in, 0); X([-.16, .46, 23, 21, -.02, 35], K.a); X([.58, 1.14, 20, 22, 1.04, 32], K.a); if (!solid) dragon([[.3, 11.5], [.1, 14], [.3, 18.5], [.08, 21.5], [.1, 26], [-.02, 29]], K.em); X([.4, .6, 15, 12, .5, 21], K.in, 0); X([-.12, .36, 9, 12, .04, 19], K.b); X([.66, 1.12, 10, 9, 1.04, 17], K.b);
  } else if (kind === 'qing') {
    X([.36, .72, 20, 21, .5, 29], K.in, 0); X([-.16, .36, 22, 21, -.04, 34], K.a); X([.62, 1.14, 20, 22, 1.02, 32], K.a); X([.2, .58, 20, 17, .28, 29], K.sc[1]); if (!solid) { const q = []; for (let r = 0; r < 7; r++) for (let i = 0; i < 3; i++) { const u = .25 + i * .11 + (r % 2) * .05, l = 5 + r * 3; if (u < .55) q.push([I(u - .055, l), I(u, l + 3.2), I(u + .055, l)]); } scaleArcs(c, q, .7, K.sc[0]); cloud(.02, 24, 2.3); cloud(.98, 22, 2); } X([-.12, .24, 9, 11, .0, 17], K.b); X([.72, 1.12, 10, 9, 1.05, 16], K.b);
  } else {
    X([.38, .68, 21, 21, .54, 27], K.in2, 0); X([-.18, .24, 23, 22, -.08, 34], K.a); X([.06, .5, 21, 18, .16, 30], K.in); if (!solid) dragon([[.38, 9], [.2, 12], [.36, 16], [.17, 19], [.2, 23.5], [.14, 26]], K.em); X([.62, 1.14, 21, 22, 1.0, 33], K.a); if (!solid) { cloud(-.06, 23, 2.3); cloud(.94, 22, 2.2); cloud(.8, 15, 1.5); } X([.72, 1.1, 8, 8, 1.0, 14], K.b);
  }
  // 手臂上的布：一段筒子，两头带边
  const tube = (e, h, u0, u1, r0, r1, col, rim) => { const nx = -(h.y - e.y), ny = h.x - e.x, d = Math.hypot(nx, ny) || 1, q = (u, r) => [lerp(e.x, h.x, u) + nx / d * r, lerp(e.y, h.y, u) + ny / d * r]; if (!solid) L(1.3, K.ln, q(u0, -r0), q(u1, -r1), q(u1, r1), q(u0, r0), q(u0, -r0)); wFill(c, solid || col, [q(u0, -r0), q(u1, -r1), q(u1, r1), q(u0, r0)]); if (!solid && rim) for (const [u, r] of rim > 1 ? [[u0, r0], [u1, r1]] : [[u1, r1]]) L(1.3, K.e, q(u, -r), q(u, r)); return q; };
  const sleeve = (s, e, h) => {
    if (kind === 'xuan') { tube(s, e, -.05, 1.02, 2.9, 2.9, K.a); tube(e, h, -.04, .42, 2.7, 3.5, K.a); tube(e, h, .36, .54, 3.3, 3.7, K.cuff); tube(e, h, .78, .88, 2.1, 2, K.be); }
    else if (kind === 'qing') { const q = tube(e, h, .2, .82, 2.5, 2.1, K.a, 2); if (!solid) L(.7, K.em, q(.36, -1.4), q(.5, 1.2), q(.66, -1.1)); }
    else { const q = tube(e, h, .34, .86, 2.4, 2, K.in, 2); if (!solid) L(.8, K.e, q(.48, -1.4), q(.6, 1.1), q(.74, -1)); tube(e, h, .14, .38, 2.5, 3.6, K.cuff); }
  };
  // 肩饰：一层层叠下来的龙鳞。m 是大小
  const pad = (s, e, m, far) => {
    const a = (Math.atan2(e.y - s.y, e.x - s.x) - Math.PI / 2) * .45 + rot * .55; c.save(); c.translate(s.x, s.y); c.rotate(a); c.scale(m, m); const O = [[-4.6, -4.6], [0, -5.8], [5.2, -4.2], [7.6, .6], [8.2, 5.6], [4.6, 3.8], [2.6, 7.6], [-.6, 4.4], [-4, 7], [-5.4, 2.6], [-8, 4.6], [-7, -.8]];
    if (!solid) L(1.5, K.ln, ...O, O[0]); wFill(c, solid || K.sc[0], O); if (solid) { c.restore(); return; }
    const S = (x, y, t, w, h) => { c.save(); c.translate(x, y); c.rotate(t); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w, h * .7, 0, h); c.quadraticCurveTo(w, h * .7, w, 0); c.closePath(); c.fillStyle = K.sc[1]; c.fill(); c.strokeStyle = K.sc[0]; c.lineWidth = .6; c.stroke(); c.strokeStyle = K.sc[2]; c.lineWidth = .7; c.beginPath(); c.moveTo(-w * .5, h * .3); c.quadraticCurveTo(-w * .3, h * .6, 0, h * .8); c.stroke(); c.restore(); };
    for (const [x, y, t] of [[-5, 1, .5], [-1.9, 1.8, .12], [1.8, 1.8, -.12], [5, 1, -.5]]) S(x, y, t, 2, 5); for (const [x, y, t] of [[-3.4, -1.6, .3], [0, -1.2, 0], [3.5, -1.6, -.3]]) S(x, y, t, 2, 4.6);
    wFill(c, far ? K.dk : K.a, [[-4.6, -4.6], [0, -5.8], [5.2, -4.2], [5.8, -1.4], [0, -2.6], [-5.2, -1.4]]); L(1, K.e, [-5.2, -1.4], [0, -2.6], [5.8, -1.4]); c.restore();
  };
  const arms = p.wb ? [[j.sF, j.eF, j.hF], [j.sB, j.eB, j.hB]] : [[j.sB, j.eB, j.hB], [j.sF, j.eF, j.hF]];
  sleeve(...arms[0]); if (kind !== 'xuan') pad(arms[0][0], arms[0][1], .64, 1);
  // 上身交领短衣
  const V = [at(1.06, -2.6), at(1, -ch * .9), at(.84, -ch), at(.56, -ch * .9), at(.24, -wa * 1.2), at(.24, wa * 1.2), at(.56, ch * .9), at(.84, ch), at(1, ch * .9), at(1.06, 2.6)]; if (!solid) L(1.5, K.ln, ...V, V[0]); wFill(c, solid || K.a, V);
  if (!solid) {
    wFill(c, 'rgba(0,0,0,.16)', [at(1, -ch * .9 * sg), at(.84, -ch * sg), at(.56, -ch * .9 * sg), at(.24, -wa * 1.2 * sg), at(.3, -.2 * sg), at(.8, -1.2 * sg)]);
    if (!back) { const A = [at(1.08, -2.4 * sg), at(.84, .8 * sg)], M = [at(1.08, 2.8 * sg), at(.66, 1.5 * sg), at(.24, -1.5 * sg)], col = kind === 'jin' ? K.in : kind === 'qing' ? K.sc[1] : K.in; L(3, K.ln, ...A); L(2.1, col, ...A); L(3.6, K.ln, ...M); L(2.6, col, ...M); L(.8, K.e, at(1.08, 1.5 * sg), at(.66, .2 * sg), at(.26, -2.6 * sg)); }
    if (kind === 'xuan') { const f = back ? -sg : sg, q = [at(1.05, 4.9 * f), at(.96, 1.6 * f), at(.5, back ? -2.6 * f : -.4 * f), at(.44, 1.6 * f), at(.74, 4.6 * f)]; L(1.2, K.ln, ...q, q[0]); wFill(c, K.sc[0], q); const M = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 2 + (r < 3); i++) { const u = .95 - r * .105, x = (3.6 - r * .75 - i * 1.5 + (r % 2) * .5) * f; M.push([at(u, x + .9 * f), at(u - .13, x), at(u, x - .9 * f)]); } scaleArcs(c, M, 1.3, K.sc[1]); scaleArcs(c, M.map(v => v.map(([x, y]) => [x, y - .4])), .5, K.sc[2]); }
    // 腰带和带扣
    const w = wa + 1.7, bw = (u0, u1, col) => wFill(c, col, [at(u0, -w), at(u1, -w + .2), at(u1, w - .2), at(u0, w)]); bw(.02, .29, K.ln); bw(.04, .27, K.belt); L(.9, K.be, at(.06, -w), at(.06, w)); L(.9, K.be, at(.25, -w + .2), at(.25, w - .2)); if (kind === 'qing') for (let i = -2; i < 3; i++) L(.6, K.a, at(.1, i * 1.4 - .6), at(.21, i * 1.4 + .6));
    if (!back) { const b = at(.15, 1.7 * sg), q = Math.sin(rot) * .3; if (kind === 'xuan') moon(c, b[0], b[1], 2.8, rot - .35 * sg + (sg < 0 ? Math.PI : 0), K.buck, 1.3); else { c.fillStyle = K.ln; blob2(c, b[0], b[1], 3.3); c.fillStyle = K.e; blob2(c, b[0], b[1], 2.8); c.fillStyle = kind === 'qing' ? K.buck : K.ln; blob2(c, b[0], b[1], 1.9); if (kind === 'jin') { c.fillStyle = K.buck; star4(c, b[0], b[1], 2); } else { c.fillStyle = K.a; blob2(c, b[0] + .3, b[1], .9); } const t = [b[0] - q * 9, b[1] + 8]; L(.9, K.e, [b[0], b[1] + 3], t); c.fillStyle = kind === 'qing' ? '#bff0dd' : K.buck; blob2(c, t[0], t[1], 1.3); wFill(c, kind === 'qing' ? '#3f9f8c' : K.e, [[t[0] - .9, t[1] + 1], [t[0] + .9, t[1] + 1], [t[0] - q * 4 + 1.5, t[1] + 7.5], [t[0] - q * 4 - 1.5, t[1] + 7.5]]); } }
    // 立领
    wFill(c, K.ln, [at(.99, -3.9), at(1.25, -3.6), at(1.25, 3.6), at(.99, 3.9)]); wFill(c, kind === 'jin' ? K.in : K.a, [at(1, -3.3), at(1.22, -3), at(1.22, 3), at(1, 3.3)]); L(.9, K.e, at(1.22, -3.1), at(1.22, 3.1));
  }
  if (!p.wb) { if (!solid) { arm(); c.fillStyle = ink; c.fill(); } } sleeve(...arms[1]);
  if (kind === 'xuan') { const s = arms[1][0]; c.save(); c.translate(s.x, s.y); c.rotate(rot * .8); const q = [[-4.2, -3.4], [0, -5], [6, -5.2], [3.6, -.4], [4.2, 3.6], [0, 2.2], [-3.8, 3.4]]; if (!solid) L(1.4, K.ln, ...q, q[0]); wFill(c, solid || K.b, q); if (!solid) { L(.9, K.e, q[2], q[3], q[4], q[5], q[6]); scaleArcs(c, [[[-3, -2], [-1.6, .6], [-.2, -2]], [[0, -2.4], [1.4, .2], [2.8, -2.4]], [[-1.6, -.2], [0, 2], [1.4, -.4]]], .8, K.sc[1]); } c.restore(); } else pad(arms[1][0], arms[1][1], .78);
}
// 发饰：玄龙是扣住发髻的龙爪，青龙是玉龙角簪，金龙是火焰形发冠。坐标和 drawHead 的发髻一致
function dragonPin(c, kind) {
  const two = (a, b, d, w, o, col, hi, k = .2) => { sweep(c, a, b, d, w + 1.6, o, 1, k); sweep(c, a, b, d, w, col, 1, k); sweep(c, a, [b[0] - .3, b[1] - .6], [lerp(b[0], d[0], .8), lerp(b[1], d[1], .8)], w * .32, hi, 1, .3); };
  if (kind === 'xuan') { const o = '#0d0a11', m = '#57505f', h = '#c3bdcd'; for (const [a, b, d] of [[[-9, -14], [-16, -22], [-26, -17]], [[-10, -12], [-20, -18], [-29, -10]], [[-11, -9.6], [-20, -12.6], [-27, -4]]]) two(a, b, d, 3.4, o, m, h); two([-8, -8], [-2, -13], [-4.4, -18.4], 2.8, o, m, h); c.fillStyle = o; blob2(c, -10.4, -9, 3.6); c.fillStyle = m; blob2(c, -10.4, -9, 2.8); c.fillStyle = h; blob2(c, -11, -9.8, 1); }
  else if (kind === 'qing') { const o = '#1c4a3c', m = '#7fc09a', h = '#dff7df'; two([-11, -9], [-20, -15], [-15, -28], 3.6, o, m, h); two([-14.6, -14], [-19, -18], [-25, -19], 2.6, o, m, h); two([-8, -14], [-11, -22], [-4, -30], 3, o, m, h); two([-8, -20], [-4, -21], [-1, -25], 2, o, m, h); two([-12, -8], [-4, -11], [-3, -7], 3.2, o, m, h); wLine(c, .8, '#e0cb8c', [-13, -7], [-14, -1]); c.fillStyle = o; blob2(c, -14, 0, 2); c.fillStyle = '#bff0dd'; blob2(c, -14, 0, 1.4); wFill(c, '#2f8a78', [[-15, 1.6], [-13, 1.6], [-12, 10], [-16.6, 10]]); }
  else { const o = '#5a360a', m = '#e6ae35', h = '#fff0b8'; for (const [a, b, d, w] of [[[-10, -8], [-20, -11], [-23, -20], 4.6], [[-12, -9], [-17, -17], [-15, -24], 4], [[-6, -8], [-2, -13], [-5, -22], 4.4], [[-4, -7], [1, -10], [1, -16], 3.2]]) two(a, b, d, w, o, m, h, .35); two([-14, -7], [-8, -5], [-2, -9], 3.4, o, m, h, .5); c.fillStyle = o; c.beginPath(); c.moveTo(-7.6, -12); c.lineTo(-5, -8.4); c.lineTo(-7.6, -4.8); c.lineTo(-10.2, -8.4); c.fill(); c.fillStyle = '#fff6d0'; c.beginPath(); c.moveTo(-7.6, -10.6); c.lineTo(-6, -8.4); c.lineTo(-7.6, -6.2); c.lineTo(-9.2, -8.4); c.fill(); }
}
// 龙首长剑：剑刃从龙口里吐出来。长度和握法跟原剑一样
const DSW = { xuan: { o: '#0c090f', m: '#3a3344', h: '#8f88a0', ey: '#c79bff', bl: '#211b29', bh: '#54495f', vein: '#a670ff', gr: '#17131c', gl: '#4a4254', pm: '#8a5fd0' }, qing: { o: '#1c4a3c', m: '#7fc09a', h: '#e4f8e2', ey: '#fdf3b0', bl: '#eef5f2', bh: '#ffffff', vein: '#2f8a78', gr: '#1d4a43', gl: '#4f9a88', pm: '#e0cb8c' }, jin: { o: '#5a360a', m: '#e6ae35', h: '#fff0b8', ey: '#ffffff', bl: '#fdf9ee', bh: '#ffffff', vein: '#d99a26', gr: '#4a2f16', gl: '#c8922c', pm: '#f0bd48' } };
function dragonBlade(c, k, kind) {
  const s = k[7] === 'S', D = DSW[kind], B = [[10, -1.8], [43, -1.6], [51, 0], [43, 1.6], [10, 1.8]], H = [[1, 2.8], [-1, -.6], [1.6, -3.4], [5.6, -4.8], [9, -4.4], [12, -2.8], [14.8, -2.6], [15.6, -.9], [11, .2], [14.4, 2.2], [12.6, 3.9], [7.4, 4], [4.4, 5.2]];
  if (s) { c.fillStyle = k.slice(0, 7); wFill(c, c.fillStyle, B); wFill(c, c.fillStyle, H); c.fillRect(-11, -1.5, 13, 3); return; }
  c.lineJoin = 'round'; c.lineCap = 'butt'; if (kind === 'xuan') wLine(c, 2.3, 'rgba(206,188,240,.75)', ...B, B[0]); wLine(c, kind === 'xuan' ? 1 : 1.5, INK, ...B, B[0]); wFill(c, D.bl, B); wFill(c, D.bh, [[12, -1.7], [43, -1.5], [50, 0], [12, -.4]]);
  if (kind === 'xuan') { wLine(c, 1.3, D.vein, [13, .8], [48, .3]); wLine(c, .5, '#efe2ff', [14, .8], [49, .2]); } else if (kind === 'qing') { wLine(c, 1, D.vein, [14, .5], [20, -.4], [27, .6], [34, 0], [46, .1]); } else { wFill(c, '#f3c65a', [[13, -1.5], [30, -.6], [37, .1], [28, .8], [13, 1.5]]); const q = []; for (let x = 15; x < 30; x += 3) q.push([[x, -1.1], [x + 2.4, 0], [x, 1.1]]); scaleArcs(c, q, .6, D.o); }
  wFill(c, D.o, [[-11.4, -2], [2, -2], [2, 2], [-11.4, 2]]); wFill(c, D.gr, [[-10.8, -1.4], [2, -1.4], [2, 1.4], [-10.8, 1.4]]); for (let x = -9; x < 1; x += 2.6) wLine(c, .7, D.gl, [x, -1.4], [x + 1.6, 1.4]); c.fillStyle = D.o; blob2(c, -12.4, 0, 2.5); c.fillStyle = D.pm; blob2(c, -12.4, 0, 1.8);
  if (kind === 'qing') { wLine(c, .8, '#e0cb8c', [-13, 1.6], [-15, 5]); c.fillStyle = '#bff0dd'; blob2(c, -15, 5.4, 1.3); wFill(c, '#3f9f8c', [[-15.8, 6.2], [-14, 6.4], [-14.4, 12], [-17.6, 11.4]]); }
  c.save(); c.translate(3, 0); c.scale(.84, .84); c.translate(-2, 0);
  for (const [a, b, d, w] of [[[6, -4], [1, -6], [-4.6, -10.4], 3], [[3, -3], [-2, -4], [-7, -6.6], 2.8], [[9, -4], [5, -7.4], [1.6, -11], 2.2], [[4, 4], [0, 5.6], [-3.6, 9.4], 3], [[7.6, 3.6], [6, 6.6], [3, 9.6], 2.2]]) { sweep(c, a, b, d, w + 1.5, D.o, 1, .2); sweep(c, a, b, d, w, D.m, 1, .2); }
  wLine(c, 1.5, D.o, ...H, H[0]); wFill(c, D.m, H); wLine(c, .9, D.h, [2, -3], [5.6, -4.2], [9, -3.8], [12, -2.3], [14.6, -2.1]); sweep(c, [9, 1.6], [5, 2.2], [1.4, 1.6], 1.8, D.o, .8); sweep(c, [6, -3.6], [9, -4], [12, -1.4], 1.8, D.o, 1);
  c.drawImage(glow(D.ey), 4.4, -6.2, 8, 8); c.fillStyle = kind === 'jin' ? '#7a2c08' : '#ffffff'; c.beginPath(); c.ellipse(8.3, -2.1, 1.4, .7, .35, 0, TAU); c.fill(); c.restore();
}
