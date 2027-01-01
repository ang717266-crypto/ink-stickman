// 毛笔笔触、造型和技能图标。图标与战斗特效共用同一套造型，全部由代码画出
const hash = (n, s = 1) => { const v = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const arcPts = (x, y, rx, ry, a0, a1, n = 20) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const linePts = (x0, y0, x1, y1, b = 0, n = 10) => { const nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny) || 1; return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), k = Math.sin(t * Math.PI) * b; return [lerp(x0, x1, t) + nx / d * k, lerp(y0, y1, t) + ny / d * k]; }); };
// 一笔：起笔饱满、收笔渐细，边缘略毛，尾部带几根飞白
function brush(c, pts, w, col, seed = 1, o = {}) {
  const n = pts.length; if (n < 2) return; const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; });
  const prof = t => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, o.peak || .62))), .72), at = (i, k) => [pts[i][0] + N[i][0] * k, pts[i][1] + N[i][1] * k];
  c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const q = at(i, w * prof(i / (n - 1)) * (.86 + .28 * hash(i, seed))); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
  for (let i = n - 1; i >= 0; i--) { const q = at(i, -w * prof(i / (n - 1)) * (.86 + .28 * hash(i + 40, seed))); c.lineTo(q[0], q[1]); } c.closePath(); c.fill();
  const m = w < 2 ? 0 : o.dry === undefined ? 4 : o.dry; for (let k = 0; k < m; k++) { const s = (hash(k, seed + 3) - .5) * 2.7, f = Math.floor(n * (.18 + .4 * hash(k, seed + 5))), e = Math.min(n, f + 3 + Math.floor(n * .5)); c.beginPath(); for (let i = f; i < e; i++) { const q = at(i, w * s * prof(i / (n - 1)) + w * .08); i === f ? c.moveTo(q[0], q[1]) : c.lineTo(q[0], q[1]); } c.strokeStyle = col; c.lineWidth = Math.max(.5, w * .13); c.lineCap = 'round'; c.stroke(); }
}
const at2 = (c, x, y, r, s, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, Math.abs(s)); fn(); c.restore(); };
const shape = (c, col, d) => { c.fillStyle = col; c.beginPath(); d(); c.closePath(); c.fill(); };
// 造型，原点居中，朝右或朝上
const SHAPE = {
  sword(c, col) { shape(c, col, () => { c.moveTo(0, -46); c.lineTo(7, -36); c.lineTo(6, 14); c.lineTo(15, 13); c.lineTo(15, 19); c.lineTo(3.4, 20); c.lineTo(3.2, 36); c.lineTo(0, 40); c.lineTo(-3.2, 36); c.lineTo(-3.4, 20); c.lineTo(-15, 19); c.lineTo(-15, 13); c.lineTo(-6, 14); c.lineTo(-7, -36); }); },
  arrow(c, col, L = 46) { shape(c, col, () => { c.moveTo(L * .5 + 12, 0); c.lineTo(L * .5 - 5, -8); c.lineTo(L * .5 - 1, -1.8); c.lineTo(-L * .5, -1.8); c.lineTo(-L * .5 - 9, -7); c.lineTo(-L * .5 - 4, 0); c.lineTo(-L * .5 - 9, 7); c.lineTo(-L * .5, 1.8); c.lineTo(L * .5 - 1, 1.8); c.lineTo(L * .5 - 5, 8); }); },
  fist(c, col, line) { // 正侧面的拳头，朝右
    shape(c, col, () => { c.moveTo(-34, -9); c.lineTo(-15, -11); c.quadraticCurveTo(-11, -18, -2, -18); c.lineTo(11, -17); c.quadraticCurveTo(18, -16, 18, -9); c.quadraticCurveTo(21, -5, 18, -1); c.quadraticCurveTo(20, 4, 16, 7); c.quadraticCurveTo(17, 13, 10, 14); c.lineTo(-6, 15); c.quadraticCurveTo(-13, 14, -16, 9); c.lineTo(-34, 9); });
    if (line) { c.strokeStyle = line; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const y of [-8.5, -.5, 7]) { c.moveTo(5, y); c.lineTo(17, y); } c.moveTo(-8, -5); c.quadraticCurveTo(0, -1, 4, 6); c.stroke(); } },
  swallow(c, col, acc) { shape(c, col, () => { c.moveTo(30, -3); c.quadraticCurveTo(22, -10, 13, -7); c.quadraticCurveTo(2, -30, -22, -35); c.quadraticCurveTo(-9, -19, -6, -3); c.quadraticCurveTo(-18, 1, -40, -5); c.lineTo(-25, 4); c.lineTo(-37, 16); c.quadraticCurveTo(-14, 10, -2, 8); c.quadraticCurveTo(-4, 20, -14, 32); c.quadraticCurveTo(9, 24, 15, 6); c.quadraticCurveTo(22, 4, 30, -3); }); if (acc) shape(c, acc, () => { c.moveTo(24, -1); c.quadraticCurveTo(16, 5, 6, 5); c.quadraticCurveTo(14, 1, 17, -4); }); },
  star(c, col, hole) { shape(c, col, () => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; c[i ? 'lineTo' : 'moveTo'](...p(30, 0)); c.quadraticCurveTo(...p(15, .35), ...p(9, .9)); } }); if (hole) { c.fillStyle = hole; blob2(c, 0, 0, 4.4); } },
  flake(c, col, r = 24, w = 3.4) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a), y = Math.sin(a); c.moveTo(0, 0); c.lineTo(x * r, y * r); for (const s of [-1, 1]) { const b = a + s * .75; c.moveTo(x * r * .55, y * r * .55); c.lineTo(x * r * .55 + Math.cos(b) * r * .32, y * r * .55 + Math.sin(b) * r * .32); } } c.stroke(); },
  tiger(c, col, acc, eye) { // 正面虎头，张口
    shape(c, col, () => { c.moveTo(0, -25); c.quadraticCurveTo(10, -28, 17, -24); c.quadraticCurveTo(24, -36, 33, -29); c.quadraticCurveTo(36, -18, 29, -11); c.quadraticCurveTo(37, 2, 42, 4); c.lineTo(33, 9); c.lineTo(38, 18); c.lineTo(27, 18); c.quadraticCurveTo(25, 32, 9, 37); c.lineTo(-9, 37); c.quadraticCurveTo(-25, 32, -27, 18); c.lineTo(-38, 18); c.lineTo(-33, 9); c.lineTo(-42, 4); c.quadraticCurveTo(-37, 2, -29, -11); c.quadraticCurveTo(-36, -18, -33, -29); c.quadraticCurveTo(-24, -36, -17, -24); c.quadraticCurveTo(-10, -28, 0, -25); });
    for (const m of [-1, 1]) { shape(c, eye, () => { c.moveTo(m * 6, 0); c.quadraticCurveTo(m * 13, -9, m * 23, -8); c.quadraticCurveTo(m * 18, 3, m * 6, 0); }); brush(c, linePts(m * 35, -2, m * 24, 1), 1.7, acc, 2, { dry: 0 }); brush(c, linePts(m * 34, 8, m * 23, 7), 1.7, acc, 3, { dry: 0 }); }
    brush(c, linePts(-9, -20, 9, -20), 1.7, acc, 4, { dry: 0 }); brush(c, linePts(-7, -14.5, 7, -14.5), 1.6, acc, 5, { dry: 0 }); brush(c, linePts(-9, -9, 9, -9), 1.7, acc, 6, { dry: 0 }); brush(c, linePts(0, -21, 0, -7), 1.6, acc, 7, { dry: 0 });
    shape(c, acc, () => { c.moveTo(-5, 7); c.lineTo(5, 7); c.lineTo(0, 12); }); shape(c, acc, () => { c.moveTo(-15, 15); c.quadraticCurveTo(0, 11, 15, 15); c.quadraticCurveTo(14, 31, 0, 32); c.quadraticCurveTo(-14, 31, -15, 15); });
    for (const m of [-1, 1]) { shape(c, eye, () => { c.moveTo(m * 12, 14); c.lineTo(m * 6, 14); c.lineTo(m * 8.5, 23); }); shape(c, eye, () => { c.moveTo(m * 10, 30); c.lineTo(m * 5, 31); c.lineTo(m * 7, 24); }); } },
  flame(c, col, k = 0) { shape(c, col, () => { const s = Math.sin(k) * 4; c.moveTo(-16, 0); c.quadraticCurveTo(-27, -19, -13, -34); c.quadraticCurveTo(-13, -23, -6, -21); c.quadraticCurveTo(-11, -42, 5 + s, -60); c.quadraticCurveTo(4, -42, 13, -33); c.quadraticCurveTo(18, -38, 17 + s * .5, -46); c.quadraticCurveTo(30, -22, 16, 0); }); },
  ninja(c, col, eye, sc) { brush(c, linePts(-4, 9, -40, 3, 5), 5.5, sc, 3, { dry: 2 }); brush(c, linePts(-4, 12, -36, 18, -4), 4.5, sc, 5, { dry: 2 }); shape(c, col, () => c.arc(0, -4, 17, 0, TAU)); shape(c, col, () => { c.moveTo(-16, 10); c.quadraticCurveTo(0, 6, 16, 10); c.quadraticCurveTo(28, 18, 30, 34); c.lineTo(-30, 34); c.quadraticCurveTo(-28, 18, -16, 10); }); shape(c, sc, () => { c.moveTo(-13, 7); c.quadraticCurveTo(0, 14, 14, 6); c.lineTo(13, 13); c.quadraticCurveTo(0, 20, -14, 13); }); shape(c, eye, () => { c.moveTo(1, -6); c.quadraticCurveTo(7, -4, 15, 1); c.quadraticCurveTo(6, 3, 1, -6); }); }
};
const dagger = (c, col, x, y, r, s) => at2(c, x, y, r, s, () => WEAPON.dagger.d(c, col + 'S'));
// 每个技能一张图：g 画布（100×100，已裁成圆），k 墨色，a 英雄主色，b 提亮色
const ICON = {
  yue: [
    (g, k, a, b) => { brush(g, arcPts(38, 58, 46, 46, 2.3, -1.25, 26), 11, a, 2); brush(g, arcPts(40, 58, 40, 40, 2.1, -1.1, 24), 4, b, 4, { dry: 2 }); at2(g, 45, 48, .62, .95, () => SHAPE.sword(g, k)); brush(g, linePts(8, 90, 92, 86), 3.4, k, 7); },
    (g, k, a, b) => { for (const [x, h, l] of [[13, 24, -6], [27, 36, -5], [73, 36, 5], [87, 24, 6]]) { shape(g, a, () => { g.moveTo(x - 9, 84); g.lineTo(x + l, 80 - h); g.lineTo(x + 9, 84); }); shape(g, k, () => { g.moveTo(x - 6, 86); g.lineTo(x + l * .9, 90 - h); g.lineTo(x + 7, 86); }); } at2(g, 50, 46, Math.PI, .98, () => SHAPE.sword(g, k)); brush(g, linePts(4, 84, 96, 84), 5, k, 3); g.strokeStyle = a; g.lineWidth = 2.6; g.beginPath(); g.moveTo(50, 85); g.lineTo(44, 91); g.lineTo(48, 98); g.moveTo(54, 86); g.lineTo(64, 92); g.stroke(); },
    (g, k, a, b) => { for (let i = 0; i < 3; i++) { const t = i / 3 * TAU; brush(g, arcPts(50, 50, 38, 38, t, t + 1.75, 20), 7.5, i ? k : a, i + 2); brush(g, arcPts(50, 50, 26, 26, t + .5, t + 1.9, 16), 4, i === 1 ? a : k, i + 6, { dry: 2 }); } at2(g, 50, 50, .8, .8, () => SHAPE.sword(g, k)); },
    (g, k, a, b) => { for (let i = 0; i < 9; i++) { const t = Math.PI + (i + .5) / 9 * Math.PI; brush(g, linePts(50 + Math.cos(t) * 20, 82 + Math.sin(t) * 20, 50 + Math.cos(t) * 78, 82 + Math.sin(t) * 78), 3.6, b, i, { dry: 0 }); } at2(g, 50, 42, Math.PI, 1.24, () => SHAPE.sword(g, k)); brush(g, arcPts(50, 88, 40, 7, 3.3, 6.2, 18), 5, k, 5); brush(g, arcPts(50, 90, 26, 5, 6.1, 3.2, 14), 3, b, 6); }
  ],
  yu: [
    (g, k, a, b) => { at2(g, 60, 42, .2, 1, () => SHAPE.flake(g, a, 31, 5)); brush(g, linePts(4, 84, 62, 40), 5, b, 3); at2(g, 47, 52, -.66, 1.12, () => SHAPE.arrow(g, k, 50)); },
    (g, k, a, b) => { for (const t of [-.46, 0, .46]) { brush(g, linePts(8, 50, 20 + Math.cos(t) * 62, 50 + Math.sin(t) * 62), 4, t ? a : b, 2 + t * 4); at2(g, 18 + Math.cos(t) * 38, 50 + Math.sin(t) * 46, t, .98, () => SHAPE.arrow(g, k, 42)); } },
    (g, k, a, b) => { brush(g, arcPts(48, 56, 38, 32, 2.9, -.5, 24), 7, a, 2); brush(g, arcPts(50, 58, 27, 21, 3, .2, 18), 3.4, b, 4, { dry: 2 }); at2(g, 52, 42, -.42, 1.08, () => SHAPE.swallow(g, k, b)); },
    (g, k, a, b) => { at2(g, 72, 25, .2, .52, () => { shape(g, a, () => { for (let i = 0; i < 10; i++) { const t = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 13 : 32; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } }); }); for (const [x, y, s] of [[30, 36, .95], [56, 54, 1.05], [28, 72, .8], [80, 70, .8]]) { brush(g, linePts(x + 22 * s, y - 40 * s, x, y), 4 * s, a, x); at2(g, x, y, 2.07, s * .86, () => SHAPE.arrow(g, k, 34)); } brush(g, linePts(8, 92, 92, 92), 3, k, 4); }
  ],
  quan: [
    (g, k, a, b) => { at2(g, 50, 97, 0, 1.55, () => SHAPE.flame(g, a)); at2(g, 51, 98, 0, 1.05, () => SHAPE.flame(g, b, 2)); at2(g, 51, 51, -Math.PI / 2, 1.12, () => SHAPE.fist(g, k, b)); },
    (g, k, a, b) => { for (const r of [45, 39]) { brush(g, arcPts(50, 50, r, r, -.9, .9, 16), 3.2, a, r); brush(g, arcPts(50, 50, r, r, Math.PI + .9, Math.PI - .9, 16), 3.2, a, r + 1); } at2(g, 50, 48, 0, 1.02, () => SHAPE.tiger(g, k, a, b)); },
    (g, k, a, b) => { at2(g, 76, 66, -1.98, 1.1, () => SHAPE.flame(g, a)); at2(g, 78, 68, -1.98, .72, () => SHAPE.flame(g, b, 2)); g.strokeStyle = k; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(40, 37); g.lineTo(60, 53); g.lineTo(82, 70); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(40, 37); g.lineTo(52, 60); g.lineTo(36, 69); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(39, 37); g.lineTo(28, 24); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(29, 25); g.lineTo(44, 18); g.lineTo(54, 26); g.moveTo(28, 25); g.lineTo(18, 38); g.lineTo(26, 46); g.stroke(); g.fillStyle = k; blob2(g, 21, 15, 9); shape(g, k, () => { g.moveTo(76, 69); g.lineTo(88, 58); g.lineTo(93, 62); g.lineTo(85, 78); }); },
    (g, k, a, b) => { for (let i = 0; i < 10; i++) { const t = i / 10 * TAU + .15; brush(g, linePts(50 + Math.cos(t) * 18, 50 + Math.sin(t) * 18, 50 + Math.cos(t) * 52, 50 + Math.sin(t) * 52), i % 2 ? 3 : 5, i % 2 ? a : b, i, { dry: 0 }); } at2(g, 34, 28, -.12, .68, () => SHAPE.fist(g, k, a)); at2(g, 36, 76, .1, .68, () => SHAPE.fist(g, k, a)); at2(g, 62, 52, 0, 1.06, () => SHAPE.fist(g, k, b)); }
  ],
  ye: [
    (g, k, a, b) => { brush(g, linePts(4, 76, 96, 22, -8, 18), 9, a, 2); brush(g, linePts(10, 72, 92, 26, -6, 16), 3.4, b, 4, { dry: 2 }); for (const [x, y, l] of [[10, 34, 30], [6, 48, 24], [56, 82, 34]]) brush(g, linePts(x, y, x + l, y - 2), 2.4, k, x, { dry: 1 }); dagger(g, k, 30, 64, -.62, 2.1); },
    (g, k, a, b) => { brush(g, arcPts(50, 50, 40, 40, 2.6, .2, 24), 6, a, 2); brush(g, arcPts(50, 50, 40, 40, -.5, -2.9, 24), 6, a, 5); at2(g, 50, 50, .35, 1.25, () => SHAPE.star(g, k, b)); at2(g, 50, 50, .35, 1, () => { g.strokeStyle = a; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8.5, 0, TAU); g.stroke(); }); },
    (g, k, a, b) => { g.globalAlpha = .9; at2(g, 64, 42, 0, .98, () => SHAPE.ninja(g, a, b, a)); g.globalAlpha = 1; at2(g, 41, 58, 0, 1.08, () => SHAPE.ninja(g, k, b, a)); for (const [x, y, r] of [[14, 88, 11], [32, 95, 12], [58, 95, 13], [80, 90, 11]]) { g.fillStyle = b; blob2(g, x, y, r); } },
    (g, k, a, b) => { g.fillStyle = b; blob2(g, 50, 47, 33); g.fillStyle = a; g.beginPath(); g.arc(50, 47, 33, 0, TAU); g.arc(61, 40, 27, 0, TAU, true); g.fill('evenodd'); for (const [x0, y0, x1, y1, w] of [[8, 20, 92, 84, 5], [92, 18, 8, 82, 5], [50, 4, 50, 97, 3.4], [3, 52, 97, 52, 3.4]]) brush(g, linePts(x0, y0, x1, y1, 3, 14), w, k, x0 + y0, { dry: 3 }); dagger(g, k, 29, 72, -.72, 1.7); at2(g, 71, 72, 0, -1, () => dagger(g, k, 0, 0, -.72, 1.7)); }
  ]
};
const iconC = {};
// 圆形图标：宣纸底、墨圈；大招用英雄色做底
function skillIcon(h, i, size = 128) {
  const key = h + i + size; if (iconC[key]) return iconC[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), H = HERO[h], ult = H.sk[i].ult, col = H.look.col; g.scale(size / 100, size / 100); g.lineJoin = 'round';
  g.save(); g.beginPath(); g.arc(50, 50, 48, 0, TAU); g.clip(); const r = g.createRadialGradient(44, 38, 6, 50, 50, 56);
  if (ult) { r.addColorStop(0, '#fff3d2'); r.addColorStop(.45, col); r.addColorStop(1, '#1a1012'); } else { r.addColorStop(0, '#fff8e6'); r.addColorStop(.72, '#f0dcb4'); r.addColorStop(1, '#d3b681'); } g.fillStyle = r; g.fillRect(0, 0, 100, 100);
  g.fillStyle = paper(g); g.fillRect(0, 0, 100, 100); g.translate(50, 50); g.scale(.84, .84); g.translate(-50, -50); ICON[h][i](g, INK, ult ? H.look.cc : col, ult ? '#fff3cf' : { yue: '#f6cf6c', yu: '#8fded6', quan: '#ffc25c', ye: '#cdbdf2' }[h]); g.restore();
  brush(g, arcPts(50, 50, 46.5, 46.5, -1.2, TAU - 1.5, 46), 3.6, INK, i + 3, { dry: 2, peak: .5 }); g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.arc(50, 50, 47.4, 0, TAU); g.stroke();
  return iconC[key] = c;
}
const iconURL = (h, i) => { const k = 'u' + h + i; return iconC[k] || (iconC[k] = skillIcon(h, i, 160).toDataURL()); };
