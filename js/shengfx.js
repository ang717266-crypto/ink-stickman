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
// 原皮是墨底橙金，玄龙是墨紫，金龙是鎏金。b 是花瓣根部的颜色，cw 是提速的风
const LGK = { '': { ...LG, ink: INK, b: LG.wine, cw: ['#a7a29a', '#f6f3ec', '#5b5550'], dust: [LG.lt, LG.md, LG.wine, LG.dk, LG.hi] }, xuan: { ...DRG.xuan, b: '#8c2038', cw: ['#8a66cc', '#ece2ff', '#38284f'] }, jin: { ...DRG.jin, b: '#a8500c', cw: ['#e6b64a', '#fffbe8', '#8f560c'] } };
const lk = tm => LGK[tm] || LGK[''], lf = f => lk(f.look.fxs);
// 一笔重剑光：外面一层带飞白的浓墨，里面从本色到白芯。cold 是没附魔时的银白
function lslash(c, pts, w, K, a = 1, cold = 0, seed = 3) {
  if (pts.length < 6 || a <= .01) return; const G = c.globalAlpha; c.globalAlpha = G * a * .8; for (const [m, v, z] of [[1.07, .2, 0], [1.13, .1, 4], [.9, .16, 7]]) { const q = pts.slice(z, pts.length - (z >> 1)); if (q.length > 5) brush(c, q.map(([x, y]) => [x * m, y * m]), w * v + 1.2, z === 7 ? K.md : K.ink, seed + z, { dry: 5, peak: .7 }); } c.globalAlpha = G * a; lune(c, pts, w * 1.25 + 2, K.ink); lune(c, pts, w * 1.04 + 1, cold ? '#5a524c' : K.line); lune(c, pts, w * .9, cold ? '#b5aca2' : K.md); lune(c, pts, w * .6, cold ? '#efe9df' : K.hi); lune(c, pts, w * .3, K.wh); if (cold) { c.globalAlpha = G * a * .9; lune(c, pts.slice(pts.length * .55 | 0), w * .2, K.md); } c.globalAlpha = G;
}
// 飞散的碎片：原皮是花瓣和火星，龙皮肤是龙鳞
function bits(c, tm, n, r, u, seed, up = .8) {
  const K = lk(tm), G = c.globalAlpha; for (let i = 0; i < n; i++) { const t = hash(i, seed) * TAU, d = r * (.35 + .8 * hash(i, seed + 1)) * (.45 + .65 * out3(u * 1.6)), z = (4 + 5 * hash(i, seed + 2)) * (1 - u * .5); c.save(); c.translate(Math.cos(t) * d, Math.sin(t) * d * up + 34 * u * u); c.rotate(t * 2 + u * (2 + 3 * hash(i, seed + 3))); c.globalAlpha = G * Math.min(1, (1 - u) * 2.2); for (const [m, col] of [[1.35, K.line], [1, K.dust[i % 5]]]) { c.fillStyle = col; c.beginPath(); if (tm) scalePath(c, 0, -z * .5 * m, z * .5 * m, z * 1.2 * m); else { c.moveTo(-z * m, 0); c.quadraticCurveTo(-z * .1, -z * .8 * m, z * m, 0); c.quadraticCurveTo(-z * .1, z * .35 * m, -z * m, 0); } c.fill(); } c.restore(); } c.globalAlpha = G;
}
function shengTrail(line, f, sk) { const K = lf(f); if (enchOn(f) || sk) { line(.24, .95, sk ? 15 : 12, .6, K.ink); line(.15, .9, sk ? 10 : 8.5, .95, K.md); line(.08, .86, sk ? 6 : 5, 1, K.hi); line(.03, .8, 2, 1, '#ffffff'); } else { line(.2, .94, 9, .55, INK); line(.12, .88, 5.6, .9, '#c9c0b4'); line(.06, .82, 3, 1, '#fffdf4'); line(.02, .6, 1.2, .9, K.md); } }
// 附魔的剑：剑身外裹着一层往剑尖窜的火，计数越高烧得越长
function enchBlade(c, f) {
  const K = lf(f), G = c.globalAlpha, t = f.at, left = f.ench - W.t, a = Math.min(1, (ENCH - left) * 6, left * 2.5) * (left < 1.5 ? .7 + .3 * Math.sin(t * 22) : 1), H = f.j.hF, T = f.j.tip, dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1, n = f.dn || 0, hot = n / 3; if (a <= 0) return;
  c.save(); c.translate(H.x, H.y); c.rotate(Math.atan2(dy, dx)); const e = L + 6 + 7 * n;
  c.globalAlpha = G * a * (.5 + .3 * hot); c.drawImage(wash(K.md), -6, -17 - 6 * hot, e + 22, 34 + 12 * hot); c.globalAlpha = G * a;
  for (const [m, col] of [[1, K.ink], [.78, K.dk], [.5, K.md]]) for (let i = 0; i < 11; i++) { const v = i / 10, x = 7 + v * (e - 16), s = i % 2 ? 1 : -1, q = Math.sin(t * 21 + i * 1.9), l = (11 + 9 * hash(i, 4) + 4 * q) * (1 + .5 * hot) * m, h = (6.5 + 3.5 * hash(i, 7) + 1.6 * q) * (1 + .5 * hot) * m; sweep(c, [x - 4, 0], [x + l * .5, s * h * 1.1], [x + l * 1.25, s * h * .75 + q], 7.5 * m, col, .9, .3); }
  const B = (w, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(5, -w); c.lineTo(e - 9, -w * .85); c.lineTo(e + 2 + w, 0); c.lineTo(e - 9, w * .85); c.lineTo(5, w); c.closePath(); c.fill(); }; B(3.4, K.md); B(2.4, K.hi); B(1.2, '#ffffff');
  for (let i = 0; i < 6 + n * 2; i++) { const q = (hash(i, 2) + t * (1.2 + hash(i, 4))) % 1, x = 12 + hash(i, 7) * (e - 10) + 10 * q, y = (hash(i, 8) > .5 ? 1 : -1) * (4 + 15 * q), z = 3 * (1 - q); c.globalAlpha = G * a * (1 - q); c.fillStyle = K.dust[i % 5]; poly(c, x - z, y, x, y - z * .6, x + z, y, x, y + z * .6); }
  c.restore(); c.globalAlpha = G;
}
// 身后：提速的风；第四剑准备好时，身后站着一个半透明的剑影
function shengBack(c, f) {
  if (W.mode === 'home') return; const K = lf(f), G = c.globalAlpha, t = f.at;
  if (galeOn(f)) { const a = Math.min(1, (f.gale - W.t) * 2, (GALE - f.gale + W.t) * 5), v = clamp(Math.abs(f.vx) / 240, 0, 1);
    for (let i = 0; i < 8; i++) { const q = (hash(i, 3) + t * (1.6 + .6 * hash(i, 6))) % 1, y = -8 - i * 11, L = (46 + 56 * hash(i, 5)) * (.6 + .9 * v), x = 14 - q * 54; c.globalAlpha = G * a * Math.sin(q * Math.PI) * (.55 + .4 * v); const p = linePts(x, y, x - L, y + 4, 4, 12); streak(c, p, u => (1 - u) * (i % 2 ? 7 : 11) + .4, K.cw[i % 2]); streak(c, p, u => (1 - u) * (i % 2 ? 2 : 3) + .2, i % 2 ? K.cw[2] : '#ffffff'); }
    for (let i = 0; i < 4; i++) { const s = t * 11 + i * TAU / 4; c.globalAlpha = G * a * .9; c.save(); c.translate(0, -3); c.scale(1, .24); lune(c, arcPts(0, 0, 34 + 4 * (i % 2), 34 + 4 * (i % 2), s, s + 1.25, 14), 11, K.cw[2]); lune(c, arcPts(0, 0, 34 + 4 * (i % 2), 34 + 4 * (i % 2), s, s + 1.2, 14), 7, K.cw[1]); c.restore(); } c.globalAlpha = G; }
  if (!enchOn(f)) return;
  if ((f.dn || 0) >= 3 && !(f.act && f.act.sk) && !f.dp) { const q = .5 + .5 * Math.sin(t * 9); for (const [d, o] of [[-15, .2], [-8, .34]]) { c.save(); c.translate(d - 2 * q, -1); c.globalAlpha = G * o; drawBody(c, f.j, f.cur, f.look, { solid: K.md }); c.restore(); } c.globalAlpha = G; }
  if (slung(f.j)) enchBlade(c, f);
}
function shengFront(c, f) { if (enchOn(f) && W.mode !== 'home' && !slung(f.j)) enchBlade(c, f); }

