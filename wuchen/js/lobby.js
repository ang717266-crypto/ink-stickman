// 大厅：月夜浮岛。静态部分只画一次，水光、雾气和萤火每帧叠上去
const Lobby = {
  // x 是屏宽比例，y 是建筑底座在可用高度里的比例，h 是建筑大小
  LAND: { hero: [.112, .625, .46], end: [.268, .87, .38], stage: [.435, .665, .5], train: [.727, .65, .4], skin: [.895, .87, .4] },
  // 手机横屏矮：两侧的矮建筑往上提，牌子不压到底栏
  SLIM: { hero: [.1, .6, .44], end: [.262, .8, .37], stage: [.435, .645, .5], train: [.735, .63, .39], skin: [.905, .8, .38] },
  PORT: { stage: [.5, .375, .5], hero: [.205, .575, .4], train: [.795, .575, .4], end: [.205, .945, .39], skin: [.795, .945, .39] },
  COL: { hero: '#8dff5a', end: '#cf63ff', stage: '#4bb4ff', train: '#3df2e2', skin: '#ffa04a' },
  L: null, key: '', art: {}, bg: null,
  lay() {
    const k = [VW, VH, SAFE.l, SAFE.r, SAFE.b].join('x'); if (this.L && this.L.k === k) return this.L;
    const land = VW > VH, slim = land && VH <= 480, bar = land ? clamp(VH * .145, 50, 86) + (slim ? SAFE.b * .6 : 0) : clamp(VH * .085, 52, 84), A = VH - bar, s = land ? Math.min(A, VW * .42) : Math.min(VW * .95, A * .5, 720), P = slim ? this.SLIM : land ? this.LAND : this.PORT, b = {};
    for (const q in P) b[q] = { x: slim ? SAFE.l * .7 + P[q][0] * (VW - (SAFE.l + SAFE.r) * .7) : P[q][0] * VW, y: P[q][1] * A, h: P[q][2] * s };
    if (!land) { const m = A - (VW >= 700 ? 74 : VH <= 700 ? 42 : 48); b.end.y = b.skin.y = Math.min(b.end.y, m); if (VW >= 700) b.stage.y += A * .025; }
    return this.L = { k, land, bar, A, s, b, hx: VW * (land ? .575 : .5), gy: A * (land ? .9 : .765), hw: land ? Math.min(VW * .2, s * .46) : Math.min(VW * .6, s * .62), px: VW * (land ? .55 : .5), py: A * (land ? .815 : .745), rx: VW * (land ? .27 : .44), ry: A * (land ? .1 : .085) };
  },
  chain(g, x0, y0, x1, y1, sag, s, col, lit) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (s * 1.25)), P = t => [lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag];
    for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), r = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.rotate(r); g.lineWidth = s * .3; g.strokeStyle = col; g.beginPath(); g.ellipse(0, 0, s * .86, i % 2 ? s * .13 : s * .46, 0, 0, TAU); g.stroke(); g.lineWidth = Math.max(.6, s * .07); g.strokeStyle = lit; g.beginPath(); g.ellipse(0, -s * .07, s * .86, i % 2 ? s * .13 : s * .46, 0, Math.PI * 1.1, TAU * .93); g.stroke(); g.restore(); }
  },
  // 浮岛：上沿起伏，底下是倒挂的尖石
  isle(g, x, y, w, d, seed, lit) {
    const R = rng(seed), n = 16, T = [], U = []; for (let i = 0; i <= n; i++) { const t = i / n, e = Math.sin(t * Math.PI); T.push([x + (t - .5) * 2 * w, y + (1 - Math.min(1, e * 2.6)) * d * .16 + (R() - .5) * d * .05]); }
    for (let i = n; i >= 0; i--) { const t = i / n, e = Math.pow(Math.sin(t * Math.PI), .8); U.push([x + (t - .5) * 2 * w * .97, y + d * .1 + e * d * (i % 2 ? .95 : .48) * (.6 + R() * .5)]); }
    const f = g.createLinearGradient(0, y, 0, y + d); f.addColorStop(0, '#0b0918'); f.addColorStop(1, '#1b1840'); g.fillStyle = f; g.beginPath(); T.concat(U).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill();
    g.fillStyle = '#0b0918'; for (let i = 0; i < w / 5; i++) { const q = x + (R() - .5) * 1.8 * w, h = d * (.05 + R() * .12); g.beginPath(); g.moveTo(q - 3, y + d * .05); g.lineTo(q + (R() - .5) * h, y - h); g.lineTo(q + 3, y + d * .05); g.fill(); }
    g.strokeStyle = lit; g.lineWidth = 1.3; g.globalAlpha = .7; g.beginPath(); T.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); g.globalAlpha = 1;
  },
  ridge(g, y, h, n, seed, a, b, bot) { const R = rng(seed), f = g.createLinearGradient(0, y - h, 0, bot); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.beginPath(); g.moveTo(-5, bot); for (let i = 0; i <= n; i++) { const q = i % 2 ? .25 + R() * .3 : .55 + R() * .45; g.lineTo((i + (R() - .5) * .5) / n * VW, y - h * q); g.lineTo((i + .5) / n * VW, y - h * (q * .72 + R() * .08)); } g.lineTo(VW + 5, bot); g.fill(); },
  paint() {
    const L = this.lay(), key = L.k + DPR; if (this.key === key) return; this.key = key; const c = this.bg || (this.bg = document.createElement('canvas')); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'), { A, s, land } = L, m = Math.min(VW, VH); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.lineJoin = 'round';
    const sky = g.createLinearGradient(0, 0, 0, A); [[0, '#15113a'], [.3, '#2f2c6c'], [.62, '#5b5fb0'], [.85, '#93a5e2']].forEach(q => sky.addColorStop(...q)); g.fillStyle = sky; g.fillRect(0, 0, VW, VH);
    const R = rng(77); g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { g.globalAlpha = .2 + R() * .6; blob2(g, R() * VW, R() * A * .5, .4 + R() * 1.1); } g.globalAlpha = 1;
    // 满月
    const M = this.moon = land ? [VW * .665, A * .33, Math.min(A * .29, VW * .16)] : [VW * .66, A * .235, VW * .29], [mx, my, mr] = M;
    let q = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 2.6); q.addColorStop(0, 'rgba(196,212,255,.6)'); q.addColorStop(.35, 'rgba(150,170,250,.24)'); q.addColorStop(1, 'rgba(120,140,240,0)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
    q = g.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); q.addColorStop(0, '#fffef6'); q.addColorStop(.7, '#eef0fb'); q.addColorStop(1, '#c3cdf0'); g.fillStyle = q; blob2(g, mx, my, mr);
    g.save(); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.clip(); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * mr, r = mr * (.04 + R() * R() * .26); g.globalAlpha = .1 + R() * .12; g.fillStyle = '#8f9bcb'; g.beginPath(); g.ellipse(mx + Math.cos(a) * d, my + Math.sin(a) * d, r, r * (.6 + R() * .4), R() * 3, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1;
    // 远山和雾
    this.ridge(g, A * .7, A * (land ? .46 : .34), land ? 9 : 5, 12, '#4f4d98', '#8d9be0', VH); this.ridge(g, A * .74, A * .3, land ? 14 : 8, 41, '#37357a', '#7582cc', VH);
    q = g.createLinearGradient(0, A * .45, 0, VH); q.addColorStop(0, 'rgba(160,180,240,0)'); q.addColorStop(.55, 'rgba(176,200,250,.5)'); q.addColorStop(1, 'rgba(90,110,200,.2)'); g.fillStyle = q; g.fillRect(0, A * .45, VW, VH);
    const cs = clamp(m * .021, 6, 20), C = (a, b, x, y, sg, k = 1) => this.chain(g, a * VW, b * A, x * VW, y * A, sg * A, cs * k, '#1a1636', 'rgba(150,170,240,.55)');
    if (land) { C(-.02, .4, .33, -.03, .07); C(.47, -.03, .66, .5, .05, 1.1); C(.8, -.03, 1.02, .46, .08); C(.9, -.03, 1.02, .16, .03, .7); } else { C(-.05, .42, .42, .06, .05); C(.56, .06, 1.05, .4, .06); C(-.05, .3, .12, .1, .03, .7); }
    // 远处的小浮岛
    for (const [x, y, w, z] of land ? [[.25, .44, .035, 5], [.6, .52, .03, 9], [.965, .42, .06, 3]] : [[.1, .33, .06, 5], [.93, .36, .08, 9]]) { this.isle(g, x * VW, y * A, w * VW, s * .13, z, '#8fa2ea'); }
    if (land) deadTree2(g, VW * .965, A * .42, A * .2);
    // 两岸的崖壁，中间留出水潭和瀑布
    const cliff = (x0, x1, y, sd) => { const D = x1 > x0 ? 1 : -1, W2 = Math.abs(x1 - x0), Q = rng(sd), f = g.createLinearGradient(0, y, 0, VH); f.addColorStop(0, '#100d24'); f.addColorStop(1, '#05040c'); g.fillStyle = f; g.beginPath(); g.moveTo(x0 - D * 9, VH + 9); g.lineTo(x0 - D * 9, y); const P = []; for (let i = 0; i <= 14; i++) P.push([x0 + D * W2 * i / 14, y + (Q() - .5) * A * .022 + (i > 12 ? A * .03 : 0)]); P.forEach(p => g.lineTo(...p)); for (let i = 1; i <= 7; i++) g.lineTo(x1 - D * (i % 2 ? .055 : .02) * W2 * (1 + i * .4), y + (VH - y) * i / 7 + 9); g.fill(); g.strokeStyle = '#9db6ff'; g.globalAlpha = .55; g.lineWidth = 1.4; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); g.globalAlpha = 1; };
    // 水潭
    const { px, py, rx, ry } = L; q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, '#f2fdff'); q.addColorStop(.35, '#b5e6ff'); q.addColorStop(.75, '#5aa6ea'); q.addColorStop(1, '#3a62b8');
    const fw = this.fw = land ? L.hw * .5 + rx * .2 : VW * .17, fy = py + ry * .55; // 瀑布
    const wf = g.createLinearGradient(0, fy, 0, VH); wf.addColorStop(0, '#d9f5ff'); wf.addColorStop(.3, '#77bdf2'); wf.addColorStop(1, '#2a4a9c'); g.fillStyle = wf; g.beginPath(); g.moveTo(px - fw * 1.1, fy); g.lineTo(px - fw, VH); g.lineTo(px + fw, VH); g.lineTo(px + fw * 1.1, fy); g.fill();
    cliff(0, px - fw * .92, py + ry * .75, 5); cliff(VW, px + fw * .92, py + ry * .75, 8);
    g.save(); g.translate(px, py); g.scale(rx, ry); g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 1 + Math.sin(a * 5) * .03 + Math.sin(a * 9 + 1) * .03; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
    g.strokeStyle = '#fff'; for (let i = 0; i < 34; i++) { const a = (R() - .5) * 1.7, b = (R() - .5) * 1.6, l = (.03 + R() * .1) * rx; if (a * a + b * b > .85) continue; g.globalAlpha = .25 + R() * .45; g.lineWidth = .7 + R(); g.beginPath(); g.moveTo(px + a * rx - l, py + b * ry); g.lineTo(px + a * rx + l, py + b * ry); g.stroke(); } g.globalAlpha = 1;
    // 每座建筑脚下的岛
    for (const k in L.b) { const b = L.b[k]; this.isle(g, b.x, b.y - b.h * .035, b.h * (k === 'stage' ? .66 : .56), b.h * .5, k.length * 31 + 7, this.COL[k]); }
    // 英雄脚下的石台
    this.isle(g, L.hx, L.gy, L.hw * .64, A * .075, 19, '#dff6ff');
    // 近景的枯枝压住两个角
    g.fillStyle = '#05040c'; for (const d of [-1, 1]) { const x = d < 0 ? 0 : VW; for (let i = 0; i < 12; i++) { const h = m * (.03 + R() * .1), o = R() * VW * .16; g.beginPath(); g.moveTo(x - d * (o - 4), VH); g.quadraticCurveTo(x - d * o, VH - L.bar - h * .5, x - d * (o + h * .6 * (R() - .2)), VH - L.bar * .6 - h); g.quadraticCurveTo(x - d * (o + 5), VH - L.bar * .6, x - d * (o + 7), VH); g.fill(); } }
  },
  draw(c) {
    this.paint(); const L = this.L, t = W.rt || 0, { px, py, rx, ry, A, land } = L, [mx, my, mr] = this.moon;
    c.drawImage(this.bg, 0, 0, VW, VH); c.save(); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = .035 + .03 * Math.sin(t * .8); c.drawImage(glow('#b9c8ff'), mx - mr * 2.2, my - mr * 2.2, mr * 4.4, mr * 4.4);
    // 瀑布的水线
    const fy = py + ry * .8; c.strokeStyle = '#e8fbff'; for (let i = 0; i < 16; i++) { const k = (t * (.55 + i % 5 * .09) + i * .37) % 1, x = px + (i / 15 - .5) * 1.8 * this.fw, y = lerp(fy, VH, k), l = (VH - fy) * .3; c.globalAlpha = .5 * Math.sin(k * Math.PI); c.lineWidth = 1 + i % 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(VH, y + l)); c.stroke(); }
    // 水面升起的青色光幕
    for (let i = 0; i < 18; i++) { const a = (i / 17 - .5) * 1.7, x = px + a * rx, y = py - ry * .25 + Math.sin(i * 2.4) * ry * .3, h = A * (.07 + .05 * Math.sin(t * 1.3 + i * 1.9)), w = rx * .045; const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(70,240,235,0)'); g.addColorStop(1, 'rgba(70,240,235,.5)'); c.globalAlpha = .65 + .35 * Math.sin(t * 2 + i); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); }
    for (let i = 0; i < 3; i++) { const k = (t * .22 + i / 3) % 1; c.globalAlpha = .5 * (1 - k); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(L.hx, L.gy + 3, L.hw * (.4 + k * .6), ry * (.3 + k * .6), 0, 0, TAU); c.stroke(); }
    // 建筑的底光
    for (const k in L.b) { const b = L.b[k], on = UI.hov === k, r = b.h * (on ? .95 : .8); c.globalAlpha = (on ? .55 : .32) + .08 * Math.sin(t * 1.7 + b.x); c.drawImage(glow(this.COL[k]), b.x - r, b.y - b.h * .5 - r, r * 2, r * 2); }
    c.globalAlpha = .5; c.drawImage(glow('#bfe9ff'), L.hx - L.hw * .9, L.gy - L.hw * .75, L.hw * 1.8, L.hw * 1.1);
    c.restore(); c.globalAlpha = 1;
  },
  // 英雄前面的萤火
  front(c) { const t = W.rt || 0; c.save(); c.globalCompositeOperation = 'lighter'; const K = ['#7df3ff', '#c9d8ff', '#b88bff']; motes.forEach((m, i) => { let y = (m.y - t * .02 * m.z) % 1; if (y < 0) y += 1; const x = (m.x + Math.sin(t * .4 + m.p) * .03) * VW, r = 5 * m.z; c.globalAlpha = .35 + .35 * Math.sin(t * 2 + m.p); c.drawImage(glow(K[i % 3]), x - r, y * VH - r, r * 2, r * 2); }); c.restore(); c.globalAlpha = 1; },
  // 建筑本体：200×200，底座在 y=190
  icon(k, cv2) {
    const c = cv2, g = c.getContext('2d'), col = this.COL[k]; c.width = c.height = 480; g.scale(2.4, 2.4); g.lineJoin = g.lineCap = 'round';
    const P = (pts, fill = 1, w = 2.2) => { g.beginPath(); pts.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(...p) : g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); if (fill) { const f = g.createLinearGradient(0, 20, 0, 190); f.addColorStop(0, '#131029'); f.addColorStop(1, '#080612'); g.fillStyle = f; g.fill(); } N(w); };
    const N = w => { g.save(); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 16; g.lineWidth = w; g.globalAlpha = .85; g.stroke(); g.shadowBlur = 0; g.globalAlpha = .55; g.strokeStyle = '#fff'; g.lineWidth = w * .35; g.stroke(); g.restore(); };
    const M = pts => { P(pts); P(pts.map(p => p.map((v, i) => i % 2 ? v : 200 - v))); }, ln = (...a) => { g.beginPath(); a.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); N(1.8); };
    const fire = (x, y, s) => { g.save(); g.shadowColor = col; g.shadowBlur = 20; at2(g, x, y, 0, s, () => SHAPE.flame(g, col)); g.globalAlpha = .75; at2(g, x, y, 0, s * .55, () => SHAPE.flame(g, '#fff')); g.restore(); };
    let ex = 100, ey = 92;
    if (k === 'hero') { ey = 74;
      P([[46, 190], [52, 176], [148, 176], [154, 190]]); P([[62, 176], [66, 164], [134, 164], [138, 176]]); P([[74, 164], [80, 92], [120, 92], [126, 164]]);
      for (const y of [112, 126, 140, 153]) { ln([94, y], [106, y]); ln([100, y - 5], [100, y + 4]); if (y % 4) ln([92, y - 5], [92, y + 3]); else ln([108, y - 5], [108, y + 3]); }
      M([[100, 104], [64, 100], [40, 78], [30, 90, 20, 84], [34, 74, 30, 60], [44, 66], [52, 46], [100, 34]]); M([[100, 40], [66, 46], [44, 34], [22, 44, 8, 34], [40, 28, 54, 20], [78, 26], [100, 6]]);
      for (const m of [-1, 1]) P([[100 + m * 64, 100], [100 + m * 58, 112], [100 + m * 64, 128], [100 + m * 70, 112]]); }
    if (k === 'stage') { ey = 112;
      P([[6, 190], [14, 168], [186, 168], [194, 190]]); P([[18, 168], [26, 150], [174, 150], [182, 168]]);
      for (const m of [-1, 1]) { const x = 100 + m * 68, q = d => x + d * m; P([[q(-13), 150], [q(-9), 88], [q(-16), 80], [q(16), 80], [q(9), 88], [q(13), 150]]); P([[x, 78], [q(-9), 60], [x, 34], [q(9), 60]], 1, 2.6); g.save(); g.fillStyle = col; g.globalAlpha = .45; g.beginPath(); g.moveTo(x, 74); g.lineTo(q(-6), 60); g.lineTo(x, 40); g.lineTo(q(6), 60); g.fill(); g.restore(); ln([q(0), 98], [q(0), 140]);
        g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 25 * 7.6, r = 1.2 + a * 1; g[i ? 'lineTo' : 'moveTo'](100 + m * 50 + Math.cos(a) * r * m, 160 + Math.sin(a) * r * .8); } N(1.6); ln([100 + m * 64, 160], [100 + m * 78, 160]); }
      P([[50, 150], [56, 84], [144, 84], [150, 150]]); P([[36, 86], [50, 70], [66, 72, 78, 56], [122, 56], [134, 72, 150, 70], [164, 86]]); ln([100 - 20, 179], [120, 179]); ln([40, 179], [62, 179]); ln([138, 179], [160, 179]);
      P([[76, 56], [82, 50], [118, 50], [124, 56]]); fire(100, 51, .78); }
    if (k === 'end') { ey = 96;
      P([[56, 190], [64, 174], [136, 174], [144, 190]]); P([[72, 174], [78, 150], [122, 150], [128, 174]]); P([[58, 150], [66, 138], [134, 138], [142, 150]]); ln([92, 162], [108, 162]); ln([100, 156], [100, 169]);
      M([[100, 140], [70, 136], [46, 116], [36, 84], [48, 60, 42, 42], [58, 58, 62, 74], [68, 60, 62, 40], [66, 32, 66, 24], [80, 44, 82, 62], [88, 40, 100, 8]]); M([[66, 138], [44, 138], [28, 122], [30, 104], [40, 122, 62, 128]]); fire(40, 42, .2); fire(160, 42, .2); }
    if (k === 'train') { ey = 100;
      P([[30, 190], [40, 172], [160, 172], [170, 190]]); for (const m of [-1, 1]) { const q = d => 100 + m * d; P([[q(62), 172], [q(66), 96], [q(60), 88], [q(82), 88], [q(78), 96], [q(82), 172]]); P([[q(71), 88], [q(64), 74], [q(71), 52], [q(78), 74]]); ln([q(72), 106], [q(72), 160]); }
      for (let i = 0; i < 11; i++) { const a = -Math.PI * (.02 + i * .096), x = Math.cos(a), y = Math.sin(a), n = i % 2 ? 70 : 84; P([[100 + x * 54 - y * 7, 102 + y * 54 + x * 7], [100 + x * n, 102 + y * n], [100 + x * 54 + y * 7, 102 + y * 54 - x * 7]]); }
      P(Array.from({ length: 49 }, (_, i) => [100 + Math.cos(i / 48 * TAU) * 57, 104 + Math.sin(i / 48 * TAU) * 57])); g.beginPath(); g.arc(100, 104, 45, 0, TAU); N(1.6); P([[66, 172], [74, 156], [126, 156], [134, 172]]); ln([86, 164], [114, 164]); }
    if (k === 'skin') { ey = 106;
      P([[22, 190], [32, 172], [168, 172], [178, 190]]); P([[44, 172], [52, 156], [148, 156], [156, 172]]); M([[78, 156], [36, 156], [14, 130], [22, 104], [8, 96, 4, 78], [30, 88, 38, 104], [34, 80, 22, 64], [50, 74, 58, 96], [66, 120]]);
      P([[56, 156], [44, 120, 56, 84], [74, 54, 100, 52], [126, 54, 144, 84], [156, 120, 144, 156]]); g.beginPath(); g.arc(100, 40, 24, .5, 5.2); g.arc(109, 33, 20, 4.9, .9, true); g.closePath(); g.fillStyle = '#131029'; g.fill(); N(2.4); ln([64, 164], [82, 164]); ln([118, 164], [136, 164]); }
    // 正中的徽记
    g.save(); g.fillStyle = '#0a0818'; g.beginPath(); g.arc(ex, ey, 31, 0, TAU); g.fill(); const f = g.createRadialGradient(ex, ey, 2, ex, ey, 31); f.addColorStop(0, col); f.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .6; g.fillStyle = f; g.fill(); g.globalAlpha = 1; g.shadowColor = col; g.shadowBlur = 22; g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.stroke(); g.stroke(); g.shadowBlur = 9; const w = '#fff';
    if (k === 'hero') { g.beginPath(); g.arc(ex, ey, 29, 0, TAU); g.clip(); at2(g, ex + 4, ey + 1, 0, .78, () => SHAPE.ninja(g, w, '#17301a', col)); } if (k === 'stage') at2(g, ex, ey + 1, 0, .5, () => SHAPE.sword(g, w)); if (k === 'end') at2(g, ex, ey, 0, .54, () => SHAPE.tiger(g, w, '#3a1060', '#3a1060'));
    if (k === 'train') for (const m of [-1, 1]) at2(g, ex, ey, m * .78, .5, () => SHAPE.sword(g, w)); if (k === 'skin') { g.fillStyle = w; g.beginPath(); g.arc(ex - 1, ey, 17, .7, 5.3); g.arc(ex + 7, ey - 4, 14, 4.9, 1.1, true); g.fill(); star4(g, ex + 9, ey - 4, 8, 0); g.fill(); }
    g.restore();
  }
};
function deadTree2(g, x, y, h) { g.save(); g.translate(x, y); g.scale(.4, .4); g.strokeStyle = g.fillStyle = '#0b0918'; g.lineCap = 'round'; deadTree(g, 0, h / .4, 23); g.restore(); }
