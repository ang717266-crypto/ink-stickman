// 剑圣·凌霄的外形和全部技能画面。按设计图配色：墨黑、赭黄、酒红、橙金、炭灰。只管画，不用 Math.random
const LG = { ochre: '#bb8c50', ochd: '#7d5a2e', wine: '#9c2733', char: '#45413e', bronze: '#8a6433', brd: '#3f2a12', line: '#8f430a', dk: '#dd7410', md: '#f7a32f', lt: '#ffcf6a', hi: '#fff0b8', wh: '#fffdf2', sand: '#d9b57c' };

// ---------- 外形 ----------
function lingHair(c, sw = 0) { // 短发：头顶和脑后翘起几撮，额前垂两缕碎发。先描边再填黑，和圆头连成一体
  const k = sw * 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(8.2, -3.4); c.quadraticCurveTo(7.6, -8.4, 2.4, -10); c.lineTo(1.6, -12.4); c.quadraticCurveTo(-1, -11.4, -2.2, -10.6); c.lineTo(-5.6, -14.4 + k * .4); c.quadraticCurveTo(-6, -11.6, -7.4, -9.4); c.lineTo(-13.4 - k * .3, -10.4 + k * .8); c.quadraticCurveTo(-10.8, -7, -10.2, -4.6); c.lineTo(-16.4 - k * .4, -2.6 + k); c.quadraticCurveTo(-11.4, -1.4, -9.8, .6); c.lineTo(-14 - k * .3, 5.2 + k); c.quadraticCurveTo(-9.6, 4, -7.6, 4.2); c.lineTo(-9.4, 8.6); c.quadraticCurveTo(-5, 7.4, -2, 3); c.lineTo(3, -6); c.closePath(); c.strokeStyle = 'rgba(255,241,215,.6)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = INK; c.fill();
  c.beginPath(); c.arc(0, 0, 8.7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(8.9, -4.6); c.quadraticCurveTo(11.4, -1.6, 9.9, 2.2); c.quadraticCurveTo(8.6, -1, 5.4, -3.4); c.closePath(); c.fill(); // 额前那一缕
  c.strokeStyle = 'rgba(176,160,148,.5)'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(6.4, -4.6); c.quadraticCurveTo(3, -6.6, .6, -3); c.moveTo(1.6, -7.4); c.quadraticCurveTo(-3.4, -7.4, -6.2, -3); c.moveTo(-4, -4); c.quadraticCurveTo(-7.4, -1.6, -8, 2.4); c.stroke();
}
function lingBlade(c, k) {
  const B = () => { c.beginPath(); c.moveTo(4, -1.75); c.lineTo(45, -1.4); c.lineTo(52.5, 0); c.lineTo(45, 1.4); c.lineTo(4, 1.75); c.closePath(); }, G = () => { c.beginPath(); c.moveTo(1.8, -4.3); c.lineTo(4.4, -3.9); c.lineTo(4.4, 3.9); c.lineTo(1.8, 4.3); c.closePath(); }, H = () => { c.beginPath(); c.moveTo(-10.6, -1.5); c.lineTo(2, -1.5); c.lineTo(2, 1.5); c.lineTo(-10.6, 1.5); c.closePath(); };
  if (k[7] === 'S') { c.fillStyle = k.slice(0, 7); for (const f of [B, G, H]) { f(); c.fill(); } return; }
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5; B(); c.stroke(); c.fillStyle = '#eceef0'; c.fill(); c.fillStyle = '#a9b0b8'; poly(c, 5, .25, 46, .2, 51, 0, 45, 1.25, 5, 1.55); c.strokeStyle = 'rgba(40,40,48,.55)'; c.lineWidth = .6; c.beginPath(); c.moveTo(6, .1); c.lineTo(46, .1); c.stroke();
  c.strokeStyle = PAPER; c.lineWidth = 1.1; H(); c.stroke(); c.fillStyle = '#5b1f1c'; c.fill(); c.strokeStyle = '#260b0a'; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-9.6 + i * 2.3, -1.4); c.lineTo(-8 + i * 2.3, 1.4); } c.stroke();
  c.strokeStyle = LG.brd; c.lineWidth = .9; G(); c.stroke(); c.fillStyle = LG.bronze; c.fill(); c.fillStyle = LG.bronze; c.beginPath(); c.arc(-11.3, 0, 1.6, 0, TAU); c.stroke(); c.fill(); c.fillStyle = '#c99a55'; c.fillRect(2.3, -3.4, .9, 6.2);
}
// 衣摆：腰带以下盖到大腿中段，跟着两条腿走
function lingSkirt(c, j, at, solid) {
  const t = (k, u, o) => [lerp(j.hip.x, k.x, u) + o, lerp(j.hip.y, k.y, u)], fr = j.kF.x >= j.kB.x ? j.kF : j.kB, bk = fr === j.kF ? j.kB : j.kF, a = at(.2, 3.2), b = at(.2, -3.2), w = clamp(18 / Math.max(6, Math.abs(j.kF.x - j.kB.x)), .5, .66), p = t(fr, w, 3.7), q = t(bk, w, -3.5), m = [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) - .6];
  c.beginPath(); c.moveTo(...b); c.quadraticCurveTo(...at(.02, -3.9), ...q); c.quadraticCurveTo(...m, ...p); c.quadraticCurveTo(...at(.02, 4.1), ...a); c.closePath(); if (!solid) { c.strokeStyle = 'rgba(255,241,215,.4)'; c.lineWidth = 1.2; c.stroke(); } c.fillStyle = solid || '#15110f'; c.fill();
}
function lingBack(c, j, p, at, solid) { if (solid) lingSkirt(c, j, at, solid); }
function lingFront(c, j, p, at, B, solid, arm, ink) {
  if (solid) return;
  // 炭灰长裤，脚和靴子仍是黑的
  c.fillStyle = LG.char; c.beginPath(); limb(c, j.hip, j.kB, { x: lerp(j.kB.x, j.fB.x, .84), y: lerp(j.kB.y, j.fB.y, .84) }, B.th * .9, B.kn * .9, B.an * 1.15); c.fill(); c.fillStyle = '#54504c'; c.beginPath(); limb(c, j.hip, j.kF, { x: lerp(j.kF.x, j.fF.x, .84), y: lerp(j.kF.y, j.fF.y, .84) }, B.th * .92, B.kn * .92, B.an * 1.18); c.fill();
  lingSkirt(c, j, at);
  { const [x, y] = at(.14, 2.6), g = (j.kF.x + j.kB.x) * .22, a = clamp(g * .03, -.35, .5); c.save(); c.translate(x, y); c.rotate(-a + .12); for (const [m, l, col] of [[-.2, 17, '#d97a16'], [.14, 14, '#f4942a']]) { c.save(); c.rotate(m); c.beginPath(); c.moveTo(-1.3, 0); c.lineTo(1.3, 0); c.quadraticCurveTo(2.4, l * .5, 2.2, l); c.lineTo(.2, l - 2.2); c.lineTo(-1.9, l + .8); c.quadraticCurveTo(-1.4, l * .5, -1.3, 0); c.closePath(); c.strokeStyle = '#6a3405'; c.lineWidth = .9; c.stroke(); c.fillStyle = col; c.fill(); c.restore(); } c.restore(); } // 腰带打结后垂下的两条
  // 赭黄衣襟：正面两片交领，背面整片，转身时跟着身子走
  const th = p.th, C = th === undefined ? 1 : Math.cos(th), bk = th !== undefined && Math.sin(th) < -.3, ch = B.ch, wa = B.wa; c.fillStyle = LG.ochre; c.beginPath(); c.moveTo(...at(.2, -wa * .95)); c.quadraticCurveTo(...at(.5, -wa), ...at(.95, -ch * .8)); c.lineTo(...at(1.02, 0)); c.lineTo(...at(.95, ch * .78)); c.quadraticCurveTo(...at(.5, wa + .2), ...at(.2, wa * .9)); c.closePath(); c.fill();
  c.strokeStyle = LG.ochd; c.lineWidth = .7; c.stroke(); if (!bk) { const s = C >= 0 ? 1 : -1; c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = '#15110f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(...at(1, ch * .15 * s)); c.quadraticCurveTo(...at(.68, ch * .55 * s), ...at(.28, -wa * .35 * s)); c.stroke(); }
  c.fillStyle = ink; arm(); c.strokeStyle = 'rgba(255,241,215,.34)'; c.lineWidth = 1; c.stroke(); c.fill();
}

// ---------- 剑光与附身效果 ----------
// 笔触：橙色描边，里面一层比一层亮，最里面接近白
function lslash(c, pts, w, a = 1, cold) { if (pts.length < 5 || a <= .01) return; const G = c.globalAlpha; c.globalAlpha = G * a; lune(c, pts, w + 3.4, cold ? '#4b4440' : LG.line); lune(c, pts, w, cold ? '#b9b4ac' : LG.md); lune(c, pts, w * .64, cold ? '#efece4' : LG.hi); lune(c, pts, w * .32, '#ffffff'); c.globalAlpha = G; }
function gline(c, pts, w, a = 1) { if (pts.length < 4 || a <= .01) return; const W2 = m => v => w * m * Math.pow(Math.sin(clamp(v, .01, .99) * Math.PI), .55); streak(c, pts, v => W2(1)(v) + Math.min(2.6, 1 + w * .2), LG.line, a * .9); streak(c, pts, W2(1), LG.md, a); streak(c, pts, W2(.62), LG.hi, a); streak(c, pts, W2(.28), '#ffffff', a); }
// 飞散的金色碎叶，设计图里剑光旁边那种小菱形
function leaves(c, n, r, u, seed, up = .8) { const G = c.globalAlpha; for (let i = 0; i < n; i++) { const t = hash(i, seed) * TAU, d = r * (.35 + .75 * hash(i, seed + 1)) * (.5 + .6 * out3(u * 1.6)), z = (3.4 + 4.4 * hash(i, seed + 2)) * (1 - u * .6); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * up + 26 * u * u); c.rotate(t * 2 + u * 3); c.globalAlpha = G * Math.min(1, (1 - u) * 2.2); c.fillStyle = LG.line; poly(c, -z - 1, 0, 0, -z * .42 - 1, z + 1, 0, 0, z * .42 + 1); c.fillStyle = i % 3 ? LG.lt : LG.md; poly(c, -z, 0, 0, -z * .42, z, 0, 0, z * .42); c.restore(); } c.globalAlpha = G; }
function shengTrail(line, f, sk) { if (enchOn(f) || sk) { line(.2, .95, sk ? 13 : 10, .55, LG.dk); line(.13, .9, sk ? 9 : 7.5, .9, LG.md); line(.08, .86, sk ? 5.4 : 4.4, 1, LG.hi); line(.03, .8, 1.8, 1, '#ffffff'); } else { line(.18, .94, 8, .42, INK); line(.11, .88, 5, .85, '#c9c3b8'); line(.06, .82, 2.6, 1, '#fffdf4'); line(.02, .6, 1, .9, LG.md); } }
// 身后：提速时的灰白疾风
function shengBack(c, f) {
  if (!galeOn(f) || W.mode === 'home') return; const t = f.at, a = Math.min(1, (f.gale - W.t) * 2, (GALE - f.gale + W.t) * 5), v = clamp(Math.abs(f.vx) / 240, 0, 1), G = c.globalAlpha;
  for (let i = 0; i < 6; i++) { const q = (hash(i, 3) + t * (1.5 + .5 * hash(i, 6))) % 1, y = -12 - i * 14, L = (34 + 40 * hash(i, 5)) * (.55 + .75 * v), x = 8 - q * 44; c.globalAlpha = G * a * Math.sin(q * Math.PI) * (.5 + .35 * v); streak(c, linePts(x, y, x - L, y + 4, 3, 10), u => (1 - u) * (i % 2 ? 6 : 9) + .4, i % 2 ? '#f6f3ec' : '#a7a29a'); streak(c, linePts(x, y + 1, x - L * .7, y + 4, 3, 8), u => (1 - u) * 1.6 + .2, '#5b5550'); }
  c.globalAlpha = G * a; halo(c, -9, 30, 6.5, t * 9, 4.4, '#8d877f', 0); halo(c, -9, 30, 6.5, t * 9, 2.2, '#fbf8f0', 0); c.globalAlpha = G;
}
// 身前：附魔的剑身、绕剑的流光和计数，提速的脚下风环
function shengFront(c, f) {
  const G = c.globalAlpha, t = f.at; if (galeOn(f) && W.mode !== 'home') { const a = Math.min(1, (f.gale - W.t) * 2, (GALE - f.gale + W.t) * 5); c.globalAlpha = G * a; halo(c, -9, 30, 6.5, t * 9, 4.4, '#8d877f', 1); halo(c, -9, 30, 6.5, t * 9, 2.2, '#fbf8f0', 1); c.globalAlpha = G; }
  if (!enchOn(f)) return; const left = f.ench - W.t, a = Math.min(1, (ENCH - left) * 6, left * 2.5) * (left < 1.5 ? .72 + .28 * Math.sin(t * 22) : 1), H = f.j.hF, T = f.j.tip, dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1, n = f.dn || 0, hot = n >= 3 ? 1 : 0;
  c.save(); c.translate(H.x, H.y); c.rotate(Math.atan2(dy, dx)); const e = L + 4, pu = 1 + .12 * Math.sin(t * 17);
  c.globalAlpha = G * a * (.55 + .25 * hot); c.drawImage(wash(LG.md), -4, -13 * pu - 5 * hot, e + 16, 26 * pu + 10 * hot);
  const B = (w, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(5, -w); c.lineTo(e - 7, -w * .85); c.lineTo(e + 1.5 + w, 0); c.lineTo(e - 7, w * .85); c.lineTo(5, w); c.closePath(); c.fill(); };
  c.globalAlpha = G * a; B(3.3 + hot, LG.dk); B(2.5 + hot * .8, LG.md); B(1.7, LG.hi); B(.8, '#ffffff');
  // 两条流光绕着剑身往剑尖爬
  for (const m of [0, 1]) { const q = []; for (let i = 0; i <= 26; i++) { const v = i / 26, z = v * 9 - t * 9 + m * Math.PI; q.push([6 + v * (e - 4), Math.sin(z) * (5.5 + 2 * hot) * Math.sin(Math.min(1, v * 1.15 + .12) * Math.PI), Math.cos(z)]); } let g = []; for (const s of [...q, null]) { if (s && s[2] > -.15) { g.push(s); continue; } if (g.length > 3) { streak(c, g, u => 2.9 * Math.sin(clamp(u, .03, .97) * Math.PI) + .3, LG.dk); streak(c, g, u => 1.5 * Math.sin(clamp(u, .03, .97) * Math.PI) + .2, LG.hi); } g = []; } }
  for (let i = 0; i < 5 + hot * 4; i++) { const q = (hash(i, 2) + t * (1.1 + hash(i, 4))) % 1, x = 10 + hash(i, 7) * (e - 12), y = (hash(i, 8) > .5 ? 1 : -1) * (3 + 13 * q), z = 2.6 * (1 - q); c.globalAlpha = G * a * (1 - q); c.fillStyle = i % 2 ? LG.lt : LG.dk; poly(c, x - z, y, x, y - z * .6, x + z, y, x, y + z * .6); }
  c.restore();
  // 计数：每出一剑，背后亮起一道小剑气，三道齐了下一剑就是双连斩
  for (let i = 0; i < n; i++) { const b = t * 2.4 + i * TAU / 3, x = -25 + 3 * Math.sin(b), y = -44 - i * 15 + 2 * Math.cos(b); c.save(); c.translate(x, y); c.rotate(-.95 - i * .16); c.globalAlpha = G * a; for (const [w, l, col] of [[3.4, 10, LG.line], [2.4, 8.8, hot ? LG.hi : LG.md], [1, 6.5, '#ffffff']]) { c.fillStyle = col; poly(c, -l, 0, 0, -w, l, 0, 0, w); } c.restore(); }
  c.globalAlpha = G;
}

