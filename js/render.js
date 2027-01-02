// 场景与绘制
const THEME = [
  // 宣纸底色加淡墨层次，三章分别是暖黄、冷灰、赭红
  { sky: ['#ecd3a8', '#f2dfbd', '#f7ead2', '#f3dfbd'], sun: '#d3694a', sunR: 50, sunY: 200, sx: .62, lay: ['#e3c9a0', '#cfae82', '#a88762'], gnd: ['#1a1310', '#0d0908'], dust: '#a88f6e', mote: '#8d7140', haze: '#f6e6c8' },
  { sky: ['#bccccf', '#cfdad9', '#e4e9e2', '#dce4dd'], sun: '#fbfaf2', sunR: 48, sunY: 235, sx: .32, lay: ['#b9c9ca', '#94aaae', '#6c868d'], gnd: ['#12181b', '#080b0d'], dust: '#90a5a8', mote: '#ffffff', haze: '#e6ece4' },
  { sky: ['#d9a183', '#e6b997', '#f1d3ae', '#ecba8c'], sun: '#b53a29', sunR: 66, sunY: 150, sx: .5, lay: ['#d8a283', '#bb785e', '#8c4f42'], gnd: ['#1a0e0c', '#0c0605'], dust: '#a5644c', mote: '#bd3f27', haze: '#f0cba4' }
];
const TW = 1400;
let SAFE = { l: 0, r: 0, t: 0, b: 0 }, SHORT = false, quality = 1, cv, cx, VW = 0, VH = 0, DPR = 1, SC = 1, GY = 0, bgc = {}, motes = [], showBones = false;
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const glowC = {};
function glow(col) { if (glowC[col]) return glowC[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, col); r.addColorStop(1, (col[7] ? col.slice(0, 7) : col) + (col[0] === '#' ? '00' : '')); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glowC[col] = c; }

