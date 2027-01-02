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
  shgone(c, p, u) { const K = lk(p.tm), e = out3(u * 2.4), G = c.globalAlpha, al = 1 - u; c.globalAlpha = G * al; for (let i = 0; i < 9; i++) { const y = -4 - i * 10, L = (90 + 70 * hash(i, 3)) * e; streak(c, linePts(10 - 40 * u, y, 10 - L, y + (i - 4) * 3, 2, 10), v => (1 - v) * Math.min(1, v * 7) * (i % 2 ? 9 : 5) + .3, [K.ink, K.md, K.hi][i % 3]); } c.scale(1, .24); brush(c, arcPts(0, 0, 84 * e, 84 * e, .3, 6.2, 40), 16 * al, K.ink, 4, { dry: 4, peak: .9 }); brush(c, arcPts(0, 0, 80 * e, 80 * e, .5, 6, 40), 8 * al, K.md, 6, { dry: 3, peak: .9 }); c.globalAlpha = G; },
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
  // 剑花起手：脚下展开的花瓣剑阵
  shseal(c, p) {
    const K = lk(p.tm), t = p.t, e = out3(t * 4.5), G = c.globalAlpha, a = Math.min(1, t * 8) * clamp((p.life - t) * 3.2, 0, 1), R = 138 * e, s = t * .9; c.globalAlpha = G * a * .6; c.drawImage(wash(K.md), -R * 1.1, -R * .5, R * 2.2, R * .8); c.translate(0, 5); c.scale(1, .3);
    c.globalAlpha = G * a; for (const [r, w, col] of [[1, 15, K.ink], [1, 9, K.md], [.9, 3.4, K.hi]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke(); }
    for (let i = 0; i < 16; i++) { const o = i % 2, v = clamp(t * 6 - i * .1, 0, 1), [A, B] = petal(R * (o ? .58 : .84) * out3(v), o ? 7 : 15, 0, 14); c.save(); c.rotate(i / 16 * TAU + (o ? -s : s * .6)); c.translate(R * .05, 0); wFill(c, o ? K.hi : K.md, [...A, ...B.reverse()]); c.restore(); } c.globalAlpha = G;
  },
  // 剑格上聚起来的光球
  shorb(c, p, u) {
    const f = p.f; if (f.act !== p.B) { p.t = p.life; return; } const K = lk(p.tm), H = f.j.hF, T = f.j.tip, G = c.globalAlpha, t = p.t, e = out3(u * 1.6), a = Math.min(1, u * 8, (1 - u) * 9); c.translate(lerp(H.x, T.x, .12) * f.s, lerp(H.y, T.y, .12) * f.s); c.globalAlpha = G * a; const r = 7 + 13 * e; c.drawImage(glow(K.md), -r * 3.4, -r * 3.4, r * 6.8, r * 6.8); c.drawImage(glow(K.hi), -r * 2, -r * 2, r * 4, r * 4);
    for (let i = 0; i < 12; i++) { const q = (hash(i, 3) + t * 2.6) % 1, n = hash(i, 5) * TAU, d = 92 * (1 - q) + r; c.globalAlpha = G * a * Math.sin(q * Math.PI); streak(c, [0, .25, .5, .75, 1].map(v => [Math.cos(n) * (d + v * 26), Math.sin(n) * (d + v * 26)]), v => 3.4 * (1 - v) + .3, [K.hi, K.md, K.lt][i % 3]); }
    c.globalAlpha = G * a; c.fillStyle = K.md; blob2(c, 0, 0, r * .86); c.fillStyle = '#ffffff'; blob2(c, 0, 0, r * .66); for (const s of [1, -1]) { c.save(); c.rotate(s * .8 + t * 2.4 * s); c.scale(1, .36); c.strokeStyle = s > 0 ? '#ffffff' : K.hi; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.stroke(); c.restore(); } c.globalAlpha = G;
  },
  // 斜着滑过去的招式名横幅，按屏幕画，不跟镜头
  shband(c, p) {
    const K = lk(p.tm), t = p.t, h = Math.min(VH * .21, VW * .17, 130), x = -VW * 1.25 * (1 - out3(t * 6)) + (t - .4) * 46 + VW * 1.5 * Math.pow(clamp((t - .78) / .2, 0, 1), 2), w = VW * .62; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.translate(VW / 2 + x, Math.max(h * .5 + 52, VH * .27)); c.rotate(-.075); c.globalAlpha = 1;
    wFill(c, K.ink, [[-w, -h * .5], [w, -h * .5], [w, h * .5], [-w, h * .5]]); for (const s of [-1, 1]) { const y = s * h * .46; brush(c, linePts(-w, y, w, y, 0, 24), h * .13, K.ink, 4 + s, { dry: 5, peak: .5 }); wFill(c, K.md, [[-w, y - h * .045], [w, y - h * .045], [w, y + h * .045], [-w, y + h * .045]]); }
    c.font = `${h * .78}px "Ma Shan Zheng","STXingkai","Kaiti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffdf6'; c.fillText(p.s, 0, h * .03);
  },
  // 横贯全场的一道剑光：闪过时最亮，定住时收成一线，收剑后再涨开
  shslit(c, p) {
    const A = p.B, K = lk(p.tm), t = p.t, G = c.globalAlpha; if (A.fb && !p.b0) p.b0 = t; const on = t - 1.05, b = p.b0 ? clamp((t - p.b0) / .5, 0, 1) : 0; if (b >= 1) { p.t = p.life; return; }
    const g = out3(t * 9), k = clamp(on / .1, 0, 1), w = (b ? 15 * (1 - b) : 4.6 + 20 * Math.pow(1 - clamp(t / .24, 0, 1), 1.5) + 12 * k + (k ? 2 * Math.sin(t * 70) : 0)), R = 1500; c.rotate(-.165); c.globalAlpha = G * (1 - b * .4);
    if (p.back) { const gl = (.5 + .4 * k + .5 * clamp(1 - t * 4, 0, 1)) * (1 - b), H = 44 + 26 * k + 40 * clamp(1 - t * 4, 0, 1), q = c.createLinearGradient(0, -H, 0, H); q.addColorStop(0, K.md + '00'); q.addColorStop(.5, K.md); q.addColorStop(1, K.md + '00'); c.globalAlpha = G * Math.min(1, gl); c.fillStyle = q; c.fillRect(-R, -H, R * (1 + g), H * 2); c.globalAlpha = G; return; }
    c.globalAlpha = G; const x1 = -R + R * 2 * g; for (const [m, col] of [[1.75, K.ink], [1.35, K.md], [.95, K.hi], [.66, '#ffffff']]) streak(c, linePts(-R, 0, x1, 0, 0, 30), v => w * m * .5 * (v > .97 ? (1 - v) / .03 : 1), col);
    if (t < .5) { c.globalAlpha = G * (1 - t * 2); c.rotate(.165); for (let i = 0; i < 6; i++) { const y = (i - 2.5) * 13, l = p.L * (.5 + .5 * hash(i, 4)), o = 60 * out3(t * 3); streak(c, linePts(-l * .6 + o, y, l * .6 + o, y, 0, 12), v => Math.sin(v * 3.1) * (i % 2 ? 3 : 6), [K.hi, K.md, '#ffffff'][i % 3]); } c.rotate(-.165); }
    const f = clamp((on + .1) / .16, 0, 1); if (f > 0 && f < 1) { c.globalAlpha = G * Math.sin(f * Math.PI); streak(c, linePts(-520, 0, 520, 0, 0, 30), v => 34 * Math.pow(Math.sin(v * Math.PI), 1.6), '#ffffff'); } c.globalAlpha = G;
  },
  // 收剑后追上来的每一剑：两道交叉的细光
  shcut(c, p, u) { const K = lk(p.tm), G = c.globalAlpha, e = out3(u * 5), z = clamp((u - .3) / .7, 0, 1); c.globalAlpha = G * (1 - z * z); for (let i = 0; i < 2; i++) { const a = (hash(i, p.seed) - .5) * 2.4 + (i % 2 ? 1.2 : 0), l = p.r * (.7 + .6 * hash(i, p.seed + 2)); c.save(); c.rotate(a); c.translate(0, (hash(i, p.seed + 4) - .5) * 30); const q = linePts(-l, 0, lerp(-l, l, e), 0, 7, 16); for (const [w, col] of [[9, K.ink], [6, K.md], [3, '#ffffff']]) streak(c, q, v => w * (1 - z * .7) * Math.pow(Math.sin(clamp(v, .01, .99) * Math.PI), 1.1) + .2, col); c.restore(); } c.globalAlpha = G; bits(c, p.tm, 4, p.r, u, p.seed); },
  // 收花：光柱从剑光中心射开，地面裂开，剑花在中间一下子绽满
  shnova(c, p, u) {
    const K = lk(p.tm), G = c.globalAlpha, e = out3(u * 3), z = 1 - u; if (p.back) {
      c.save(); c.translate(0, -58); for (let i = 0; i < 15; i++) { const a = -Math.PI * (i + .2 + .6 * hash(i, 3)) / 15 + (i % 5 === 4 ? Math.PI : 0), w = (.022 + .05 * hash(i, 6)) * (1 - u * .8), l = 320 + 620 * e; c.globalAlpha = G * clamp(1.15 - u * 2.1, 0, 1) * (i % 4 ? .5 : .85); wFill(c, i % 4 ? K.md : K.hi, [[Math.cos(a) * 20, Math.sin(a) * 20], [Math.cos(a - w) * l, Math.sin(a - w) * l], [Math.cos(a + w) * l, Math.sin(a + w) * l]]); } c.globalAlpha = G * z; c.drawImage(glow(K.md), -260 * e, -200 * e, 520 * e, 400 * e); c.restore();
      c.save(); c.translate(0, -6); for (const o of [1, 0]) for (let i = 0; i < (o ? 9 : 7); i++) { const n = o ? 9 : 7, a = -Math.PI * (i + .5) / n, v = out3(clamp(u * 7 - Math.abs(i - (n - 1) / 2) * .12, 0, 1)), len = (o ? 205 : 130) * v * (1 + .12 * u), [A, B] = petal(len, len * .17, (i < n / 2 ? -1 : 1) * .7, 20); c.save(); c.rotate(a); c.translate(50 * out3(u * 1.3) * (u > .25 ? (u - .25) * 2 : 0), 0); const al = clamp(1.25 - u * 1.7, 0, 1), g = c.createLinearGradient(0, 0, len + 1, 0); g.addColorStop(0, K.b); g.addColorStop(.5, K.dk); g.addColorStop(1, K.lt); c.globalAlpha = G * al * .62; wFill(c, g, [...A, ...B.slice().reverse()]); c.globalAlpha = G * al; for (const q of [A, B]) { streak(c, q, x => 5.5 * Math.pow(Math.sin(clamp(x * .9 + .06, 0, 1) * Math.PI), .7) + .6, K.ink); streak(c, q, x => 3.4 * Math.pow(Math.sin(clamp(x * .9 + .06, 0, 1) * Math.PI), .7) + .4, K.hi); } c.restore(); } c.restore();
      return; }
    c.save(); c.translate(0, 5); c.scale(1, .26); for (const [r, w, col] of [[1, 24, K.md], [.9, 7, '#ffffff'], [.56, 8, K.hi]]) { c.globalAlpha = G * clamp(z * 1.5, 0, 1); c.strokeStyle = col; c.lineWidth = w * z + .5; c.beginPath(); c.arc(0, 0, 330 * e * r, 0, TAU); c.stroke(); } c.restore();
    // 地裂：先描亮边再压黑芯，黑地上也看得见
    for (const [w, col] of [[8, K.md], [3, K.ink]]) for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, l = (70 + 130 * hash(i, 3)) * Math.min(1, e * 1.3), y = 4 + 26 * hash(i, 7); c.globalAlpha = G * clamp(z * 2, 0, 1); streak(c, [[0, 6], [s * l * .3, 4 + y * .5 + 4 * (i % 3)], [s * l * .55, 4 + y * .55 - 3], [s * l, y]], v => w * (1 - v) * .5 + .3, col); }
    c.translate(0, -70); bits(c, p.tm, 44, 300, u, 6, .85); c.globalAlpha = G;
  },
  // 龙皮肤：龙跟着突袭的路线穿过每个敌人
  shdrake(c, p) { const K = DRG[p.tm]; if (!K) return; const out = clamp((p.t - p.life + .3) / .3, 0, 1); upGround(c, 0); drake(c, K, p.pts, p.t * p.sp, { s: .56, L: 290, a: (1 - out * out) * .92, out }); },
  // 龙皮肤：大招和第二道双连斩时，长龙从身后冲出去
  shrush(c, p) { const K = DRG[p.tm]; if (!K) return; const t = p.t, out = clamp((t - p.life + .35) / .35, 0, 1), h = 1150 * t * (1 - .28 * t); upGround(c, p.y); spiritDragon(c, K, d => { const x = -130 + h - d; return [x, Math.sin(x * .015 + .8) * 24 - 6]; }, { s: p.sc || .95, L: p.L || 470, k: t * 18, hi: clamp(h / (p.L || 470), .12, 1) * (1 - out * .7), a: 1 - out * out, jaw: .55 }); }
};
Object.assign(FX, SFX);