// ---------- 技能 ----------
// 剑花里每一剑的路线：绕中心的长椭圆环，十二剑两两错开，交织成花
function bloomArc(i, R) { const out = i < 6, j = [0, 3, 1, 4, 2, 5][i % 6], a = j * Math.PI / 6 + (out ? .12 : .12 + Math.PI / 12), rx = R * (out ? 1 : .64), ry = R * (out ? .27 : .22), s = i % 2 ? 1 : -1, t0 = Math.PI * (i % 2 ? .1 : .9), n = 60, C = Math.cos(a), S = Math.sin(a), q = []; for (let k = 0; k < n; k++) { const t = t0 + s * k / (n - 1) * 6.1, x = Math.cos(t) * rx, y = Math.sin(t) * ry; q.push([x * C - y * S, (x * S + y * C) * .92]); } return q; }
const SFX = {
  // 起跳处留下的残影和气浪；n=1 是现身
  shgone(c, p, u) { const e = out3(u * 2.4), G = c.globalAlpha; c.globalAlpha = G * (1 - u); for (let i = 0; i < 7; i++) { const y = -8 - i * 12, L = (60 + 46 * hash(i, 3)) * e, s = p.n ? 1 : -1; streak(c, linePts(s * 12 - s * 30 * u, y, -s * L * (p.n ? 1 : -1), y + (i - 3) * 2, 2, 10), v => (1 - v) * (i % 2 ? 7 : 4) + .3, i % 2 ? LG.sand : LG.lt); } c.scale(1, .22); c.strokeStyle = LG.line; c.lineWidth = 7 * (1 - u); c.beginPath(); c.arc(0, 0, 66 * e, 0, TAU); c.stroke(); c.strokeStyle = LG.hi; c.lineWidth = 3.4 * (1 - u); c.stroke(); c.globalAlpha = G; },
  // 一次突袭：沙色疾影和一道贯穿的剑光
  shdash(c, p, u) { const e = out3(u * 6), t = clamp((u - .2) / .8, 0, 1), L = p.L + 46, y = -44 - (p.n % 2 ? 16 : 0), G = c.globalAlpha; for (let i = 0; i < 6; i++) { const q = y + (i - 2.5) * 13, l = L * (.5 + .5 * hash(i, 4)); c.globalAlpha = G * (1 - u) * .75; streak(c, linePts(L * e - 8 * i, q, L * e - l, q + 3, 2, 12), v => (1 - v) * (i % 2 ? 9 : 5) + .3, i % 2 ? LG.sand : '#efd9ae'); } c.globalAlpha = G; gline(c, cut(linePts(-26, y + 6, L + 20, y - 8, p.n % 2 ? 16 : -16, 34), t * .8, e), 13 * (1 - t * .7), 1 - t * t); },
  // 横抹的大月牙
  shcut(c, p, u) { const b = p.big ? 1.9 : 1.1, t = clamp((u - .3) / .7, 0, 1), e = out3(u * 4.6), q = cut(arcPts(-10, 0, 92 * b, 30 * b, -2, 1.25, 46), t * .6, e); upGround(c, p.y); c.save(); c.rotate(-.1); lslash(c, q, 20 * b * (1 - t * .7), 1 - t * t); c.restore(); leaves(c, p.big ? 16 : 8, 92 * b, u, 3, .5); },
  // 双连斩：n=0 自上而下的大弧，n=1 自下反挑的第二道
  shcross(c, p, u) { const t = clamp((u - .28) / .72, 0, 1), e = out3(u * 5), G = c.globalAlpha; upGround(c, p.y); c.save(); if (p.n) { c.translate(20, 6); c.rotate(.12); lslash(c, cut(arcPts(-34, -6, 118, 58, 1.5, -1.15, 44), t * .6, e), 25 * (1 - t * .65), 1 - t * t); } else { c.translate(0, -22); c.rotate(-.34); lslash(c, cut(arcPts(-36, 6, 108, 84, -1.9, 1, 44), t * .6, e), 30 * (1 - t * .65), 1 - t * t); } c.restore(); c.globalAlpha = G; leaves(c, 9, 100, u, 5 + p.n * 7); },
  // 命中：十字金光
  shburst(c, p, u) { const e = out3(u * 3), r = p.r, G = c.globalAlpha; c.globalAlpha = G * (1 - u * u); c.drawImage(wash(LG.md), -r * e, -r * e, r * 2 * e, r * 2 * e); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .35, l = r * (i % 2 ? .75 : 1.3) * e, b = l * (.15 + .6 * u), P = m => [Math.cos(a) * m, Math.sin(a) * m]; sweep(c, P(b), P((b + l) / 2), P(l), 8 * (1 - u * .7), LG.line, 1, .3); sweep(c, P(b), P((b + l) / 2), P(l), 5 * (1 - u * .7), LG.hi, 1, .3); } c.globalAlpha = G; leaves(c, 5, r * 1.2, u, p.seed); },
  // 左手抹过剑身，亮光跟着手走
  shwipe(c, p, u) { const f = p.f; if (f.act !== p.A) return; const H = f.j.hF, T = f.j.tip, s = f.s, k = EASE.io(clamp(u * 1.15, 0, 1)), x = lerp(H.x, T.x, k) * s, y = lerp(H.y, T.y, k) * s; c.lineCap = 'round'; for (const [w, col] of [[9, LG.dk], [6, LG.md], [3, LG.hi]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(lerp(H.x, T.x, .1) * s, lerp(H.y, T.y, .1) * s); c.lineTo(x, y); c.stroke(); } c.drawImage(glow(LG.lt), x - 20, y - 20, 40, 40); },
  // 附魔点亮的一圈金光
  shlit(c, p, u) { upGround(c, p.f.y); const e = out3(u * 2.2), r = 30 + 62 * e, G = c.globalAlpha; c.globalAlpha = G * (1 - u); for (let i = 0; i < 3; i++) { const s = i * 2.1 + u * 3; lslash(c, arcPts(8, -56, r, r, s, s + 1.7, 26), 9 * (1 - u), 1); } c.globalAlpha = G; leaves(c, 14, 92, u, 4, .9); },
  // 提速：脚下荡开的灰白气浪
  shgale(c, p, u) { const e = out3(u * 1.9), G = c.globalAlpha, fr = !p.back; c.globalAlpha = G * (1 - u * u); for (let i = 0; i < 3; i++) { const r = (26 + 30 * i) * (.5 + .9 * e), y = -6 - i * 24 * e; halo(c, y, r, r * .2, u * 7 + i * 2, 11 * (1 - u) + 2, i % 2 ? '#a7a29a' : '#716b64', fr); halo(c, y, r, r * .2, u * 7 + i * 2, 6 * (1 - u) + 1, '#fbf8f0', fr); } if (!fr) for (let i = 0; i < 8; i++) { const a = Math.PI + (i + .5) / 8 * Math.PI, l = (40 + 50 * hash(i, 3)) * e; sweep(c, [Math.cos(a) * l * .4, 0], [Math.cos(a) * l, -6], [Math.cos(a) * l * 1.3, Math.sin(a) * l * .5], 10 * (1 - u), i % 2 ? INK : '#8d877f', .8, .3); } c.globalAlpha = G; },
  // 剑花：身后一层柔光和先斩出的环，身前是正在斩的那一剑；最后一剑让整朵花绽开
  shflower(c, p, u) {
    const A = p.B, G = c.globalAlpha, back = p.back, t = p.t; if (A.fb && !p.b0) p.b0 = t; const b = p.b0 ? (t - p.b0) / .55 : 0; if (b >= 1 || !p.b0 && (t > 1.9 || p.at === A.t && ++p.idle > 20)) { p.t = p.life; return; } if (p.at !== A.t) p.idle = 0; /* 人被打断就收掉 */ p.at = A.t;
    const R = 122 * (1 + .55 * out3(b * 1.5)), al = 1 - b * b, n = clamp(Math.floor((t - .06) / .1) + 1, 0, 12); upGround(c, p.y); c.globalAlpha = G * al; c.rotate(Math.sin(t * .8) * .05 + b * .25);
    if (back) { const g = .3 + .7 * n / 12; c.globalAlpha = G * al * .5 * g; c.drawImage(wash(LG.md), -R * 1.15, -R, R * 2.3, R * 2); c.globalAlpha = G * al; }
    for (let i = 0; i < n; i++) { if ((i % 2 === 0) !== !!back) continue; const k = (t - .06 - i * .1) * 7, q = cut(bloomArc(i, R), b * .55, out3(k)), fresh = clamp(1.6 - k * .22, 0, 1); gline(c, q, ((i < 6 ? 3.6 : 2.8) + 9 * fresh) * (1 - b * .5), .8 + .2 * fresh); }
    if (!back) { const r = (9 + n * 1.7) * (1 + 1.6 * b); c.globalAlpha = G * al; c.drawImage(glow(LG.lt), -r * 2.2, -r * 2.2, r * 4.4, r * 4.4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 1.2, l = r * (i % 2 ? 1.1 : 1.9); c.fillStyle = i % 2 ? LG.lt : '#ffffff'; c.save(); c.rotate(a); poly(c, 0, -1.8, l, 0, 0, 1.8); c.restore(); } for (let i = 0; i < 14; i++) { const q = (hash(i, 9) + t * .6) % 1, a = hash(i, 12) * TAU + t * .5, d = R * (.35 + .9 * q), z = 5 * (1 - q) + 1.5; c.globalAlpha = G * al * Math.sin(q * Math.PI) * Math.min(1, n / 5); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * .85); c.rotate(a * 3 + t * 4); c.fillStyle = LG.line; poly(c, -z - 1, 0, 0, -z * .4 - 1, z + 1, 0, 0, z * .4 + 1); c.fillStyle = i % 2 ? LG.lt : LG.md; poly(c, -z, 0, 0, -z * .4, z, 0, 0, z * .4); c.restore(); }
      if (b > 0) { c.globalAlpha = G; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, l = R * 1.5 * out3(b * 2), m = l * (.3 + .6 * b), P2 = v => [Math.cos(a) * v, Math.sin(a) * v * .88]; sweep(c, P2(m), P2((m + l) / 2), P2(l), 15 * (1 - b), LG.line, 1 - b * b, .35); sweep(c, P2(m), P2((m + l) / 2), P2(l), 10 * (1 - b), i % 2 ? LG.lt : LG.hi, 1 - b * b, .35); } leaves(c, 22, R * 1.3, b, 8); } }
    c.globalAlpha = G;
  },
  // 大招起手：脚下旋开的金色剑圈
  u_sheng(c, p, u) { const a = Math.min(1, u * 7, (1 - u) * 4), G = c.globalAlpha; c.globalAlpha = G * a * .55; c.drawImage(wash(LG.md), -130, -170, 260, 200); c.globalAlpha = G * a; c.save(); c.scale(1, .22); for (let i = 0; i < 4; i++) { const s = i * TAU / 4 + u * 5, r = 60 + 62 * out3(u * 2); lslash(c, arcPts(0, 0, r, r, s, s + 1.2, 22), 15, 1); } c.restore(); for (let i = 0; i < 12; i++) { const q = (hash(i, 8) + u * 1.3) % 1, x = (hash(i, 2) - .5) * 230; c.globalAlpha = G * a * Math.sin(q * Math.PI); streak(c, linePts(x, -q * 190, x, -q * 190 - 40, 0, 6), v => (1 - v) * 5 * Math.min(1, v * 6 + .2), i % 2 ? LG.lt : LG.dk); } c.globalAlpha = G; }
};
Object.assign(FX, SFX);