function layer(theme, n, k) {
  const key = theme + '_' + n; if (bgc[key]) return bgc[key];
  const T = THEME[theme], H = 520, c = document.createElement('canvas'); c.width = TW * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.translate(0, H);
  const R = rng(97 + theme * 31 + n * 7), rr = (a, b) => a + R() * (b - a), col = T.lay[n]; g.fillStyle = col; g.strokeStyle = col;
  const w3 = fn => { for (const o of [-TW, 0, TW]) { g.save(); g.translate(o, 0); fn(); g.restore(); } };
  const hill = (b, hs, sharp) => { g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= TW; x += 5) { let y = b; hs.forEach(([m, a, p]) => { const v = Math.sin(x / TW * TAU * m + p); y += a * (sharp ? 1 - Math.abs(v) * 1.6 : v); }); g.lineTo(x, -Math.max(4, y)); } g.lineTo(TW, 0); g.fill(); };
  if (T.sc) drawScene(T.sc, g, n, rr, w3, hill);
  else if (theme === 0) {
    if (n === 0) hill(120, [[2, 60, 1], [5, 26, 2], [11, 8, 0]], 1);
    if (n === 1) { hill(50, [[3, 20, 1], [7, 8, 2]]); for (let i = 0; i < 7; i++) { const x = rr(0, TW), h = rr(70, 120); w3(() => pagoda(g, x, -40, h)); } }
    if (n >= 1) for (let i = 0; i < (n === 1 ? 26 : 17); i++) { const x = rr(0, TW), h = rr(260, 500), t = n === 1 ? rr(3, 6) : rr(7, 13), l = rr(-26, 26), s = [...Array(9)].map(() => [rr(.35, .98), R() > .5 ? 1 : -1, rr(.7, 1.3)]); w3(() => bamboo(g, x, h, t, l, s)); }
    if (n === 2) hill(14, [[6, 6, 1], [17, 3, 2]]);
  } else if (theme === 1) {
    if (n === 0) hill(110, [[2, 50, .4], [3, 46, 2], [9, 12, 0]], 1);
    if (n === 1) { hill(46, [[3, 14, 1]]); for (let i = 0; i < 9; i++) { const x = i * 155 + rr(0, 60), h = rr(90, 230), w = rr(44, 80); w3(() => tower(g, x, h, w, i)); } }
    if (n === 2) { for (let i = 0; i < 5; i++) { const x = i * 280 + rr(0, 70), h = rr(150, 290); w3(() => i % 2 ? deadTree(g, x, h, 97 + i) : gate(g, x, h * .8)); } hill(16, [[5, 7, 1], [13, 4, 2]]); }
  } else {
    if (n === 0) hill(130, [[3, 90, .7], [7, 40, 2], [13, 14, 0]], 1);
    if (n === 1) { hill(60, [[4, 50, 1], [9, 26, .5]], 1); for (let i = 0; i < 12; i++) { const x = rr(0, TW), h = rr(120, 300), w = rr(20, 46), l = rr(-30, 30); w3(() => { g.beginPath(); g.moveTo(x - w, 0); g.lineTo(x + l, -h); g.lineTo(x + w, 0); g.fill(); }); } }
    if (n === 2) { for (let i = 0; i < 6; i++) { const x = i * 233 + rr(0, 60), h = rr(130, 260); w3(() => { for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x - 26 + q * 14, 0); g.quadraticCurveTo(x - 50 + q * 30, -h * .6, x - 30 + q * 26, -h * (1 - q * .17)); g.quadraticCurveTo(x - 20 + q * 22, -h * .4, x - 8 + q * 14, 0); g.fill(); } }); } for (let i = 0; i < 4; i++) { const x = 100 + i * 350; w3(() => { g.lineWidth = 5; g.setLineDash([11, 6]); g.beginPath(); g.moveTo(x, -520); g.quadraticCurveTo(x + 20, -380, x + 160, -520); g.stroke(); g.setLineDash([]); }); } hill(14, [[7, 8, 1], [19, 4, 2]]); }
  }
  // 底部雾气
  g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, -(260 - n * 50), 0, 0); f.addColorStop(0, T.haze + '00'); f.addColorStop(1, T.haze); g.globalAlpha = [.75, .5, .16][n]; g.fillStyle = f; g.fillRect(0, -H, TW, H);
  const ks = Object.keys(bgc); if (ks.length > 8) for (const q of ks) if (!q.startsWith(theme + '_')) delete bgc[q]; // 二十多章的背景不全留在内存里
  return bgc[key] = c;
}
// 宣纸纤维
let paperP; function paper(c) { if (paperP) return paperP; const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), R = rng(77); for (let i = 0; i < 900; i++) { g.fillStyle = R() > .5 ? 'rgba(120,80,40,.05)' : 'rgba(255,255,255,.1)'; g.fillRect(R() * 256, R() * 256, 1 + R() * 2, 1 + R() * 2); } for (let i = 0; i < 46; i++) { const x = R() * 240 + 8, y = R() * 240 + 8, a = R() * 6; g.strokeStyle = R() > .4 ? 'rgba(125,85,45,.11)' : 'rgba(255,255,255,.22)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a + .7) * 11, y + Math.sin(a + .7) * 11); g.stroke(); } return paperP = c.createPattern(t, 'repeat'); }
function bamboo(g, x, h, t, l, s) { g.lineWidth = t; const seg = 7; for (let i = 0; i < seg; i++) { const a = i / seg, b = (i + 1) / seg - .008; g.beginPath(); g.moveTo(x + l * a * a, -h * a); g.lineTo(x + l * b * b, -h * b); g.stroke(); } for (const [u, d, z] of s) { const px = x + l * u * u, py = -h * u; for (let i = 0; i < 4; i++) { const a = -.5 + i * .42, L = (18 + i * 5) * z * (t / 8 + .5); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + d * L * .6 * Math.cos(a) - 3, py + L * .5 * Math.sin(a) - 5, px + d * L * Math.cos(a), py + L * Math.sin(a)); g.quadraticCurveTo(px + d * L * .5 * Math.cos(a), py + L * .5 * Math.sin(a) + 4, px, py); g.fill(); } } }
function pagoda(g, x, y, h) { const n = 4; for (let i = 0; i < n; i++) { const w = (30 - i * 5) * h / 90, yy = y - i * h / n; g.fillRect(x - w * .6, yy - h / n, w * 1.2, h / n); g.beginPath(); g.moveTo(x - w * 1.35, yy - h / n + 5); g.quadraticCurveTo(x - w * .6, yy - h / n - 2, x - w * .3, yy - h / n - 9); g.lineTo(x + w * .3, yy - h / n - 9); g.quadraticCurveTo(x + w * .6, yy - h / n - 2, x + w * 1.35, yy - h / n + 5); g.fill(); } g.fillRect(x - 1.5, y - h - 26, 3, 24); }
function tower(g, x, h, w, i) { g.fillRect(x - w / 2, -h, w, h); for (let k = 0; k < 4; k++) if ((i + k) % 4) g.fillRect(x - w / 2 - 4 + k * (w + 8) / 4, -h - 11, (w + 8) / 7, 13); if (i % 3 === 0) { g.beginPath(); g.moveTo(x - w / 2 - 8, -h - 8); g.lineTo(x, -h - 62); g.lineTo(x + w / 2 + 8, -h - 8); g.fill(); } g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .55; g.fillRect(x - 5, -h + 26, 9, 17); g.fillRect(x + 8, -h * .55, 7, 14); g.restore(); }
function gate(g, x, h) { g.fillRect(x - 62, -h, 15, h); g.fillRect(x + 47, -h * .94, 15, h); g.fillRect(x - 74, -h * .8, 148, 11); g.beginPath(); g.moveTo(x - 98, -h - 2); g.quadraticCurveTo(x, -h + 14, x + 92, -h - 10); g.lineTo(x + 84, -h + 9); g.quadraticCurveTo(x, -h + 30, x - 86, -h + 15); g.fill(); g.fillRect(x - 1, -h * .8, 2, 34); g.fillRect(x - 8, -h * .8 + 30, 16, 20); }
function deadTree(g, x, h, seed) { const R = rng(seed); const br = (x, y, a, l, w) => { const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (w > 1.3) { br(nx, ny, a - .2 - R() * .5, l * .74, w * .66); br(nx, ny, a + .15 + R() * .6, l * .7, w * .62); } }; br(x, 0, -1.5, h * .33, 13); }

// 刘海、圆角和底部横条占掉的边距，由浏览器告诉我们
function readSafe() { let e = document.getElementById('safe'); if (!e) { e = document.createElement('div'); e.id = 'safe'; document.body.appendChild(e); } const s = getComputedStyle(e), n = k => parseFloat(s[k]) || 0; SAFE = { l: n('paddingLeft'), r: n('paddingRight'), t: n('paddingTop'), b: n('paddingBottom') }; }
function resize() {
  readSafe();
  const r = cv.getBoundingClientRect(); VW = r.width || innerWidth; VH = r.height || innerHeight; DPR = Math.max(.75, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (VW * VH))) * quality); // 大屏限制总像素，卡顿时再降
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); const old = SC; SC = Math.min(VW / 400, VH / 330); SHORT = VW > VH && VH <= 480; /* 手机横屏 */ GY = VH * (VH > VW ? .61 : SHORT ? .81 : .76); if (Math.abs(old - SC) > .25) bgc = {};
  document.documentElement.style.setProperty('--u', clamp(Math.min(VW / 390, VH / 340), .72, 1.25));
  motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.4, 1.4), p: rnd(TAU) }));
  applyKeys();
}