// ---------- 龙皮肤的长龙 ----------
// 龙沿着一串点游过去：pts 是路线，head 是龙头已经走了多远
function drake(c, K, pts, head, o) { const R = rail(crv(pts, 10)), L = o.L; spiritDragon(c, K, d => R.at(Math.min(head - d, R.len + 60)), { k: head * .05 + (o.k || 0), lo: 0, hi: clamp(head / L, .12, 1) * (1 - (o.out || 0) * .7), jaw: .36, ...o }); }

// ---------- 普攻和技能 ----------
// 普攻的剑光形状：[中心x, 中心y, 半径x, 半径y, 起角, 止角, 粗细]
const LSW = { 1: [16, 2, 84, 82, -2.5, .95, 17], 3: [20, 4, 76, 88, 1.35, -2.0, 16], 4: [24, 8, 96, 100, -2.75, 1.05, 22], 5: [12, 4, 92, 66, 1.25, -1.3, 16] };
const petal = (len, wid, curl, n = 26) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, w = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .9), y = curl * Math.sin(u * 2.4) * len * .16, x = 8 + u * (len - 8); L.push([x, y - w]); R.push([x, y + w * .82]); } return [L, R]; };
const SFX = {
  lsw(c, p, u) {
    const K = lk(p.tm), t = clamp((u - .3) / .7, 0, 1), al = 1 - t * t, e = out3(u * 4.6); upGround(c, p.y);
    if (p.n === 2) { const y = 6, H = p.hot; c.translate(6, y); c.rotate(-.06); c.scale(1, .3); const r = 98, a0 = p.back ? Math.PI : 0, q = cut(arcPts(0, 0, r, r, a0 + .12, a0 + Math.PI - .12, 44), t * .5, clamp(e * 2 - (p.back ? 0 : 1), 0, 1)); lslash(c, q, 20 * (1 - t * .6), K, al * (p.back ? .8 : 1), !H, 5); return; }
    const S = LSW[p.n], m = p.hot ? 1.1 : 1, q = cut(arcPts(S[0], S[1], S[2] * m, S[3] * m, S[4], S[5], 48), t * .6, e); lslash(c, q, S[6] * m * (1 - t * .7), K, al, !p.hot, p.n + 2);
    if (p.n === 4) { const g = out3(u * 2.4); c.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + .5) / 9, l = (40 + 46 * hash(i, 3)) * g; sweep(c, [64 + Math.cos(a) * l * .35, p.y + 2 + Math.sin(a) * l * .2], [64 + Math.cos(a) * l * .8, p.y + Math.sin(a) * l * .45], [64 + Math.cos(a) * l * 1.3, p.y + Math.sin(a) * l * .7], 10 * (1 - u), i % 3 ? K.ink : p.hot ? K.md : '#8a7f74', .9, .3); } }
    if (p.hot) bits(c, p.tm, 6, 88, u, p.n);
  },
  // 起跳处炸开的墨和气浪；n=1 是落地
  shgone(c, p, u) { const K = lk(p.tm), e = out3(u * 2.4), G = c.globalAlpha, al = 1 - u; c.globalAlpha = G * al; for (let i = 0; i < 9; i++) { const y = -4 - i * 10, L = (90 + 70 * hash(i, 3)) * e; streak(c, linePts(10 - 40 * u, y, 10 - L, y + (i - 4) * 3, 2, 10), v => (1 - v) * (i % 2 ? 9 : 5) + .3, [K.ink, K.md, K.hi][i % 3]); } c.scale(1, .24); brush(c, arcPts(0, 0, 84 * e, 84 * e, .3, 6.2, 40), 16 * al, K.ink, 4, { dry: 4, peak: .9 }); brush(c, arcPts(0, 0, 80 * e, 80 * e, .5, 6, 40), 8 * al, K.md, 6, { dry: 3, peak: .9 }); c.globalAlpha = G; },
  // 一次突袭：从上一处斜劈到下一处的一道重剑光
  shhop(c, p, u) {
    const K = lk(p.tm), e = out3(u * 7), t = clamp((u - .3) / .7, 0, 1), L = p.L + 74, [a, b] = [[-16, -86], [-92, -14], [-40, -56], [-10, -98]][p.n % 4], q = cut(linePts(-46, a, L, b, p.n % 2 ? 20 : -20, 44), t * .85, e); upGround(c, 0); lslash(c, q, 17 * (1 - t * .75), K, 1 - t * t, 0, p.n + 2);
    const G = c.globalAlpha; c.globalAlpha = G * (1 - u) * .8; for (let i = 0; i < 5; i++) { const o = (i - 2) * 15, k = .25 + .5 * hash(i, p.n + 1); streak(c, linePts(-30 + L * k * .4 * e, lerp(a, b, k * .4) + o, lerp(-30, L, e * (k + .35)), lerp(a, b, k + .3) + o, 3, 12), v => Math.sin(v * 3.1) * (i % 2 ? 2 : 3.6), [K.hi, K.dk, K.ink][i % 3]); } c.globalAlpha = G;
  },
  // 留在敌人身上的剑痕：先亮着不动，收招时一齐炸开
  shmark(c, p, u) {
    const K = lk(p.tm), g = p.tg, b = clamp((p.t - p.at) / (p.life - p.at), 0, 1), e = out3(p.t * 14), r = p.r * (1 + .5 * out3(b * 2)), G = c.globalAlpha; if (g) c.translate((g.x - p.x) * p.dir, -(g.y + 46 * g.s - p.y)); c.rotate(p.a); const q = linePts(-r * e, 0, r * e, 0, p.r * .12, 24), w = b ? 24 * (1 - b) : 7 + 1.5 * Math.sin(p.t * 40 + p.n); c.globalAlpha = G * (1 - b * b);
    for (const [m, col] of [[1.7, K.ink], [1, K.md], [.6, K.hi], [.28, '#fff']]) streak(c, q, v => w * m * Math.pow(Math.sin(clamp(v, .01, .99) * Math.PI), 1.2) + .2, col); c.globalAlpha = G;
  },
  // 命中：往外扎的光刺和碎瓣
  shburst(c, p, u) { const K = lk(p.tm), e = out3(u * 2.6), r = p.r, n = p.big ? 11 : 8, G = c.globalAlpha; c.globalAlpha = G * (1 - u) * .8; c.drawImage(glow(K.lt), -r * e, -r * e, r * 2 * e, r * 2 * e); c.globalAlpha = G * (1 - u * u); for (const [w, col, m] of [[.13, K.ink, 1.1], [.08, K.md, 1], [.035, '#fff', .9]]) for (let i = 0; i < n; i++) { const a = (i + .5 * hash(i, p.seed)) / n * TAU, l = r * m * [1.35, .6, .95][i % 3] * (.35 + .75 * e), b = l * (.08 + .66 * u); sweep(c, [Math.cos(a) * b, Math.sin(a) * b], [Math.cos(a) * (b + l) / 2, Math.sin(a) * (b + l) / 2], [Math.cos(a) * l, Math.sin(a) * l], r * w * (1 - u * .6), col, 1, .35); } c.globalAlpha = G; bits(c, p.tm, p.big ? 14 : 6, r * 1.5, u, p.seed); },
  // 从天而降的一劈：立着的大弯月，落地震出一圈墨
  shfall(c, p, u) { const K = lk(p.tm), t = clamp((u - .32) / .68, 0, 1), e = out3(u * 4.4), b = p.big || 1; upGround(c, p.y); lslash(c, cut(arcPts(-26, 10, 128 * b, 134 * b, -2.1, .42, 54), t * .6, e), 27 * b * (1 - t * .75), K, 1 - t * t, 0, 7); c.globalAlpha = 1 - u; const g = out3(u * 2); c.save(); c.translate(70, p.y); c.scale(1, .22); brush(c, arcPts(0, 0, 130 * b * g, 130 * b * g, 3.3, 9.2, 44), 24 * (1 - u), K.ink, 5, { dry: 5, peak: .9 }); brush(c, arcPts(0, 0, 122 * b * g, 122 * b * g, 3.5, 9, 44), 11 * (1 - u), K.md, 8, { dry: 3, peak: .9 }); c.restore(); bits(c, p.tm, 14, 120 * b, u, 4, .6); },
  // 双连斩：第一剑是竖着的重劈，第二剑更大、往前推出去
  shcross(c, p, u) {
    const K = lk(p.tm), t = clamp((u - .3) / .7, 0, 1), e = out3(u * 5), G = c.globalAlpha; upGround(c, p.y);
    if (!p.n) lslash(c, cut(arcPts(-16, 4, 98, 98, -2.3, 1, 50), t * .6, e), 23 * (1 - t * .7), K, 1 - t * t, 0, 4);
    else { c.translate(44 * out3(u * 1.5), 0); for (const [m, a, o] of [[.72, .4, -34], [.86, .6, -17]]) { c.globalAlpha = G * a * (1 - u); lune(c, cut(arcPts(-36 + o, -4, 132 * m, 116 * m, -1.9, 1.15, 40), t * .6, e), 22, K.dk); } c.globalAlpha = G; lslash(c, cut(arcPts(-36, -4, 140, 122, -2, 1.1, 60), t * .55, e), 33 * (1 - t * .7), K, 1 - t * t, 0, 9); }
    bits(c, p.tm, p.n ? 16 : 7, p.n ? 130 : 86, u, 5 + p.n);
  },
  // 附魔：剑指天，火柱从剑上冲起来
  shflame(c, p, u) {
    const f = p.f; if (f.act && f.act !== p.A) { p.t = p.life; return; } const K = lk(p.tm), T = f.j.tip, H = f.j.hF, a = Math.min(1, u * 9, (1 - u) * 2.6), e = out3(u * 3), G = c.globalAlpha, x = H.x * f.s, y = H.y * f.s, t = p.t; if (!p.y0) p.y0 = y; c.globalAlpha = G * a * .7; c.drawImage(wash(K.md), x - 62, p.y0 - 210 * e, 124, 250 * e);
    c.globalAlpha = G * a; for (const [m, col] of [[1.25, K.ink], [1, K.dk], [.72, K.md], [.42, K.hi], [.18, '#fff']]) { const h = 190 * e * (m > 1 ? 1.06 : 1 - (1 - m) * .25), w = 21 * m * (1 - u * .55), N = 16, A = [], B = []; for (let i = 0; i <= N; i++) { const v = i / N, k = w * Math.pow(Math.sin(Math.PI * Math.pow(v, .55)), .8), o = Math.sin(v * 9 - t * 26) * 5 * v; A.push([x + o - k, p.y0 - v * h]); B.push([x + o + k, p.y0 - v * h]); } wFill(c, col, [...A, ...B.reverse()]); }
    for (let i = 0; i < 12; i++) { const q = (hash(i, 3) + t * 2.1) % 1, s = i % 2 ? 1 : -1, yy = p.y0 - q * 150 * e, k = (15 + 16 * hash(i, 5)) * (1 - q * .5); c.globalAlpha = G * a * (1 - q); sweep(c, [x, yy + 12], [x + s * k, yy], [x + s * k * .8, yy - 26], 11, i % 3 ? K.md : K.ink, 1, .3); }
    c.globalAlpha = G * (1 - u); c.save(); c.scale(1, .22); brush(c, arcPts(0, 0, 104 * e, 104 * e, .2, 6.2, 44), 20 * (1 - u), K.ink, 5, { dry: 5, peak: .9 }); brush(c, arcPts(0, 0, 98 * e, 98 * e, .5, 6.3, 44), 10 * (1 - u), K.md, 7, { dry: 3, peak: .9 }); c.restore(); c.globalAlpha = G;
  },
  // 护体龙：龙皮肤开双斩和提速时绕着人转上来
  shcoil(c, p) { const f = p.f, K = DRG[p.tm], t = p.t; if (!K || f.dead) return; coil(c, p, K, t, -54, !p.back, Math.min(out3(t * 2.6), clamp((p.life - t) * 4.5, 0, 1))); },
  // 提速：旋身甩开三道风，里圈压着墨
  shgale(c, p, u) { const K = lk(p.tm), e = out3(u * 1.9), G = c.globalAlpha; for (let i = 0; i < 4; i++) { const r = (38 + 30 * i) * (.3 + .9 * e), s = i * 1.7 + u * 7, y = -10 - i * 24, a0 = p.back ? Math.PI : 0, q = arcPts(0, 0, r, r, a0 + .15 + .2 * Math.sin(s), a0 + 2.95, 30); c.save(); c.translate(0, y); c.scale(1, .26); c.globalAlpha = G * (1 - u * u); brush(c, q, 24 * (1 - u), i % 2 ? K.ink : K.cw[2], i + 2, { dry: 6, peak: .7 }); lune(c, q, 20 * (1 - u), K.cw[i % 2]); lune(c, q, 9 * (1 - u), '#ffffff'); c.restore(); } if (!p.back) { c.globalAlpha = G * (1 - u); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, l = (50 + 80 * hash(i, 4)) * e, y = -4 - 80 * hash(i, 6); streak(c, linePts(s * l * .4, y, s * l * 1.3, y - 8, 3, 8), v => Math.sin(v * 3.1) * 5, K.cw[i % 3]); } } c.globalAlpha = G; },
  // 剑花：每一剑斩出一瓣，外层七瓣、里层五瓣。花瓣半透明，边上是剑光；最后一剑整朵炸开
  shflower(c, p) {
    const A = p.B, K = lk(p.tm), G = c.globalAlpha, t = p.t; if (A.fb && !p.b0) p.b0 = t; const b = p.b0 ? (t - p.b0) / .75 : 0; if (b >= 1 || !p.b0 && t > 1.9) { p.t = p.life; return; }
    const pull = clamp((t - 1.3) / .18, 0, 1) * (1 - clamp(b * 8, 0, 1)), R = 126 * (1 - .2 * EASE.io(pull)), spin = t * .22 + pull * .5; upGround(c, p.y); c.scale(1, .95);
    const n = clamp((t - .06) / .1 + 1, 0, 12); c.globalAlpha = G * (1 - b) * Math.min(1, t * 3) * .55; c.drawImage(wash(K.ink), -R * 1.25, -R * 1.2, R * 2.5, R * 2.4); c.globalAlpha = G * (1 - b) * (.3 + .05 * n); c.drawImage(glow(K.md), -R * 1.3, -R * 1.3, R * 2.6, R * 2.6);
    for (let i = 0; i < 12; i++) { if (n <= i) break; const o = i < 7, k = o ? i * 3 % 7 : (i - 7) * 2 % 5, a = (o ? k / 7 * TAU : k / 5 * TAU + .45) - Math.PI / 2 + spin * (o ? 1 : -1.5), v = clamp((t - .06 - i * .1) * 6.5, 0, 1), age = t - .06 - i * .1, len = R * (o ? 1 : .64), [P0, P1] = petal(len, len * (o ? .34 : .36), o ? 1 : -1), e = out3(v), fly = out3(b * 1.4) * 120 * (o ? 1 : .6);
      c.save(); c.rotate(a); if (b) { c.translate(fly, 0); c.rotate((i % 2 ? 1 : -1) * b * 1.3); c.scale(1 - b * .35, 1 - b * .5); } const al = 1 - b * b;
      const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, K.b); g.addColorStop(.45, K.dk); g.addColorStop(1, K.lt); c.globalAlpha = G * al * e * (o ? .5 : .72); wFill(c, g, [...P0.slice(0, Math.max(4, P0.length * e | 0)), ...P1.slice(0, Math.max(4, P1.length * e | 0)).reverse()]);
      c.globalAlpha = G * al * .75; for (let z = -1; z <= 1; z++) streak(c, P0.slice(2, Math.max(7, 21 * e | 0)).map(([x, y], j) => [x, lerp(y, P1[j + 2][1], .5 + z * .24)]), q => 1.5 * (1 - q) + .2, K.hi);
      const loop = [...P0, ...P1.slice().reverse()], tip = P0.length / loop.length, w = (o ? 7.5 : 5.5) * (1 + .9 * Math.max(0, 1 - age * 5)); c.globalAlpha = G * al; for (const q of [cut(P0, 0, e * 1.15), cut(P1, 0, clamp(e * 1.15 - .05, 0, 1))]) { if (q.length < 5) continue; streak(c, q, z => w * 1.25 * Math.pow(Math.sin(clamp(z * .9 + .06, 0, 1) * Math.PI), .7) + .6, K.ink); streak(c, q, z => w * .8 * Math.pow(Math.sin(clamp(z * .9 + .06, 0, 1) * Math.PI), .7) + .4, K.md); streak(c, q, z => w * .42 * Math.pow(Math.sin(clamp(z * .9 + .06, 0, 1) * Math.PI), .7) + .2, age < .16 ? '#ffffff' : K.hi); } c.restore(); }
    // 花心
    if (!b) { const r = 11 + n * 1.3 + 12 * pull; c.globalAlpha = G; c.drawImage(glow(K.hi), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - t * 3; for (const [w, l, col] of [[7, 1.5, K.md], [3.4, 1.35, '#fff']]) sweep(c, [0, 0], [Math.cos(a) * r * .7, Math.sin(a) * r * .7], [Math.cos(a + .3) * r * l, Math.sin(a + .3) * r * l], w, col, 1, .4); } }
    c.globalAlpha = G * (1 - b); for (let i = 0; i < 18; i++) { const q = (hash(i, 3) + t * .55) % 1, a = hash(i, 5) * TAU + t * .5, d = R * (.35 + .95 * q); if (i > n * 1.5) break; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d + 26 * q * q); c.rotate(a * 2 + t * 3); c.globalAlpha = G * (1 - b) * Math.sin(q * Math.PI); c.fillStyle = K.dust[i % 5]; const z = 6.5; c.beginPath(); if (p.tm) scalePath(c, 0, -3, 3.4, 8); else { c.moveTo(-z, 0); c.quadraticCurveTo(0, -z * .8, z, 0); c.quadraticCurveTo(0, z * .35, -z, 0); } c.fill(); c.restore(); } c.globalAlpha = G;
  },
  // 剑花旁边一闪而过的剑影，每一剑一个
  shshade(c, p, u) { const K = lk(p.tm), L = p.look, j = p.pj || (p.pj = solve(p.po, WEAPON[L.wp].len, {}, boneOf(L))); c.globalAlpha = (1 - u) * .62; c.scale(1.1, 1.1); drawBody(c, j, p.po, L, { solid: u < .2 ? K.hi : K.md }); c.globalAlpha = 1; },
  // 收花：横贯整个剑花的一剑
  shfin(c, p, u) { const K = lk(p.tm), t = clamp((u - .35) / .65, 0, 1), e = out3(u * 5); upGround(c, p.y); for (const [y, m, r] of [[0, 1, 1], [-46, .55, -1], [44, .5, 1]]) { c.save(); c.translate(0, y); c.rotate(-.1 * r); lslash(c, cut(linePts(-230, 20 * r, 360, -20 * r, 22 * r, 60), t * .8, clamp(e * 1.1 - (1 - m) * .2, 0, 1)), 15 * m * (1 - t * .8), K, 1 - t * t, 0, 4 + m * 10 | 0); c.restore(); } bits(c, p.tm, 30, 230, u, 6, .7); },
  // 龙皮肤：龙跟着突袭的路线穿过每个敌人
  shdrake(c, p) { const K = DRG[p.tm]; if (!K) return; const out = clamp((p.t - p.life + .3) / .3, 0, 1); upGround(c, 0); drake(c, K, p.pts, p.t * p.sp, { s: .56, L: 290, a: (1 - out * out) * .92, out }); },
  // 龙绕着剑花游，收花时冲出去
  shring(c, p) { const K = DRG[p.tm], A = p.B, t = p.t; if (!K) return; if (A.fb) { p.t = p.life; return; } upGround(c, p.y); const w = t * 3.4 - .6, a = Math.min(1, t * 3); spiritDragon(c, K, d => { const h = w - d / 168; return [Math.cos(h) * 172, Math.sin(h) * 142 * .95 - 4]; }, { s: .6, L: 430, k: t * 13, hi: clamp(t * 1.1, .12, 1), a: a * .92, jaw: .4 }); },
  shrush(c, p) { const K = DRG[p.tm]; if (!K) return; const t = p.t, out = clamp((t - p.life + .35) / .35, 0, 1), h = 1150 * t * (1 - .28 * t); upGround(c, p.y); spiritDragon(c, K, d => { const x = -130 + h - d; return [x, Math.sin(x * .015 + .8) * 24 - 6]; }, { s: p.sc || .95, L: p.L || 470, k: t * 18, hi: clamp(h / (p.L || 470), .12, 1) * (1 - out * .7), a: 1 - out * out, jaw: .55 }); },
  // 大招起手：脚下旋开的剑圈
  u_sheng(c, p, u) { const K = lk(p.tm), a = Math.min(1, u * 7, (1 - u) * 4), G = c.globalAlpha; c.globalAlpha = G * a * .55; c.drawImage(wash(K.md), -130, -170, 260, 200); c.globalAlpha = G * a; c.save(); c.scale(1, .22); for (let i = 0; i < 3; i++) { const s = i * TAU / 3 + u * 5, r = 70 + 72 * out3(u * 2); lslash(c, arcPts(0, 0, r, r, s, s + 1.7, 26), 24, K, 1, 0, i + 2); } c.restore(); for (let i = 0; i < 14; i++) { const q = (hash(i, 8) + u * 1.3) % 1, x = (hash(i, 2) - .5) * 250; c.globalAlpha = G * a * Math.sin(q * Math.PI); streak(c, linePts(x, -q * 190, x, -q * 190 - 46, 0, 6), v => (1 - v) * 7 * Math.min(1, v * 6 + .2), [K.lt, K.dk, K.ink][i % 3]); } c.globalAlpha = G; }
};
Object.assign(FX, SFX);