// 训练场头顶血条：离得近的几个各占一行
function barRow(f) { const R = []; for (const e of W.foes) { if (e.D.boss || e.D.post) continue; let r = 0; while (R.some(q => q.r === r && Math.abs(q.x - e.x) < 64)) r++; if (e === f) return r; R.push({ x: e.x, r }); } return 0; }
// 战斗镜头比场景近 13%，人物更大；主角跳得很高时自动拉远一点，头和刀尖不会被屏幕上沿裁掉
const ZOOM = 1.13; let zf = ZOOM;
function fitZoom() { const f = W.heroes[W.lead]; let top = 0; if (f && !f.dead && f.j.head) top = f.y + Math.max(-f.j.head.y + 26, -f.j.tip.y + 8) * f.s; const A = f && f.act, far = A && A.d.far && A.t > A.d.far[0] && A.t < A.d.far[1], to = far ? .74 : clamp(GY / SC / (top + 14), .86, SHORT ? 1.2 : ZOOM); zf += (to - zf) * (to < zf ? (far ? .1 : .22) : .07); return zf; }
function render() {
  const c = cx, T = THEME[W.theme], cam = W.cam; let z = SC * (W.mode === 'home' || W.mode === 'show' ? cam.z || 1 : fitZoom()); cam.vw = VW / z; z *= 1 + (W.punch || 0);
  let gy = GY, ox = VW / 2; if (W.mode === 'show' && VW > VH) ox = SHORT ? (SAFE.l + VW - document.querySelector('.scr:not([hidden]) .side')?.offsetWidth || VW * .52) / 2 : VW * .3; if (W.mode === 'show') gy = VW > VH ? VH * .78 : VH * .36; const lob = W.mode === 'home', hp = W.mode !== 'show' ? 0 : W.pg ? 1 : W.room ? 2 : 0, LL = lob ? Lobby.lay() : hp === 2 ? Lobby.layR() : hp ? Lobby.layH() : null; if (LL) { gy = LL.gy; if (hp) ox = LL.ox; }
  const sh = W.shake > .3 ? [rnd(-W.shake, W.shake) * .5, rnd(-W.shake, W.shake) * .5] : [0, 0]; sh[0] -= (W.kx || 0) * SC; sh[1] += (W.ky || 0) * SC;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (LL) Lobby.draw(c, hp); else {
  const sky = c.createLinearGradient(0, 0, 0, gy); T.sky.forEach((s, i) => sky.addColorStop([0, .35, .75, 1][i], s)); c.fillStyle = sky; c.fillRect(0, 0, VW, gy + 20); c.fillStyle = paper(c); c.fillRect(0, 0, VW, gy + 20);
  const sx = VW * T.sx - cam.x * .02 * z + 6, sy = gy - T.sunY * SC * (VH > VW ? 1.25 : .95), sr = T.sunR * SC;
  c.globalAlpha = .5; c.drawImage(glow(T.haze), sx - sr * 4, sy - sr * 4, sr * 8, sr * 8); c.globalAlpha = 1; c.fillStyle = T.sun; blob2(c, sx, sy, sr);
  if (T.ring) { c.strokeStyle = '#d8442c'; c.lineWidth = 3 * SC; c.globalAlpha = .75; c.beginPath(); c.arc(sx, sy, sr * 1.07, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  if (W.theme === 1 || T.moon) { c.globalAlpha = .1; c.fillStyle = '#2f7f86'; blob2(c, sx - sr * .3, sy - sr * .2, sr * .25); blob2(c, sx + sr * .35, sy + sr * .25, sr * .18); blob2(c, sx + sr * .2, sy - sr * .45, sr * .12); c.globalAlpha = 1; }
  if (T.bolt && RM === 1) { const t = W.rt || 0, q = t % 7; if (q < .22) { const R = rng(7 + (t / 7 | 0) * 13), bx = VW * (.15 + R() * .7); c.globalAlpha = 1 - q / .22; c.strokeStyle = '#fffdf0'; c.lineWidth = 2.4 * SC; c.beginPath(); let x = bx; c.moveTo(x, 0); for (let y = 0; y < gy * .7; y += gy * .09) { x += (R() - .5) * 46 * SC; c.lineTo(x, y); } c.stroke(); c.globalAlpha = 1; } }
  const k = Math.min(SC * DPR, 1.6);
  [.12, .3, .58].forEach((q, n) => { const im = layer(W.theme, n, k), w = TW * SC, h = 520 * SC; let x = -((cam.x * q * z + n * 311 * SC) % w); if (x > 0) x -= w; for (; x < VW; x += w) c.drawImage(im, x, gy - h + 2, w + .5, h); });
  // 地面
  const gg = c.createLinearGradient(0, gy, 0, VH); gg.addColorStop(0, T.gnd[0]); gg.addColorStop(1, T.gnd[1]); c.fillStyle = gg; c.fillRect(0, gy + sh[1] * 0, VW, VH - gy + 2);
  }
  c.save(); c.lineJoin = 'round'; c.translate(ox + sh[0], gy + sh[1]); c.scale(z, z); c.translate(-cam.x, 0);
  if (LL) for (const f of W.heroes.concat(W.foes)) Lobby.feet(c, f.x, 0, 15 * f.s); else grass(c, T, cam, z, 0);
  if (W.dark > 0) { c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0); if (W.gray > 0) { c.globalCompositeOperation = 'saturation'; c.globalAlpha = W.gray; c.fillStyle = '#777'; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = Math.min(.62, W.dark * 1.4) + .14 * (W.gray || 0); c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH); c.restore(); }
  for (const s of W.zones) drawZone(c, s);
  const all = W.heroes.concat(W.foes).filter(f => !f.dead); all.sort((a, b) => (a.D.boss ? -9 : 0) - (b.D.boss ? -9 : 0) || (a === W.heroes[W.lead] ? 1 : 0) - (b === W.heroes[W.lead] ? 1 : 0) || a.lane - b.lane);
  for (const p of W.parts) if (p.k === 'ghost' || p.k === 'crack' || p.back) drawPart(c, p);
  if (W.gray > .02) whiten(c, all, W.gray); else for (const f of all) drawFighter(c, f);
  for (const s of W.shots) drawShot(c, s);
  for (const p of W.parts) if (p.k !== 'ghost' && p.k !== 'crack' && p.k !== 'text' && !p.back) drawPart(c, p);
  if (!LL) grass(c, T, cam, z, 1);
  for (const p of W.parts) if (p.k === 'text') drawPart(c, p);
  if (W.net) Net.draw(c); else if (hp === 2) Net.seat(c);
  c.restore();
  // 飘落物：竹叶 / 雪 / 火星
  if (LL) Lobby.front(c); else { c.fillStyle = T.mote; for (const m of motes) { const t = W.rt || 0, up = W.theme === 2 || T.up ? -1 : T.mk === 'rain' ? 16 : 1; let y = (m.y + up * t * .045 * m.z) % 1; if (y < 0) y += 1; let x = (m.x - t * .03 * m.z - cam.x * .0006 * m.z + Math.sin(t + m.p) * .02) % 1; if (x < 0) x += 1; c.globalAlpha = .75; c.save(); c.translate(x * VW, y * gy); if (T.mk === 'rain') c.fillRect(0, 0, 1.3, 15 * m.z); else if (W.theme === 0 || T.mk === 'leaf') { c.rotate(Math.sin(t * 1.6 + m.p) + m.p); c.beginPath(); c.ellipse(0, 0, 6 * m.z, 1.7 * m.z, 0, 0, TAU); c.fill(); } else blob2(c, 0, 0, (W.theme === 1 || T.mk === 'dot' ? 2 : 1.6) * m.z); c.restore(); } c.globalAlpha = 1; }
  if (W.flash > 0) { c.globalAlpha = Math.min(.8, W.flash); c.fillStyle = W.fcol; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  const l = W.heroes[W.lead]; if (W.mode !== 'home' && W.mode !== 'show' && l && l.hp < l.mhp * .3 && !l.dead) { const v = c.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .4, VW / 2, VH / 2, Math.max(VW, VH) * .65); v.addColorStop(0, 'transparent'); v.addColorStop(1, `rgba(200,0,10,${.3 + .15 * Math.sin(W.rt * 6)})`); c.fillStyle = v; c.fillRect(0, 0, VW, VH); }
  if (W.hurt > .02) { const v = c.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .42, VW / 2, VH / 2, Math.hypot(VW, VH) * .56); v.addColorStop(0, '#8c0f0c00'); v.addColorStop(1, '#8c0f0c'); c.globalAlpha = Math.min(.6, W.hurt * .6); c.fillStyle = v; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  if (W.banner) drawBanner(c, W.banner, gy);
}
// 天地失色的那一刻，所有人反白：先画到另一张画布，再盖一层纸白
let whiteC = null;
function whiten(c, all, k) {
  const s = c.canvas, d = whiteC || (whiteC = document.createElement('canvas')), g = d.getContext('2d'); if (d.width !== s.width || d.height !== s.height) { d.width = s.width; d.height = s.height; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, d.width, d.height); }
  g.save(); g.setTransform(c.getTransform()); g.lineJoin = 'round'; for (const f of all) drawFighter(g, f); g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .84 * k; g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, d.width, d.height); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(d, 0, 0); c.restore();
}
function drawBanner(c, b, gy) {
  const a = clamp(Math.min(b.t * 7, (1.7 - b.t) * 3), 0, 1), y = b.up ? Math.max(104, gy * .3) : Math.max(120, gy * .46) + (VH > VW && VW < 500 ? Math.max(0, 242 - gy * .46) : 0), s = Math.min(58, VW * .13) * (b.up ? .74 : 1); c.save(); c.globalAlpha = a; c.translate(VW / 2 + (1 - a) * 60, y);
  c.fillStyle = 'rgba(8,4,8,.82)'; c.beginPath(); const w = Math.min(VW * .48, 60 + b.txt.length * s * .62); c.moveTo(-w, -s * .5); c.quadraticCurveTo(0, -s * .8, w * .94, -s * .64); c.lineTo(w, -s * .2); c.lineTo(w * .9, s * .5); c.quadraticCurveTo(0, s * .68, -w * .93, s * .58); c.fill();
  c.font = `${s}px "Ma Shan Zheng","STXingkai","Kaiti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = b.col; c.fillText(b.txt, 0, 2); c.restore();
}
function grass(c, T, cam, z, front) {
  const a = cam.x - cam.vw * .75, b = cam.x + cam.vw * .75; c.fillStyle = T.gnd[0]; c.beginPath(); const st = front ? 23 : 9;
  for (let i = Math.floor(a / st); i * st < b; i++) { const r = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, r2 = (r * 97) % 1, x = i * st + r * 8, b0 = front ? 6 : 2, h = front ? r2 * 7 - 1 : 3 + r2 * 10, l = (r - .5) * 9 + Math.sin((W.rt || 0) * 1.7 + i) * 1.6; if (W.theme === 2 && r > .5) continue; c.moveTo(x - 1.8, b0); c.quadraticCurveTo(x, -h * .5, x + l, -h); c.quadraticCurveTo(x + 2, -h * .4, x + 2, b0); } c.fill();
  if (!front) { c.fillStyle = T.lay[1]; c.globalAlpha = .55; c.fillRect(a, 0, b - a, 1.1); c.globalAlpha = 1; }
}
function drawZone(c, z) {
  const u = clamp(1 - z.t / (z.t0 || z.t || 1), 0, 1), col = z.team ? '#ff3020' : z.src.look.shade ? z.src.look.col : '#b07bff';
  c.save(); c.translate(z.x, 5); c.scale(1, .17); c.globalAlpha = .28; c.fillStyle = col; c.beginPath(); c.arc(0, 0, z.w, 0, TAU); c.fill(); c.globalAlpha = .6; c.beginPath(); c.arc(0, 0, z.w * u, 0, TAU); c.fill(); c.globalAlpha = .95; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, z.w, 0, TAU); c.stroke(); c.restore();
  if (z.kind === 'rock' || z.kind === 'meteor') { const y = -z.t * 700; if (y > -700) { if (z.kind === 'meteor') c.drawImage(glow(z.col || '#ff6a1f'), z.x - 50, y - 80, 100, 110); c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + z.t * 3; c.lineTo(z.x + Math.cos(a) * (18 + i % 3 * 5), y - 18 + Math.sin(a) * (18 + i % 2 * 6)); } c.fill(); } }
  if (z.kind === 'clone') { c.save(); c.translate(z.x, 0); c.scale(z.dir, 1); if (z.src.look.shade) { const s = z.src.s; c.scale(s, s); shadeClone(c, z, u); c.restore(); return; } const p = sample(C.seal, 1, {}), j = solve(p, 27, {}, boneOf(HERO.ye.look)); c.globalAlpha = .6 + .4 * Math.sin(z.t * 60); drawBody(c, j, p, HERO.ye.look, { solid: '#b07bff' }); c.restore(); }
}
function drawFighter(c, f) {
  const lead = W.heroes[W.lead] === f, D = f.D, V = f.act && f.act.d.vanish; if (V && f.act.t > V[0] && f.act.t < V[1]) return;
  const jx = f.jit > 0 ? (Math.floor((W.rt || 0) * 50) % 2 ? 1 : -1) * Math.min(1, f.jit * 9) * (D.boss ? 2.2 : 3.4) : 0;
  c.globalAlpha = .35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(f.x, 3, 20 * f.s * (1 - Math.min(.6, f.y / 260)), 4, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  if (lead && W.mode !== 'home' && W.mode !== 'show') { c.strokeStyle = f.look.col; c.lineWidth = 2; c.globalAlpha = .9; c.beginPath(); c.ellipse(f.x, 4, 26, 5.5, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  c.save(); if (f.spawn > 0) { c.beginPath(); c.rect(f.x - 150, -500, 300, 502); c.clip(); }
  if (f.spawn <= 0) drawCloth(c, f);
  const rise = f.spawn > 0 ? f.spawn / (D.boss ? 1.1 : .65) * 95 * f.s : 0; c.translate(f.x + jx, -f.y + rise);
  const A = f.act, blink = f.inv > 0 && !A && !(f.dashT > 0) && !f.team && Math.sin(W.rt * 50) > .3; if (blink) c.globalAlpha = .55;
  c.scale(f.dir * f.s * (1 - (f.sq || 0) * .6), f.s * (1 + (f.sq || 0)));
  if (f.look.ling) shengBack(c, f);
  // 大招和忍者的招式：本体外面描一圈浅色边，和残影、暗下来的背景分开
  if (!f.team && A && A.sk && (A.d.ult || f.h === 'ye')) { const a0 = c.globalAlpha, q = pale(f.look.col), e = f.look.shade || f.look.blaze || f.look.dragon || f.look.phx ? .9 : 1.7; c.globalAlpha = f.look.shade || f.look.blaze || f.look.dragon || f.look.phx ? .6 : .9; /* 夜刃皮肤描边收细，不盖住衣服 */ for (const [x, y] of [[e, 0], [-e, 0], [0, Math.min(e, 1.5)], [0, -e]]) { c.save(); c.translate(x, y); drawBody(c, f.j, f.dp || f.cur, f.look, { solid: q }); c.restore(); } c.globalAlpha = a0; }
  if (D.post) drawPost(c, f); else if (D.fly) drawCrow(c, f); else drawBody(c, f.j, f.dp || f.cur, f.look, { solid: f.flash > .04 ? (f.team ? '#fff' : '#b3261a') : null, ink: f.slowT > 0 && f.team ? '#14506b' : null, sway: f.sway, lit: f.look.blaze ? blazeLit(f) : 0, bones: (showBones && W.mode === 'show' && !f.team) || (W.mode === 'train' && TR.bones) });
  if (f.look.ling) shengFront(c, f);
  // 脚掌踩实的地方压一道浅色的地面线，黑脚和黑地才分得开
  if (!D.post && !D.fly && f.y < 2 && f.spawn <= 0) { c.fillStyle = W.mode === 'home' || W.pg || W.room ? '#050b0e' : THEME[W.theme].lay[0]; for (const n of ['fF', 'fB']) { const q = f.j[n], k = clamp(1 + q.y / 5, 0, 1); if (k > 0) { c.globalAlpha = .95 * k; c.beginPath(); c.ellipse(q.x + 2.6, 2.5, 9.5 * k, 1.25, 0, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
  c.restore();
  // 天罚减速：脚踝缠着两圈金墨
  if (f.mslow > W.t && f.y < 4 && !(f.downT > 0)) { c.save(); c.translate(f.x, 0); c.globalAlpha = Math.min(1, (f.mslow - W.t) * 5); for (let i = 0; i < 2; i++) { const a = W.t * (i ? -3.4 : 4) + i * 2, r = (19 - i * 4) * f.s; brush(c, arcPts(0, -3 - i * 9 * f.s, r, r * .26, a, a + 3.9, 18), 3 - i * .6, i ? '#ffe29a' : '#dc9a26', i + 2, { dry: 1, peak: 1 }); } c.restore(); }
  // 武器拖尾：直接取刀尖与刀身的运动轨迹
  drawTrail(c, f, smoothTrail(f.trail));
  const top = -f.y - 92 * (f.look.h || 1) * f.s + rise;
  if (A && A.d.tele && A.t < A.d.tele && f.team) { const q = A.t / A.d.tele, r = 15 * f.s * (1 - q * .4) + 8; c.drawImage(glow('#ff2a1a'), f.x + f.dir * f.s * f.j.head.x - r, -f.y + f.s * f.j.head.y - r, r * 2, r * 2); c.fillStyle = '#ff4a30'; c.font = `900 ${18 * Math.sqrt(f.s)}px sans-serif`; c.textAlign = 'center'; c.fillText('!', f.x, top - 12); }
  if (f.stunT > 0) for (let i = 0; i < 3; i++) { const a = W.t * 6 + i * 2.1; c.fillStyle = '#ffd34a'; star(c, f.x + Math.cos(a) * 15 * f.s, top + Math.sin(a) * 4, 4.5); }
  if (f.team && !D.boss && f.hpShow > 0 && W.mode !== 'show' && W.mode !== 'train') { const w = 30 * f.s; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(f.x - w / 2 - 1, top - 9, w + 2, 5); c.fillStyle = '#fff3d6'; c.fillRect(f.x - w / 2, top - 8, w * clamp((f.hl || f.hp) / f.mhp, 0, 1), 3); c.fillStyle = D.elite ? '#ffab2e' : '#ff4a36'; c.fillRect(f.x - w / 2, top - 8, w * f.hp / f.mhp, 3); }
  // 训练场：除了木桩和 Boss（Boss 的血条在屏幕上方），头顶一直显示血条和血量
  if (f.team && W.mode === 'train' && !D.post && !D.boss && f.spawn <= 0) { const w = 40 * Math.sqrt(f.s), up = barRow(f), y = top - 11 - up * 19, /* 站得近时往上错开，不叠在一起 */ s = `${short(f.hp)}/${short(f.mhp)}`; c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(f.x - w / 2 - 1, y - 1, w + 2, 6); c.fillStyle = '#fff3d6'; c.fillRect(f.x - w / 2, y, w * clamp((f.hl || f.hp) / f.mhp, 0, 1), 4); c.fillStyle = D.elite ? '#ffab2e' : '#ff4a36'; c.fillRect(f.x - w / 2, y, w * f.hp / f.mhp, 4); c.font = '700 10px "Helvetica Neue",Arial,sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,248,230,.92)'; c.strokeText(s, f.x, y - 4); c.fillStyle = '#1a1310'; c.fillText(s, f.x, y - 4); }
  if (!f.team && !lead && W.mode !== 'home' && W.mode !== 'show') { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(f.x - 15, top - 4, 30, 4); c.fillStyle = f.look.col; c.fillRect(f.x - 14, top - 3, 28 * f.hp / f.mhp, 2); }
  if (lead && W.mode !== 'home' && W.mode !== 'show') { c.fillStyle = f.look.col; c.beginPath(); const y = top - 4 + Math.sin(W.rt * 5) * 2; c.moveTo(f.x - 6, y - 7); c.lineTo(f.x + 6, y - 7); c.lineTo(f.x, y + 1); c.fill(); }
}
// 剑气像一笔飞白：外缘一道细亮线，里面几根长短不一的笔丝，不再是整片扇形
const STRAND = [[.03, 1, 2.6, .6], [.13, .82, 1.9, .34], [.22, .6, 1.4, .26], [.34, .72, 1, .18], [.47, .42, .8, .14]];
function drawTrail(c, f, t) {
  const n = t.length; if (n < 3 || f.dp) return; const sk = f.act && f.act.sk; c.save();
  const line = (off, from, w, a, col) => { // 两头尖、中间略宽的笔丝
    const s = Math.floor(n * (1 - from)), L = [], R = []; if (n - s < 3) return;
    for (let i = s; i < n; i++) { const u = (i - s) / (n - 1 - s), q = t[i], x = lerp(q[0], q[2], off), y = lerp(q[1], q[3], off), dx = q[2] - q[0], dy = q[3] - q[1], d = Math.hypot(dx, dy) || 1, h = w * f.s * Math.pow(u, 1.3) * Math.sqrt(Math.min(1, (1 - u) * 6 + .08)); L.push([x - dx / d * h, y - dy / d * h]); R.push([x + dx / d * h, y + dy / d * h]); }
    c.globalAlpha = a; c.fillStyle = col; c.beginPath(); for (const q of L) c.lineTo(q[0], -q[1]); for (const q of R.reverse()) c.lineTo(q[0], -q[1]); c.fill(); };
  // 无尘的剑光：一道干净的白青细弧，不铺宽墨
  if (f.look.clean) { const p = { tm: f.look.fxs }; line(.16, .92, sk ? 9 : 6.5, sk ? .6 : .32, sk ? tc(p, '#1d5551') : tc(p, '#3d5c66')); line(.1, .86, sk ? 6.5 : 4.6, .85, sk ? tc(p, '#4fb9ad') : tc(p, '#a4dcdc')); line(.05, .8, sk ? 3 : 2.1, 1, '#ffffff'); c.restore(); return; }
  if (f.look.ling) { shengTrail(line, f, sk); c.restore(); return; } // 剑圣：银白剑光，附魔后换成橙金
  if (f.look.mail) { line(.24, .96, sk ? 18 : 12, sk ? .5 : .34, INK); line(.14, .92, sk ? 12 : 8, .85, GEN.br); line(.1, .88, sk ? 7.5 : 5, .95, GEN.gd); line(.04, .8, sk ? 2.4 : 1.7, 1, '#fff2c8'); c.restore(); return; } // 镇岳将军：暗金剑光
  if (f.look.shade) { const K = PAL[f.look.shade], r = f.look.shade === 'oni'; line(r ? .3 : .2, .95, sk ? 11 : 7.5, sk ? .5 : .36, K.ink); line(.12, r ? .8 : .92, sk ? 7.5 : r ? 4.2 : 5, .85, K.vio); line(.06, r ? .74 : .86, sk ? 3.6 : 2.5, 1, r ? '#ffffff' : K.hi); line(.03, .7, 1.1, 1, '#ffffff'); c.restore(); return; } // 幽影罗刹：细长银紫弧光；绯影鬼面：红白短弧，外面一道淡墨
  if (f.look.blaze) { blazeTrail(line, sk); c.restore(); return; } // 炎虎武尊：橙金火痕
  if (!f.team) { line(.2, .95, sk ? 15 : 8, sk ? .5 : .26, INK); line(.13, .9, sk ? 10 : 5, sk ? .75 : .5, f.look.col); } // 先铺一层宽墨，再压一层英雄色
  line(.1, .9, 3.4, .16, INK); for (const [o, fr, w, a] of STRAND) line(o, fr, w, a, f.look.col); line(.02, .7, .8, .9, '#fff6df'); c.restore();
}
// 轨迹点做 Catmull-Rom 插值，刀光才是圆弧；同时不让刀光画进地里
function smoothTrail(t) {
  if (t.length < 3) return t; const out = [], n = t.length, g = i => t[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); for (let k = 0; k < 2; k++) { const u = k / 2, q = [0, 1, 2, 3].map(m => .5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u * u * u)); q[1] = Math.max(1, q[1]); q[3] = Math.max(1, q[3]); out.push(q); } }
  return out;
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); }
// 木桩：缠绳的立柱加两根横木，挨打会摇
function drawPost(c, f) {
  const k = f.flash > .04 ? '#fff' : INK; c.save(); c.rotate((f.pa || 0) * f.dir); c.fillStyle = k; c.strokeStyle = f.look.rim; c.lineWidth = 1.4; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-7, 0); c.lineTo(-6.4, -74); c.quadraticCurveTo(0, -81, 6.4, -74); c.lineTo(7, 0); c.closePath(); c.moveTo(-3, -58); c.lineTo(25, -63); c.lineTo(25.5, -58.6); c.lineTo(-3, -52); c.closePath(); c.moveTo(-3, -40); c.lineTo(20, -40); c.lineTo(20, -35.4); c.lineTo(-3, -34.5); c.closePath(); c.moveTo(3, -49); c.lineTo(-20, -52); c.lineTo(-20, -47.6); c.lineTo(3, -44); c.closePath(); c.stroke(); c.fill();
  if (k === INK) { c.strokeStyle = f.look.col; c.lineWidth = 1.5; c.beginPath(); for (const y of [-71, -68.4, -65.8, -25, -22.4, -19.8]) { c.moveTo(-6.6, y + 1); c.lineTo(6.6, y - 1); } c.stroke(); }
  c.restore(); c.fillStyle = INK; poly(c, -15, 0, -10, -6, 10, -6, 15, 0);
}
function drawCrow(c, f) { const w = Math.sin(f.at * (f.sw ? 4 : 13)) * (f.air ? .2 : 1); c.fillStyle = f.flash > .04 ? '#fff' : INK; c.strokeStyle = f.look.rim; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -30, 17, 8, .15, 0, TAU); c.moveTo(18, -38); c.arc(15, -37, 7.5, 0, TAU); c.stroke(); c.fill(); poly(c, 20, -40, 32, -35, 20, -33); poly(c, -12, -32, -34, -24, -30, -32, -34, -38); for (const s of [1, .7]) { c.beginPath(); c.moveTo(8, -33); c.quadraticCurveTo(-4, -44 - w * 34 * s, -34 * s, -38 - w * 44 * s); c.lineTo(-25 * s, -32 - w * 25 * s); c.lineTo(-26 * s, -27 - w * 17 * s); c.lineTo(-12, -27 - w * 8); c.fill(); } c.fillStyle = f.look.eye; blob2(c, 17, -39, 2.2); }
function drawShot(c, s) {
  c.save(); c.translate(s.x, -s.y); const a = Math.atan2(-s.vy, s.vx);
  if (s.src.look && s.src.look.phx && (s.kind === 'arrow' || s.kind === 'ice')) { phxShot(c, s); c.restore(); return; }
  if (s.kind === 'arrow') { c.rotate(a); const L = s.big ? 44 : 30; if (s.enemy) { c.globalAlpha = .5; c.fillStyle = s.col; poly(c, 6, -3, 6, 3, -L * 1.5, 0); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-L * .6, 0); c.lineTo(8, 0); c.stroke(); c.fillStyle = '#ff3b30'; poly(c, 7, -4, 15, 0, 7, 4); } else { const q = linePts(6, 0, -L * (s.big ? 2.3 : 1.5), 0, 0, 8); c.globalAlpha = .85; brush(c, q, s.big ? 5.5 : 3.6, s.col, s.hit.size + 3, { dry: 2, peak: .35 }); c.globalAlpha = 1; brush(c, q.slice(0, 6), 1.5, '#effffb', 1, { dry: 0, peak: .35 }); c.scale(s.big ? .95 : .72, s.big ? .95 : .72); SHAPE.arrow(c, INK, 40); } }
  if (s.kind === 'ice') { c.rotate(a); c.drawImage(glow('#86bcc0'), -70, -40, 130, 80); brush(c, linePts(10, 0, -150, 0, 0, 12), 13, '#2f9f98', 4, { peak: .3, dry: 5 }); brush(c, linePts(10, 0, -110, 0, 0, 10), 6, '#e6fdff', 6, { peak: .3, dry: 2 }); shape(c, '#1f6a6d', () => { c.moveTo(52, 0); c.lineTo(8, -15); c.lineTo(-34, -5); c.lineTo(-24, 0); c.lineTo(-34, 5); c.lineTo(8, 15); }); shape(c, '#dffcff', () => { c.moveTo(47, 0); c.lineTo(8, -11); c.lineTo(-22, 0); }); shape(c, '#9fe6e6', () => { c.moveTo(47, 0); c.lineTo(8, 11); c.lineTo(-22, 0); }); c.rotate(s.t * 9); SHAPE.flake(c, '#f4ffff', 17, 1.6); }
  if (s.kind === 'ten') { tenShot(c, s); c.restore(); return; }
  if (s.kind === 'star' && s.src.look.shade) shadeShot(c, s); else if (s.kind === 'star') { for (let i = 0; i < 2; i++) { const t = s.t * 34 + i * Math.PI; c.globalAlpha = .85; brush(c, arcPts(0, 0, 21, 21, t, t + 2.1, 12), 3.4, i ? INK : s.col, i + 2, { dry: 2, peak: 1.3 }); } c.globalAlpha = 1; c.rotate(s.t * 34); c.scale(.66, .66); c.strokeStyle = pale(s.col); c.lineWidth = 3; c.beginPath(); SHAPE.star(c, INK); c.stroke(); c.fillStyle = s.col; blob2(c, 0, 0, 5.5); }
  if (s.kind === 'fire') { c.globalCompositeOperation = 'source-over'; c.drawImage(glow(s.tint || '#ff6a1f'), -30, -30, 60, 60); c.fillStyle = '#fff0b0'; blob2(c, 0, 0, 7); }
  if (s.kind === 'wave') { c.fillStyle = INK; const d = Math.sign(s.vx); poly(c, -d * 18, 2, d * 2, -34, d * 9, -18, d * 18, 2); c.fillStyle = s.col; poly(c, d * 2, -34, d * 9, -18, d * 18, 2, d * 6, -12); }
  if (s.kind === 'moon') { c.scale(Math.sign(s.vx), 1); c.globalCompositeOperation = 'source-over'; c.drawImage(glow('#86bcc0'), -34, -34, 68, 68); c.fillStyle = '#e0fbff'; c.beginPath(); c.moveTo(-8, -26); c.quadraticCurveTo(28, 0, -8, 26); c.quadraticCurveTo(11, 0, -8, -26); c.fill(); }
  c.restore();
}
function drawPart(c, p) {
  const u = p.t / p.life, q = 1 - u, y = -p.y;
  switch (p.k) {
    case 'fx': drawFx(c, p); break;
    case 'spark': c.globalAlpha = q; c.strokeStyle = p.col; c.lineWidth = p.r * q + .5; c.beginPath(); c.moveTo(p.x, y); c.lineTo(p.x - p.vx * .035, y + p.vy * .035); c.stroke(); break;
    case 'ink': c.globalAlpha = Math.min(1, q * 2); c.fillStyle = p.col || INK; if (p.sl) { const z = p.r * 2.4; c.save(); c.translate(p.x, y); c.rotate(Math.atan2(-p.vy, p.vx)); poly(c, -z, 0, 0, -z * .34, z, 0, 0, z * .34); c.restore(); } else if (p.flat) { c.beginPath(); c.ellipse(p.x, 1, p.r * 1.8, p.r * .4, 0, 0, TAU); c.fill(); } else blob2(c, p.x, y, p.r * (.5 + q * .5)); break;
    case 'dust': c.globalAlpha = q * .6; c.fillStyle = p.col; blob2(c, p.x, y, p.r * (.6 + u)); break;
    case 'glow': c.globalCompositeOperation = 'source-over'; c.globalAlpha = q; { const r = p.r * (1 + u * .4); c.drawImage(glow(p.col), p.x - r, y - r, r * 2, r * 2); } break;
    case 'pop': c.globalAlpha = q; c.fillStyle = p.col; star4(c, p.x, y, p.r * (.6 + u * .7), p.x); break;
    case 'shock': c.globalAlpha = q; c.strokeStyle = p.col; c.lineWidth = 6 * q + 1; c.beginPath(); c.ellipse(p.x, y + 2, p.r * ease(u), p.r * ease(u) * .2, 0, 0, TAU); c.stroke(); break;
    case 'crack': c.globalAlpha = q; c.strokeStyle = p.col; c.lineWidth = 2.4 * q; c.beginPath(); p.seed.forEach((s, i) => { const d = (i - 4) / 4 * p.r; c.moveTo(p.x, 4); c.lineTo(p.x + d * .5 + s * 20, 6 + Math.abs(s) * 14); c.lineTo(p.x + d, 5 + s * 9 + 4); }); c.stroke(); break;
    case 'ghost': c.save(); c.globalAlpha = p.full ? Math.min(1, q * 2.2) : q * (p.a || (p.look === HERO.ye.look || p.look.mail || p.look.blaze ? .34 : .5)); c.translate(p.x, y); c.scale(p.dir * p.s, p.s); if (p.look.shade) shadeGhost(c, p, q); else drawBody(c, solve(p.p, WEAPON[p.look.wp].len, {}, boneOf(p.look)), p.p, p.look, { solid: p.tint ? p.tint : p.full ? '#7b66b8' : p.ink || p.look.mail ? INK : p.look.col }); c.restore(); break;
    case 'limb': c.globalAlpha = Math.min(1, q * 3); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = p.r * 2; { const a = Math.cos(p.a) * p.l / 2, b = Math.sin(p.a) * p.l / 2; c.beginPath(); c.moveTo(p.x - a, y - b); c.lineTo(p.x + a, y + b + .01); c.stroke(); } break;
    case 'coin': c.fillStyle = '#ffc83a'; c.beginPath(); c.ellipse(p.x, y, Math.abs(Math.cos(p.t * 9 + p.x)) * 4 + 1, 4.6, 0, 0, TAU); c.fill(); break;
    case 'heart': c.drawImage(glow('#4fe07c'), p.x - 16, y - 16, 32, 32); c.fillStyle = '#eafff0'; c.fillRect(p.x - 2, y - 6, 4, 12); c.fillRect(p.x - 6, y - 2, 12, 4); break;
    case 'col': c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, q * 2); { const w = p.r * (1.1 - u * .8), g = c.createLinearGradient(0, 0, 0, -260); g.addColorStop(0, '#fff2b8'); g.addColorStop(.25, p.col); g.addColorStop(1, p.col + '00'); c.fillStyle = g; c.beginPath(); c.moveTo(p.x - w, 4); c.quadraticCurveTo(p.x - w * .6, -130, p.x - w * .2, -260); c.lineTo(p.x + w * .2, -260); c.quadraticCurveTo(p.x + w * .6, -130, p.x + w, 4); c.fill(); } break;
    case 'text': { const k = p.crit ? 1 + Math.max(0, .35 - u) * 2 : 1 + Math.max(0, .2 - u) * 2; c.globalAlpha = Math.min(1, q * 2.4); c.font = `900 ${p.r * k}px "Arial Black","PingFang SC","Noto Sans SC",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,4,8,.9)'; c.lineWidth = p.r * .24; c.strokeText(p.s, p.x, y); c.fillStyle = p.col; c.fillText(p.s, p.x, y); } break;
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function star4(c, x, y, r, s) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + s, q = i % 2 ? r * .22 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
