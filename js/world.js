// 战斗模拟：角色状态机、判定、AI、弹道、波次、粒子
let W = null;
const ARENA = 860, GRAV = 1400;
const alive = a => a.filter(f => !f.dead);
const foes = f => (f.team ? W.heroes : W.foes).filter(t => !t.dead && !(t.spawn > 0));
const after = (t, fn) => W.sched.push({ t, fn });
function nearest(f, max = 1e9) { let b = null, d = max; for (const t of foes(f)) { const q = Math.abs(t.x - f.x); if (q < d) { d = q; b = t; } } return b; }

let uid = 1;
function gearPct(s) { const g = Save.d.gear[s]; return g ? (g.b * (1 + g.e * .12)) / 100 : 0; }
function heroStat(id) {
  const H = HERO[id], k = lvK(Save.d.lv), T = Tal.val(id), cr = .1 + gearPct('ch') * .5 + T.crit; // 暴击率满 100% 以后，多出来的一半加到暴击伤害上
  return { hp: Math.round(H.hp * k * (1 + gearPct('ar')) * (1 + T.hp)), atk: H.atk * k * (1 + gearPct('wp')) * (1 + T.atk), crit: Math.min(1, cr), cdm: 1.8 + Math.max(0, cr - 1) * .5 + T.cdm };
}
function base(x, team, D) {
  const f = { id: uid++, x, y: 0, vx: 0, vy: 0, dir: team ? -1 : 1, team, D, look: D.look, s: D.s, act: null, hurtT: 0, stunT: 0, downT: 0, inv: 0, slowT: 0, flash: 0, air: 0, ph: 0, at: rnd(2), cur: pose({}), tgt: pose({}), j: {}, clip: '', combo: 0, comboT: 0, trail: [], dead: 0, jumps: 0, ctl: { mx: 0 }, lane: rnd(-3, 5), poise: 0, spawn: 0 };
  solve(f.cur, WEAPON[D.look.wp].len, f.j, boneOf(D.look)); return f; // 出生当帧就要有骨骼，否则第一帧画不出来
}
function makeHero(id, x) {
  const D = HERO[id], s = heroStat(id), f = base(x, 0, D);
  const T = Tal.val(id); Object.assign(f, { h: id, tal: T, hp: s.hp, mhp: s.hp, atk: s.atk, crit: s.crit, def: D.def, msp: D.sp, cdm: s.cdm, cds: [0, 0, 0, D.sk[3].cd * .35 * (1 - T.cdr)], dashCd: 0, ai: rnd(.5), dir: 1 });
  // 外观每次都按当前选的皮肤现取，不存在角色身上，动作、重置和刷新都碰不到它。fix 只给皮肤预览图用
  let fix = null; return Object.defineProperty(f, 'look', { enumerable: true, get: () => fix || lookOf(id), set: v => { fix = v; } });
}
function spawn(k, x) {
  if (W.net && !Net.host && !Net.rx) return null; // 联机时敌人只由房主放出来
  const D = FOE[k], p = W.pow, f = base(clamp(x, W.x0 + 30, W.x1 - 30), 1, D);
  f.hp = f.mhp = Math.round(D.hp * p.hp * (D.boss ? .66 : W.stage > 0 ? 1.25 : 1)); f.atk = D.atk * p.atk * (D.boss ? 1 : W.stage ? 1.65 : 1); f.def = 0; f.k = k; f.spawn = D.boss ? 1.1 : .65; f.cdT = D.boss ? 1.3 : rnd(.15, .9); f.armor = D.armor;
  if (D.fly) f.y = f.fy = 56 + rnd(16); // 大约在英雄头顶的高度，站在地上也砍得到
  const l = W.heroes[W.lead]; if (l) f.dir = Math.sign(l.x - f.x) || 1;
  W.foes.push(f); if (W.net) Net.onSpawn(f); smoke(f.x, 18);
  if (D.boss) { W.boss = f; f.pmax = f.mhp * .2; Snd.play('warn'); banner(D.n, D.look.col); shake(8); }
  return f;
}

function newWorld(mode, theme) {
  if (mode !== 'train' && mode !== 'show') TRY = null; // 试穿不带出训练场
  W = { mode, theme, t: 0, heroes: [], foes: [], shots: [], zones: [], parts: [], sched: [], lead: 0, x0: 0, x1: ARENA, stop: 0, slow: 1, slowT: 0, dark: 0, shake: 0, flash: 0, fcol: '#fff', cam: { x: 200, vw: 600, z: 1 }, combo: 0, comboT: 0, maxCombo: 0, coins: 0, kills: 0, downs: 0, pow: { hp: 1, atk: 1 }, seg: -1, segs: [], boss: null, state: 'play', banner: null, bt: 0, loot: [], auto: false, time: 0 };
  return W;
}
function startStage(i, team) {
  const endless = i < 0; newWorld(endless ? 'endless' : 'stage', endless ? 1 : CHAP[i >> 2].t);
  W.stage = i; W.heroes = team.map((h, k) => makeHero(h, 150 - k * 46));
  if (endless) { W.wave = 0; W.segs = [{ q: [], a: 0 }]; W.pow = { hp: .9, atk: .9 }; }
  else { W.segs = STAGE[i].w.map((q, k) => ({ q: q.slice(), a: 260 + k * 900 })); W.pow = stagePow(i); W.total = STAGE[i].w.length; }
  if (i === 0 && Save.d.tut !== 2) { W.tut = { s: 0, t: 0 }; W.total = W.segs.length; }
  W.cam.x = 200; W.x0 = 0; W.x1 = endless ? 940 : 760; W.auto = !!Save.d.auto;
  banner(endless ? '无尽试炼' : STAGE[i].n, '#fff');
}

// ---------- 特效入口 ----------
const P = o => { if (W.parts.length < 420) W.parts.push(Object.assign({ t: 0, life: .5, vx: 0, vy: 0, g: 0 }, o)); };
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches ? .25 : 1; // 系统开了减弱动态效果时，晃动只留四分之一
const shake = v => { W.shake = Math.max(W.shake, v * RM); };
const kick = (x, y, z = 0) => { W.kvx = (W.kvx || 0) + x * 42 * RM; W.kvy = (W.kvy || 0) + y * 42 * RM; W.punch = Math.max(W.punch || 0, z * RM); };
const flash = (c, a) => { W.fcol = c; W.flash = a; };
const banner = (txt, col) => { W.banner = { txt, col, t: 0 }; };
function sparks(x, y, col, n, sp = 320) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * sp; P({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, life: rnd(.15, .36), r: rnd(1, 2.4) }); } }
function ink(x, y, n, sp = 200, dir = 0) { for (let i = 0; i < n; i++) P({ k: 'ink', x: x + rnd(-6, 6), y: y + rnd(-8, 8), vx: rnd(-1, 1) * sp + dir * sp * .7, vy: rnd(.2, 1.4) * sp, g: 900, life: rnd(.4, .9), r: rnd(1.5, 5) }); }
function smoke(x, r) { for (let i = 0; i < 8; i++) P({ k: 'dust', x: x + rnd(-r, r) * .5, y: rnd(40), vx: rnd(-60, 60), vy: rnd(10, 70), life: rnd(.4, .8), r: rnd(.5, 1) * r * .5, col: INK }); }
function dust(x, n) { for (let i = 0; i < n; i++) P({ k: 'dust', x, y: rnd(5), vx: rnd(-90, 90), vy: rnd(5, 40), life: rnd(.25, .5), r: rnd(3, 8), col: THEME[W.theme].dust }); }
function quake(x, col, r) { P({ k: 'shock', x, y: 0, r, col, life: .4 }); P({ k: 'crack', x, y: 0, r: r * .8, col, life: .9, seed: Array.from({ length: 9 }, () => rnd(-.5, .5)) }); for (let i = 0; i < r / 12; i++) P({ k: 'ink', x: x + rnd(-r, r) * .7, y: 2, vx: rnd(-60, 60), vy: rnd(120, 420), g: 1100, life: .7, r: rnd(2, 5) }); dust(x, 8); }
function fireCol(f) { for (let i = 0; i < 16; i++) P({ k: 'glow', x: f.x + f.dir * 26 + rnd(-14, 14), y: f.y + rnd(20, 60), vx: rnd(-30, 30), vy: rnd(200, 520), col: pick(['#ff4326', '#ffae3b']), life: rnd(.25, .5), r: rnd(8, 20) }); }
// 出刀：一两个很淡很短的残影，加上沿刀尖方向甩出的墨粒
function inkSwing(f) {
  P({ k: 'ghost', x: f.x - f.dir * 7, y: f.y, dir: f.dir, s: f.s, p: Object.assign({}, f.cur), look: f.look, life: f.look.mail ? .2 : .13, a: f.look.mail ? .3 : .2, ink: 1 });
  const t = f.trail, a = t[t.length - 1], b = t[Math.max(0, t.length - 4)]; if (!a || !b || a === b) return; const dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
  for (let i = 0; i < 9; i++) { const q = t[t.length - 1 - (Math.random() * Math.min(8, t.length) | 0)], v = rnd(90, 330); P({ k: 'ink', x: q[0], y: q[1], vx: dx / d * v + rnd(-40, 40), vy: dy / d * v + rnd(20, 110), g: 800, life: rnd(.2, .42), r: rnd(.7, 2.3), ...(f.look.shade && { sl: 1, col: [PAL[f.look.shade].ink, PAL[f.look.shade].vio, PAL[f.look.shade].sil][i % 3] }) }); }
}
// 拳影收小，打中的那一下在拳头和敌人接触的位置亮一下
function punchFx(f) { const t = foes(f).filter(e => (e.x - f.x) * f.dir > -10 && Math.abs(e.x - f.x) < 130 && e.y < 90).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0], y = (t ? t.y : f.y) + rnd(30, 66), x = t ? t.x - f.dir * 11 * t.s : f.x + f.dir * rnd(50, 76); fx('fist', f, { x: x - f.dir * 12, y, r: rnd(8, 12), life: .13 }); if (t) fx('tap', f, { x, y, r: rnd(15, 21), life: .12 }); }
const CUTS = [['d1', .5], ['d3', .52], ['d2', .5], ['airslash', .5], ['s_flash', .3], ['s_star', .44]];
function cutFx(x, col, i, me) { const a = (i % 2 ? 1 : -1) * rnd(.25, 1.1), y = rnd(40, 76); P({ k: 'fx', fn: 'hcut', x, y, a, r: rnd(105, 150), dir: 1, col, seed: Math.random() * 99 | 0, life: .34, tm: (me || W.heroes.find(h => h.h === 'ye') || 0).look?.fxs }); const f = me || W.heroes.find(h => h.h === 'ye'), d = i % 2 ? 1 : -1, c = CUTS[i % CUTS.length]; if (f) P({ k: 'ghost', x: x - d * 42, y: i % 3 ? rnd(0, 20) : rnd(40, 80), dir: d, s: f.s, p: sample(C[c[0]], c[1], {}), look: f.look, life: .3, a: 1, full: 1 }); }
function ghost(f, x = f.x, y = f.y, clip, u) { const p = clip ? sample(C[clip], u, {}) : Object.assign({}, f.cur); P({ k: 'ghost', x, y, dir: f.dir, s: f.s, p, look: f.look, life: .26 }); }
function ultStart(f) { W.dark = 1; W.punch = .13 * RM; W.slowT = .5; W.slow = .35; Snd.play('ult'); for (let i = 0; i < 20; i++) { const a = rnd(TAU); P({ k: 'glow', back: 1, x: f.x + Math.cos(a) * 90, y: 45 + Math.sin(a) * 90, vx: -Math.cos(a) * 240, vy: -Math.sin(a) * 240, col: f.look.col, life: .36, r: 9 }); } }

// ---------- 弹道 ----------
function shoot(f, o) {
  const a = o.a || 0, s = Object.assign({ x: f.x + f.dir * 26 * f.s, y: f.y + 47 * f.s, t: 0, life: 1, pierce: 1, h: 7, w: 10, dir: f.dir, team: f.team, src: f, hit: new Set(), col: f.look.col, sk: f.act && f.act.sk || 1 /* 伤害按射出那一刻的技能等级算 */, nor: !(f.act && f.act.sk) }, o);
  s.vy = (o.vy0 || 0) + Math.sin(a) * o.vx; s.vx = Math.cos(a) * o.vx * f.dir; W.shots.push(s); return s;
}
function arrow(f, o) { Snd.play('arrow'); return shoot(f, Object.assign({ kind: 'arrow', vx: o.sp || 860, life: .75 }, o)); }
const wave = (f, x, d) => shoot({ ...f, dir: d }, { src: f, kind: 'wave', x, y: 0, vx: 340, h: 26, w: 16, m: .8, kb: 120, up: 240, pierce: 9, life: 1.1 });
const crescent = (f, y) => { Snd.play('heavy'); shoot(f, { kind: 'moon', y: y + 14, vx: 480, h: 17, w: 20, m: .9, kb: 160, pierce: 9, life: 1.5 }); };

// ---------- 判定与伤害 ----------
// 受击范围的下沿。会飞的敌人身体画在高处，受击范围往下多留一截，地面的刀、箭、飞镖都能碰到
const low = t => t.D.fly ? Math.max(0, t.y - 40) : t.y;
function strike(f, b, o) {
  let n = 0; const me = f.real || f;
  for (const t of foes(f)) {
    const dx = (t.x - f.x) * f.dir, r = 12 * t.s;
    if (dx + r < b.x0 || dx - r > b.x1 || low(t) > f.y + b.y1 || t.y + 82 * t.s < f.y + b.y0) continue;
    if (o.once) { const S = me.act && (me.act.hit || (me.act.hit = new Set())); if (S) { if (S.has(t)) continue; S.add(t); } }
    const from = b.x0 < -60 ? Math.sign(t.x - f.x) || f.dir : f.dir;
    if (damage(me, t, o, from)) n++;
  }
  return n;
}
// 霸体：armor 写 1 是整招都有，写 [开始, 结束] 是只在这段时间有
const armored = A => !!A && !!A.d.armor && (A.d.armor === 1 || A.t >= A.d.armor[0] && A.t < A.d.armor[1]);
function damage(src, t, o, dir) {
  // 完美闪避：在攻击命中的一瞬间闪开，时间变慢，技能冷却缩短
  if (t.pd && t.inv > 0 && src.team && !t.dead && o.m) perfect(t);
  if (t.act && t.act.d.inv) return false; // 标了 inv 的招式出手期间不受伤
  if (t.dead || (t.inv > 0 && !(o.thru && t.team)) /* thru：天罚的持续剑气不受敌人起身保护影响 */ || t.spawn > 0 || W.state !== 'play' || !o.m) return false;
  const mid = t.y + 46 * t.s, px = t.x - dir * 8 * t.s;
  // 盾兵：正面格挡，震地、虎啸等破盾技或背后攻击有效
  if (t.D.shield && !t.stunT && !t.air && !o.brk && dir === -t.dir && !(t.act && t.act.t > .5)) { t.guard = (t.guard || 0) + 1; Snd.play('block'); sparks(px, mid, '#ffe2a0', 6, 220); if (t.guard % 2) text(t.x, mid + 30, '格挡', '#cfc6bd', 14); if (t.guard > 5) { t.guard = 0; t.stunT = 1.6; t.act = null; text(t.x, mid + 40, '破盾！', '#ffd34a', 20); } return true; }
  if (W.net) { const r = Net.hit(src, t, o, dir, px, mid); if (r !== undefined) return r; } // 联机：谁挨打谁算，敌人挨打由房主算
  let d = src.atk * o.m * rnd(.92, 1.08) * (1 - t.def); const crit = !src.team && Math.random() < src.crit; if (crit) d *= src.cdm || 1.8;
  if (o.sk) d *= o.sk; else if (src.act && src.act.sk) d *= src.act.sk;
  const nor = !src.team && (o.src ? o.nor : src.act && !src.act.sk); // 这一下是不是普攻
  if (!src.team) d *= Tal.mul(src, t, dir, nor); else if (t.tal) d *= 1 - t.tal.red;
  if (!W.net) { if (!t.team && W.heroes[W.lead] !== t) d *= .45; if (!src.team && W.heroes[W.lead] !== src) d *= .6; }
  if (t.stunT > 0 && t.D.boss) d *= 1.35;
  d = Math.max(1, Math.round(d)); t.hp -= d; if (W.mode === 'train') trainHit(src, t, d, dir); if (W.tut && W.tut.hold && t.team && !W.auto) t.hp = Math.max(1, t.hp); if (W.mode === 'train') t.hp = Math.max(1, t.hp); if (!t.D.boss) t.flash = .1; else if (W.t - (t.lf || 0) > .2) { t.flash = .055; t.lf = W.t; } t.hpShow = 2.5;
  if (t.hp <= 0 && t.tal && t.tal.undy && !t.undy) { t.undy = 1; t.hp = 1; t.inv = 2; text(t.x, t.y + 112, '不屈', '#ffd34a', 20, 1); Snd.play('up'); }
  if (!src.team && src.tal) { const H = W.heroes.find(h => h.id === src.id); if (H && !H.dead) { if (nor && src.tal.flow) for (let i = 0; i < 4; i++) H.cds[i] = Math.max(0, H.cds[i] - src.tal.flow); if (t.hp <= 0 && src.tal.leech) H.hp = Math.min(H.mhp, H.hp + H.mhp * src.tal.leech); } }
  if (W.net) Net.onHit(src, t, d, crit, o.m > 2, dir, nor); if (!src.team && (!W.net || Net.mine(src))) { W.combo++; W.comboT = 2.2; W.maxCombo = Math.max(W.maxCombo, W.combo); }
  hitText(t, d, crit, o.m > 2);
  const big = (o.m >= 1.8 || crit || o.stop >= .09) && !o.light; hitFx(src, t, o, dir, big, px, mid);
  if (o.slow) t.slowT = src.tal && src.tal.u === 'yu' ? Math.max(o.slow, 4) : o.slow;
  if (t.hp <= 0) { kill(t, dir, o); return true; }
  // 敌人出手前一刻不会被轻击打断：要么闪，要么用技能打断
  const ar = (t.team && t.act && t.act.d.tele && t.act.t > t.act.d.tele * .55 && o.m < 1.5 && !o.up && !o.stun) || t.armor || armored(t.act);
  if (t.D.boss && !t.stunT) { t.poise += d * (o.poise || 1); if (t.poise >= t.pmax) { t.poise = 0; t.stunT = 3.2; t.act = null; t.y = 0; t.vy = 0; text(t.x, mid + 60, '破防！', '#ffd34a', 24, 1); Snd.play('boom'); W.slowT = .35; W.slow = .3; shake(12); } }
  if (ar) { if (o.stun && !t.D.boss && o.brk) t.stunT = o.stun * .6; return true; }
  if (t.act) t.act = null;
  t.dir = -dir; t.vx = dir * (o.kb || 60); t.hurtT = (t.team ? .36 : .24) + (big && t.team ? .08 : 0); t.hv = big || (t.hv ? 0 : 1); if (Math.abs(t.vx) > 170 && t.y < 3) P({ k: 'fx', fn: 'skid', x: t.x, y: 0, dir, L: 62, col: THEME[W.theme].dust, seed: 1, life: .35 }); t.ht0 = 0; if (big) t.sqv = -2;
  if (o.up) { t.vy = o.up; t.y = Math.max(t.y, 1); t.air = 1; } else if (t.y > 2 && !t.D.fly) { t.vy = Math.max(t.vy, 150); t.air = 1; }
  if (t.D.fly) { t.air = 1; t.vy = Math.max(t.vy, 80); }
  if (o.stun && !(o.stun < .35 && t.stunT)) t.stunT = Math.max(t.stunT, o.stun * (t.team ? 1 : .6));
  if (!t.team) t.inv = Math.max(t.inv, .28);
  return true;
}
// 打击反馈：顿帧、镜头朝受力方向一顿、按武器区分的伤口和声音、挨打的人整个身子被带动
const KIND = { gsword: 'cut', jian: 'cut', long: 'cut', dagger: 'cut', halberd: 'cut', fblade: 'cut', spear: 'pierce', bow: 'pierce', ebow: 'pierce' };
function hitFx(src, t, o, dir, big, px, mid) {
  const lead = W.heroes[W.lead], mine = src === lead, me = t === lead, near = mine || me || o.stop > .05, kd = o.kind === 'star' ? 'cut' : o.kind === 'ice' || o.kind === 'arrow' ? 'pierce' : KIND[src.look.wp] || 'punch', col = t.team ? src.look.col : '#e0402c', y = mid + rnd(-10, 12), r = (big ? 62 : 38) * (o.light ? .8 : 1) * Math.sqrt(t.s);
  let a = o.cut; if (a === undefined && kd === 'cut' && src.trail && src.trail.length > 3) { const q = src.trail, m = q[q.length - 1], n = q[q.length - 4]; a = Math.atan2(-(m[1] - n[1]), (m[0] - n[0]) * dir); } if (a === undefined) a = rnd(-.5, .5);
  const at = { x: px, y, dir, col, seed: Math.random() * 99 | 0, tm: src.look.fxs };
  if (src.look.blaze) src.lit = W.t; // 只给画面用：拳套命中时亮一下
  const clean = src.look.clean; // 无尘命中只留一道细白青痕，不溅大片墨
  if (o.hk) { } else if (clean) P({ k: 'fx', fn: 'mark', ...at, r: r * (big ? 1.05 : .95), a, b: 4, w: big ? 3.2 : 2.2, life: big ? .32 : .2 }); else if (kd === 'cut') P({ k: 'fx', fn: 'hcut', ...at, r: r * (big ? 1.35 : 1.1), a, life: big ? .3 : .2 }); else if (o.kind === 'ice') P({ k: 'fx', fn: 'flake', ...at, r: 17, life: .4 }); else P({ k: 'fx', fn: kd === 'pierce' ? 'hpierce' : 'hpunch', ...at, r: r * (kd === 'pierce' ? .62 : src.h === 'quan' ? .5 : .7), a: o.vy ? -Math.atan2(s0(o.vy), Math.abs(o.vx)) : 0, life: big ? .3 : .2 });
  if (kd === 'punch' && !o.light) P({ k: 'fx', fn: 'tap', ...at, r: big ? 34 : 23, life: big ? .17 : .12 });
  if (big && near && !o.hk) P({ k: 'fx', fn: clean ? 'ring' : 'burst', ...at, r: r * (src.h === 'quan' ? .85 : 1.15), life: .26 });
  for (let i = 0, n = (big ? 12 : 6) >> (near ? 0 : 1); i < n; i++) { const q = rnd(-.75, .75), v = rnd(.35, 1) * (big ? 620 : 400); P({ k: 'spark', x: px, y, vx: dir * Math.cos(q) * v, vy: Math.sin(q) * v + 50, col: i % 3 ? col : '#fff6dc', life: rnd(.14, .34), r: rnd(1.2, 2.8) }); }
  ink(px, mid, (big ? 8 : 3) >> (clean ? 1 : 0), big ? 260 : 180, dir);
  const c = Math.min(1.35, 1 + (W.combo % 24) * .015); if (me) Snd.play('hurt'); Snd.play(kd === 'cut' ? (big ? 'cutbig' : 'cut') : kd === 'pierce' ? (big ? 'cutbig' : 'stick') : big ? 'thudbig' : 'thud', big ? 1 : c);
  if (near) { W.stop = Math.max(W.stop, o.stop || (big ? .085 : .05)); shake(big ? 6 : me ? 4 : 1.5); kick(dir * (big ? 9 : o.light ? 2 : 4), o.up > 250 ? 6 : big ? -3 : 0, big ? .035 : .008); if (mine) src.sqv = Math.min(src.sqv || 0, big ? -1.3 : -.6); }
  t.jit = Math.max(t.jit || 0, big ? .2 : .11); t.iv = (t.iv || 0) + dir * t.dir * (big ? 9 : 5.5) * (t.D.boss ? .45 : t.armor ? .7 : 1); // 霸体也会被打得晃一下
  if (me) { W.hurt = Math.max(W.hurt || 0, big ? 1 : .65); if (navigator.vibrate) try { navigator.vibrate(big ? 45 : 20); } catch (e) { } } else if (mine && big && navigator.vibrate) try { navigator.vibrate(16); } catch (e) { }
}
const s0 = v => v || 0;
// 伤害数字：小字号，飘在头顶外侧；短时间内的连续命中合并成一个数字，不挡住角色
function hitText(t, d, crit, heavy) {
  const q = t.dn; if (q && q.t < .32 && W.parts.includes(q)) { q.sum += d; if (crit && t.team && !q.crit) { q.crit = 1; q.col = '#ffd34a'; q.r = 12; q.life = .7; } q.s = short(q.sum); q.t = Math.min(q.t, .09); return; }
  const side = -t.dir;
  text(t.x + side * rnd(8, 20) * t.s, t.y + 104 * t.s + rnd(0, 8), short(d), t.team ? (crit ? '#ffd34a' : '#fff') : '#ff6b5e', crit ? 12 : heavy ? 10.5 : 8.5, crit); const p = W.parts[W.parts.length - 1]; if (p && p.k === 'text') { p.sum = d; p.vy = 46; p.life = crit ? .7 : .5; t.dn = p; }
}
const text = (x, y, s, col, r, crit) => P({ k: 'text', x, y, vy: 80, s: '' + s, col, r, life: crit ? .85 : .65, crit });
function kill(t, dir, o) {
  if (W.net) Net.onKill(t, dir, o); t.hp = 0; t.dead = 1; t.act = null; const up = (o && o.up || 160) * .6, sp = (o && o.kb || 120);
  // 剪影碎成肢体飞散
  const j = t.j, seg = [['sh', 'hip', 6], ['eF', 'hF', 3], ['eB', 'hB', 3], ['kF', 'fF', 3.2], ['kB', 'fB', 3.2], ['hip', 'kF', 4.4]];
  if (j.sh) { for (const [a, b, r] of seg) { const A = j[a], B = j[b]; P({ k: 'limb', x: t.x + t.dir * t.s * (A.x + B.x) / 2, y: t.y - t.s * (A.y + B.y) / 2, a: Math.atan2(A.y - B.y, (B.x - A.x) * t.dir), l: Math.hypot(A.x - B.x, A.y - B.y) * t.s, r: r * t.s, vx: dir * sp * rnd(.4, 1.5) + rnd(-60, 60), vy: up + rnd(60, 260), va: rnd(-14, 14), g: 1100, life: rnd(.9, 1.4) }); } P({ k: 'limb', x: t.x, y: t.y - t.s * j.head.y, a: 0, l: .1, r: 8.6 * t.s, vx: dir * sp * 1.2, vy: up + 240, va: 5, g: 1100, life: 1.4 }); }
  ink(t.x, t.y + 45 * t.s, t.D.boss ? 40 : 9, t.D.boss ? 420 : 240, dir);
  if (t.team) {
    W.kills++; const n = t.D.boss ? 26 : Math.round((t.D.sc || 1) * 2); for (let i = 0; i < n; i++) P({ k: 'coin', x: t.x, y: t.y + 40, vx: rnd(-130, 130), vy: rnd(150, 400), g: 900, life: 20, r: 4 });
    if (Math.random() < (t.D.elite ? 1 : .07)) P({ k: 'heart', x: t.x, y: t.y + 40, vx: rnd(-60, 60), vy: 260, g: 800, life: 20, r: 7 });
    if (Math.random() < (t.D.boss ? 1 : t.D.elite ? .55 : .03)) rollLoot(t.D.boss);
    if (!t.D.boss && W.state === 'play' && W.mode !== 'train') { const S = W.segs[W.seg], end = W.foes.every(e => e.dead || e === t) && (W.mode === 'endless' || (S && !S.q.length)); if (end) { W.slowT = .4; W.slow = .28; kick(dir * 8, 3, .07); fx('burst', t, { y: t.y + 46 * t.s, r: 110, col: INK, life: .4 }); } else if (W.slowT <= 0) kick(dir * 4, 2, .02); }
    if (t.D.bomb) explode(t);
    if (t.D.boss) { W.slowT = 1.3; W.slow = .22; flash('#fff', .8); shake(22); Snd.play('boom'); W.boss = null; for (const e of W.foes) if (!e.dead) { e.hp = 0; kill(e, 1, {}); } }
  } else {
    W.downs++; Snd.play('lose'); text(t.x, 100, t.D.n + ' 倒下', '#ff6b5e', 20);
    if (W.heroes[W.lead] === t && !W.net) { const k = W.heroes.findIndex(h => !h.dead); if (k >= 0) switchTo(k, true); }
  }
}
function explode(f) {
  if (f.boomed) return; f.boomed = 1; if (W.net && f.nid) Net.dead.add(f.nid); Snd.play('boom'); shake(10); quake(f.x, '#ff8a1f', 95); for (let i = 0; i < 12; i++) P({ k: 'glow', x: f.x + rnd(-40, 40), y: f.y + rnd(10, 70), vx: rnd(-80, 80), vy: rnd(0, 120), col: pick(['#ff8a1f', '#ffd34a', '#ff4326']), life: rnd(.2, .5), r: rnd(16, 36) });
  const byHero = f.dead; f.dead = 1;
  for (const t of (byHero ? [] : W.heroes).concat(W.foes)) if (t !== f && !t.dead && Math.abs(t.x - f.x) < 95 && Math.abs(t.y - f.y) < 90) damage({ ...f, act: null }, t, { m: t.team ? 2 : 1, kb: 260, up: 300, brk: 1 }, Math.sign(t.x - f.x) || 1);
}
function rollLoot(boss) { const s = pick(['wp', 'ar', 'ch']), lvl = W.stage < 0 ? Math.min(11, W.wave / 3) : W.stage, x = Math.random() + (boss ? .25 : 0), r = x > .97 ? 4 : x > .85 ? 3 : x > .6 ? 2 : x > .3 ? 1 : 0; W.loot.push({ s, r, e: 0, a: Gear.roll(r), b: Math.round(6 + lvl * 4 + r * (5 + lvl * .6) + rnd(4)) }); Snd.play('up'); text(W.heroes[W.lead].x, 130, '获得装备', RAR[r][1], 20); }
const RAR = [['凡品', '#b9b3ab'], ['良品', '#4fd67a'], ['珍品', '#4aa8ff'], ['绝品', '#c27bff'], ['神品', '#ffae2b']];

// ---------- 动作执行 ----------
function setClip(f, n) { if (f.clip !== n) { f.clip = n; f.ct = 0; } }
function start(f, d, sk) { f.act = { d, t: 0, i: 0, sk: sk || 0, i0: uid++ }; f.trail.length = 0; f.clip = ''; setClip(f, d.multi ? d.multi[0][0] : d.clip); if (!sk) shCount(f, d); if (W.net) Net.onStart(f); }
function switchTo(i, force) {
  if (W.net) return;
  const h = W.heroes[i]; if (!h || h.dead || i === W.lead || (!force && W.swCd > 0)) return; const o = W.heroes[W.lead];
  W.lead = i; W.swCd = .6; h.inv = Math.max(h.inv, .6); Snd.play('dash'); P({ k: 'shock', x: h.x, y: 0, r: 70, col: h.look.col, life: .4 }); text(h.x, 105, h.D.n, h.look.col, 20); if (o) o.ctl = { mx: 0 };
}
function trySkill(f, i) {
  if (f.dead || f.cds[i] > 0 || f.stunT > 0 || f.downT > 0 || (f.hurtT > 0 && i < 3) || (f.act && f.act.sk && !(i === 3 && !f.act.d.ult))) return false;
  const d = f.D.sk[i], t = nearest(f, 420); if (t && f.h !== 'yu' || t && Math.abs(t.x - f.x) < 330) { if (!f.ctl.mx) f.dir = Math.sign(t.x - f.x) || f.dir; }
  if (f.ctl.mx) f.dir = Math.sign(f.ctl.mx);
  start(f, d, skMul(Save.sk(f.h, i)) * (1 + f.tal.sk)); f.cds[i] = d.cd * (1 - f.tal.cdr); if (f.tal.u === 'yue') f.mom = W.t + 4; if (W.mode === 'show') f.cds[i] = .3; f.hurtT = 0; return true;
}
function perfect(t) {
  if (!t.pd || t !== W.heroes[W.lead] || !t.cds) return; t.pd = 0; W.slowT = .3; W.slow = .35; for (let i = 0; i < 4; i++) t.cds[i] = Math.max(0, t.cds[i] - 1.5); text(t.x, t.y + 112, '完美闪避', '#9ff0ff', 17, 1); Snd.play('ice'); W.perfect = (W.perfect || 0) + 1;
}
function tryDash(f) {
  if (f.dashCd > 0 || f.stunT > 0 || f.downT > 0 || (f.act && f.act.sk)) return; if (f.ctl.mx) f.dir = Math.sign(f.ctl.mx);
  f.act = null; f.flip = 0; f.hurtT = 0; f.dashT = .24; f.pd = 1; W.dashes = (W.dashes || 0) + 1; f.inv = Math.max(f.inv, .3); f.dashCd = .75; f.air = 0; Snd.play('dash'); dust(f.x, 5); if (W.net) Net.onMove(f, 'd');
  if (!f.team && W.foes.some(e => { const A = e.act, T = A && A.d.tele ? A.d.ev.find(v => v[0] >= A.d.tele - .02) : 0, q = T ? T[0] - A.t : 9; return q > 0 && q < .2 && Math.abs(e.x - f.x) < e.D.rng + 45; })) perfect(f);
}
function tryJump(f) {
  if (f.stunT > 0 || f.downT > 0 || f.hurtT > 0 || f.jumps >= 2 || (f.act && f.act.sk)) return; f.act = null; f.vy = f.jumps ? 430 : 480; f.y = Math.max(f.y, 1); f.jumps++; f.sqv = 2.4; Snd.play('jump'); dust(f.x, 4); if (W.net) Net.onMove(f, 'j'); if (f.jumps === 2) { f.flip = f.flip0 = (FLIP[f.look.wp] || FLIP.fist).t; P({ k: 'shock', x: f.x, y: f.y, r: 34, col: f.look.col, life: .25 }); }
}
function tryAttack(f) {
  if (f.stunT > 0 || f.downT > 0 || f.hurtT > 0 || f.dashT > 0 || f.act) return;
  if (f.ctl.mx) f.dir = Math.sign(f.ctl.mx); else { const t = nearest(f, f.D.rng + 60); if (t) f.dir = Math.sign(t.x - f.x) || f.dir; }
  if (f.y > 2) { f.flip = 0; start(f, f.D.air); if (f.D.air.float) f.vy = Math.max(f.vy, 90); return; }
  if (shReady(f)) { start(f, f.D.dbl); f.combo = 99; f.comboT = 1; return; }
  if (!f.set || f.comboT <= 0 || f.combo >= f.set.length) { f.combo = 0; f.alt = !f.alt; f.set = f.alt ? f.D.combo : f.D.combo2 || f.D.combo; } const c = f.set; start(f, c[f.combo++]); f.comboT = 1;
}

function stepFighter(f, dt) {
  if (f.dead) return;
  if (f.slowT > 0) { f.slowT -= dt; if (f.team) dt *= f.D.boss ? .8 : .5; }
  for (const k of ['inv', 'flash', 'hpShow', 'comboT', 'dashCd', 'flip']) if (f[k] > 0) f[k] -= dt; f.ct = (f.ct || 0) + dt; f.at += dt;
  if (f.spawn > 0) { f.spawn -= dt; anim(f, dt); return; }
  if (f.cds) for (let i = 0; i < 4; i++) if (f.cds[i] > 0) f.cds[i] -= dt;
  const ctl = f.ctl; let run = 0;
  if (f.stunT > 0) f.stunT -= dt;
  if (f.downT > 0) { f.downT -= dt; f.vx *= Math.exp(-dt * 9); if (f.downT <= 0) { f.inv = Math.max(f.inv, f.team ? .15 : .6); } }
  else if (f.hurtT > 0) { f.hurtT -= dt; if (f.y <= 0) { f.vx *= Math.exp(-dt * 7); if (Math.abs(f.vx) > 90 && Math.random() < .5) P({ k: 'dust', x: f.x, y: 2, vx: f.vx * .3, vy: rnd(10, 40), life: .3, r: rnd(2, 5), col: THEME[W.theme].dust }); } }
  else if (f.air) { if (f.team && Math.hypot(f.vx, f.vy) > 260 && Math.random() < .45) P({ k: 'ink', x: f.x + rnd(-8, 8), y: f.y + rnd(20, 60), vx: f.vx * .2, vy: f.vy * .2, g: 700, life: .4, r: rnd(1.2, 3.4) }); }
  else if (f.stunT > 0) f.vx *= Math.exp(-dt * 10);
  else if (f.dashT > 0) { f.dashT -= dt; f.vx = f.dir * 620; f.gT = (f.gT || 0) - dt; if (f.gT <= 0) { ghost(f); f.gT = .04; } if (f.dashT <= 0) f.vx = f.dir * 180; }
  else if (f.act) {
    const A = f.act, d = A.d, ar = A.sk ? 1 : atkRate(f); A.t += dt * ar; f.vx *= Math.exp(-dt * 14); // ar：疾风剑意只加快普攻
    if (d.mv && A.t > d.mv[0] && A.t < d.mv[1]) f.vx = f.D.dbl && !A.sk && foes(f).some(t => !t.dead && (t.x - f.x) * f.dir > -8 && (t.x - f.x) * f.dir < 34 + 12 * t.s && low(t) < 90) ? 0 : d.mv[2] * f.dir * ar; // 凌霄贴到敌人身前就不再往前挤，连招一直粘在身上
    if (d.free && ctl.mx) { f.vx = ctl.mx * 190; }
    if (d.leap && A.t > d.leap[0] && A.t < d.leap[1]) { const t = nearest(f); if (A.tx === undefined) A.tx = clamp(t ? t.x : f.x, W.x0 + 50, W.x1 - 50); f.vx = (A.tx - f.x) * 4; f.y = Math.sin((A.t - d.leap[0]) / (d.leap[1] - d.leap[0]) * Math.PI) * 210; f.vy = 0; }
    if (d.trailBody) { f.gT = (f.gT || 0) - dt; if (f.gT <= 0 && Math.abs(f.vx) > 250) { ghost(f); f.gT = .035; } }
    if (d.dashTo && A.dx !== undefined && A.t > d.dashTo[0] && A.t <= d.dashTo[1]) { f.vx = (A.dx - f.x) / Math.max(dt, d.dashTo[1] - A.t + dt); f.gT = (f.gT || 0) - dt; if (f.gT <= 0 && Math.abs(f.vx) > 250) { d.gh(f); f.gT = .03; } } // 定点冲刺：匀速到落点，正好停住
    if (d.echo && !f.team) { f.gE = (f.gE || 0) - dt; const mv = Math.abs(f.cur.y - (f.ey || 0)) + Math.abs(f.cur.rot - (f.er || 0)) * 16 + Math.abs(f.cur.w - (f.ew || 0)) * 8; if (f.gE <= 0) { if (mv > 7 && !f.dp) P({ k: 'ghost', x: f.x, y: f.y, dir: f.dir, s: f.s, p: Object.assign({}, f.cur), look: f.look, life: .2, a: .3 }); f.ey = f.cur.y; f.er = f.cur.rot; f.ew = f.cur.w; f.gE = .045; } }
    while (A.i < d.ev.length && A.t >= d.ev[A.i][0]) { const e = d.ev[A.i++][1]; if (A.sd) Net.seeded(A, e, f); else e(f); if (f.dead || f.act !== A) break; }
    if (f.act === A) {
      if (d.multi) for (const m of d.multi) if (A.t >= m[1]) A.m = m;
      if (A.t >= d.dur) { f.act = null; f.comboT = .45; if (d.end) f.combo = 99; if (f.team) f.cdT = f.D.boss ? rnd(.55, 1.25) * (f.hp < f.mhp * .5 ? .7 : 1) : rnd(...f.D.cd); }
      else if (!A.sk && !f.team && A.i >= d.ev.length && ctl.mx && A.t > d.dur * .7) f.act = null;
    }
  } else {
    const sp = (f.msp ?? f.D.sp) * (ctl.sp || 1) * (f.mslow > W.t ? .5 : 1) * (galeOn(f) ? 1.2 : 1); /* mslow：天罚剑阵减速，只影响移动 */ f.vx = lerp(f.vx, ctl.mx * sp, 1 - Math.exp(-dt * (f.y > 2 ? 7 : 18))); if (ctl.mx && !ctl.back) f.dir = Math.sign(ctl.mx); run = Math.abs(f.vx) > 22;
  }
  if (f.D.dbl && galeOn(f) && W.mode !== 'home') { f.gH = (f.gH || 0) - dt; if (f.gH <= 0 && (Math.abs(f.vx) > 110 || f.act && !f.act.sk) && !(f.act && f.act.d.vanish)) { f.gH = .055; P({ k: 'ghost', x: f.x - f.dir * 6, y: f.y, dir: f.dir, s: f.s, p: Object.assign({}, f.cur), look: f.look, life: .24, a: .42, tint: lf(f).md }); } } // 提速时身后拖着残影
  // 重力
  const leaping = f.act && f.act.d.leap;
  if (f.D.fly && !f.air && !f.stunT) { } else if ((f.y > 0 || f.vy > 0) && !leaping) {
    f.vy -= GRAV * (f.air ? .82 : 1) * dt; f.y += f.vy * dt;
    if (f.y <= 0) { f.y = 0; if (f.air) { f.air = 0; if (f.vy < -330 && !f.bounced) { f.vy = 150; f.y = 1; f.air = 1; f.bounced = 1; f.vx *= .5; dust(f.x, 7); f.sqv = -3; if (f.team) { Snd.play('slam', 1.3); fx('splash', f, { y: 0, r: 46, col: INK, life: .3 }); shake(2.5); } } else { f.vy = 0; f.bounced = 0; if (!f.D.fly) f.downT = f.team ? .55 : .3; dust(f.x, 4); } } else { if (f.vy < -250) { const q = clamp(-f.vy / 480, .6, 1.4); dust(f.x, 2 + Math.round(q * 3)); f.land = f.land0 = .16 + .12 * q; f.ldep = clamp(q * .95 - .2, .45, 1); f.sqv = -2.4 * q; } f.vy = 0; } f.jumps = 0; }
  } else if (!leaping) f.jumps = 0;
  f.x += f.vx * dt;
  const lo = W.x0 + 16 * f.s, hi = W.x1 - 16 * f.s; if ((f.x < lo || f.x > hi) && f.air && f.team && Math.abs(f.vx) > 150 && !f.D.boss) { const m = f.x < lo ? 1 : -1; f.x = m > 0 ? lo : hi; f.vx *= -.45; f.vy = Math.max(f.vy, 190); f.jit = .16; W.stop = Math.max(W.stop, .06); kick(-m * 7, 0, .02); Snd.play('slam'); fx('hpunch', f, { x: f.x - m * 14, y: f.y + 40, dir: m, r: 58, col: '#fff6dc', life: .3 }); ink(f.x, f.y + 40, 7, 260, m); } // 撞到边界会弹回来
  if (f.x < lo) f.x = lo; if (f.x > hi) f.x = hi;
  f.run = run; if (run) { f.gait = gaitOf(f); f.ph += dt * TAU / cadence(f) * (ctl.back ? -1 : 1); }
  anim(f, dt);
}
const JUMPW = { halberd: { aF: .55, w: 1.35 }, fist: { aF: -.5, eF: .9, aB: .8, eB: 1 } }, OWN = { gsword: 1, bow: 1, jian: 1, long: 1, fist: 1, dagger: 1 };
// 二段跳：每把兵器翻法不同。turn 是翻几圈（负数是后空翻），yaw 是直立旋身
const FLIP = { gsword: { t: .5, turn: 1 }, bow: { t: .5, turn: -1 }, fist: { t: .44, turn: 1 }, dagger: { t: .5, turn: 2 }, jian: { t: .5, yaw: 1 }, long: { t: .48, turn: 1 } };
const mixTo = (T, o, k) => { if (k > 0) for (const n in o) T[n] = lerp(T[n], o[n], k); };
// 腾空姿势：蹬地、收腿、展开、伸脚找地，由速度和离地时间连续决定
const PUSH = { lF: .22, kF: .12, lB: -.5, kB: .04 }, REACH = { lF: .55, kF: .3, lB: -.12, kB: .26 };
function airPose(f, T, wp) {
  sample(C[C['jump_' + wp] ? 'jump_' + wp : 'jump'], clamp((1 - f.vy / 480) / 2, 0, 1), T); const o = JUMPW[wp]; if (o && !C['jump_' + wp]) for (const n in o) T[n] += o[n]; T.rot = 0;
  const v = clamp(Math.abs(f.vx) / 230, 0, 1), mid = 1 - clamp(Math.abs(f.vy) / 420, 0, 1); T.lF += .22 * v * mid; T.kF -= .65 * v * mid; T.lB -= .5 * v * mid; T.kB -= .35 * v * mid; T.to += .1 * v * clamp(f.vy / 300, -.4, 1); // 跑动起跳时两腿跨开，原地跳则收腿
  if (f.jumps < 2) mixTo(T, PUSH, clamp(1 - (f.jt - .03) / .09, 0, 1)); if (f.vy < -480) T.aB += clamp((-f.vy - 480) / 300, 0, 1) * .45;
  if (f.vy < 0) { const tt = (f.vy + Math.sqrt(f.vy * f.vy + 2 * GRAV * f.y)) / GRAV; mixTo(T, REACH, EASE.io(clamp(1 - (tt - .03) / .15, 0, 1))); }
}
// 落地接跑步时，从和当前腿最接近的步伐相位开始跑，不会突然换腿
const RT = pose({});
function matchStride(f) {
  const c = f.cur, p0 = f.ph; let best = 1e9, bp = p0; for (let i = 0; i < 24; i++) { f.ph = i / 24 * TAU; runPose(f, RT); const g = Math.abs(c.lF - RT.lF) + Math.abs(c.lB - RT.lB) + .5 * (Math.abs(c.kF - RT.kF) + Math.abs(c.kB - RT.kB)); if (g < best) { best = g; bp = f.ph; } } f.ph = bp; f.step = Math.floor(bp / Math.PI);
}
// 旋身角度：起转和收势慢，中间快
function yawOf(A) {
  const d = A.d, Y = d.yaw; if (d.spin) { const u = A.t / d.spin; if (u >= 1) return 0; const t = A.t, a = .26, e = d.spin - .2, k = (TAU * d.turns - Math.PI) / (e - a + .14); return t < a ? Math.PI * Math.pow(t / a, 2) : t < e ? Math.PI + k * (t - a) : Math.PI + k * (e - a + (t - e) - 1.5 * (t - e) * (t - e)); }
  if (Y && Y[0].length) { let r = 0; for (const y of Y) if (A.t > y[0] && A.t < y[1]) r = TAU * y[2] * EASE.io((A.t - y[0]) / (y[1] - y[0])); return r; } // 一招里转好几次
  if (!Y || A.t <= Y[0] || A.t >= Y[1]) return 0; return TAU * Y[2] * EASE.io((A.t - Y[0]) / (Y[1] - Y[0]));
}
function anim(f, dt) {
  const T = f.tgt, wp = f.look.wp, A = f.act; let key, bd = .12;
  const guard = (wp === 'gsword' || wp === 'halberd') && W.foes.length && W.mode !== 'home' && W.mode !== 'show';
  const id = guard ? 'guard_gsword' : { gsword: 'idle_gsword', bow: 'idle_bow', fist: 'idle_fist', dagger: 'idle_dagger', jian: 'idle_jian', long: 'idle_long', halberd: 'idle_gsword' }[wp] || 'idle_mob';
  if (f.land > 0) f.land -= dt;
  if (f.downT > 0) {
    if (f.downT < .34) { key = 'getup'; if (f.clip !== key) f.gu = f.downT; setClip(f, key); sample(C.getup, 1 - f.downT / Math.max(.05, f.gu), T); T.w = T.aF + .9; T.wf = 1; bd = .06; }
    else { key = 'down'; setClip(f, key); sample(C.down, clamp(f.ct / .45, 0, 1), T); T.w = 1.5; T.wf = 1; bd = .07; }
  }
  else if (f.air) { // 被击飞：身体随速度翻转，四肢松垮地拖在后面
key = 'air'; setClip(f, key); const v = clamp(f.vy / 420, -1, 1), q = Math.sin(f.ct * 13 + f.id); sample(C.air, (1 - v) / 2, T);
    T.rot = -Math.min(.3, f.ct * .25); T.aF += q * .22; T.aB -= q * .22; T.lF += q * .16; T.lB -= q * .16; { if (f.clip0 !== 'air') f.aw = f.cur.w; let d = (T.aF + T.eF * .5 - f.aw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; f.aw += d * (1 - Math.exp(-dt * 6)); T.w = f.aw; } T.wf = 1; bd = .07;
  }
  else if (f.hurtT > 0) { const n = f.hv ? 'hurt2' : 'hurt'; if (f.clip !== n || f.ht0 < f.hurtT) { f.clip = ''; setClip(f, n); f.hn = (f.hn || 0) + 1; } f.ht0 = f.hurtT; key = n + f.hn; sample(C[n], clamp(f.ct * 3.2, 0, 1), T); bd = .035; }
  else if (f.stunT > 0) { key = 'stun'; setClip(f, key); sample(C.stun, (f.at * 1.2) % 1, T); }
  else if (f.dashT > 0) { key = 'dash'; setClip(f, key); sample(C[wp === 'long' ? 'dash_long' : wp === 'dagger' || wp === 'bow' ? 'slip' : 'dash'], 1 - f.dashT / .24, T); bd = .05; }
  else if (A) {
    const d = A.d; bd = .075;
    if (A.m) { key = A.m[0] + A.m[1]; setClip(f, A.m[0]); sample(C[A.m[0]], clamp((A.t - A.m[1]) / (A.m[2] - A.m[1]), 0, 1), T); }
    else if (d.flurry && A.t > .24 && A.t < 1.38) { const q = (A.t - .24) / .104, n = q | 0, L = d.flurry; key = L[n % L.length]; setClip(f, key); sample(C[key], .2 + (q - n) * .46, T); key += n; T.x += 4 + Math.sin(q * 3) * 3; bd = .045; }
    else { const e = d.flurry && A.t >= 1.38; key = e ? 's_final' : d.clip; setClip(f, key); sample(C[key], e ? clamp((A.t - 1.38) / .62, 0, 1) : clamp(A.t / (d.flurry ? .24 : d.dur), 0, 1), T); }
    if (d.spin && A.t < d.spin) { const q = yawOf(A), k = clamp((d.spin - A.t) * 8, 0, 1) * clamp(A.t * 9, 0, 1); T.lF = lerp(T.lF, .2 + .16 * Math.cos(q), k); T.kF = lerp(T.kF, .42 + .14 * Math.cos(q), k); T.lB = lerp(T.lB, -.62 + .2 * Math.cos(q), k); T.kB = lerp(T.kB, 1 - .3 * Math.cos(q), k); T.y += 2.5 * (1 - Math.cos(q * 2)) * k; }
    if (d.flut && T.y > 8) { const q = Math.sin(A.t * 46); T.aF += q * .16; T.aB -= q * .2; T.kB += q * .12; T.hd += q * .03; }
    key += '#' + A.i0;
  }
  else if (f.y > 3 && !f.D.fly) { // 腾空姿势由上升/下落速度连续决定
    f.jt = f.key === 'jump' || f.key === 'flip' ? (f.jt || 0) + dt : dt; const F = FLIP[wp];
    if (f.flip > 0 && F) { key = 'flip'; setClip(f, key); const u = 1 - f.flip / f.flip0; sample(C['flip_' + wp], u, T); T.rot = F.turn ? TAU * F.turn * EASE.io(clamp((u - .04) / .9, 0, 1)) : .16 * Math.sin(u * Math.PI); bd = .1; }
    else { bd = f.key === 'flip' ? .16 : f.key === 'jump' ? .1 : .06; key = 'jump'; setClip(f, key); airPose(f, T, wp); }
  }
  else if (f.run) { key = 'run-' + f.gait; if (f.key === 'jump' || f.key === 'flip') { matchStride(f); f.rl = 1; } else if (!(f.land > 0)) f.rl = 0; setClip(f, key); runPose(f, T); bd = .11;
    if (f.rl && f.land > 0) { const q = f.land / f.land0, k = Math.sin(Math.min(1, (1 - q) * 3.2 + .25) * Math.PI / 2) * q * f.ldep; T.to += .26 * k; T.hd -= .14 * k; T.lF += .2 * k; T.kF += .42 * k; T.lB += .2 * k; T.kB += .42 * k; T.aB -= .25 * k; } // 跑动落地：顺着步子屈膝卸力
    const h = Math.floor(f.ph / Math.PI); if (h !== f.step) { f.step = h; if (!f.team && Math.abs(f.vx) > 150) P({ k: 'dust', x: f.x - f.dir * 4, y: 2, vx: -f.dir * rnd(20, 60), vy: rnd(8, 26), life: .3, r: rnd(2, 4.5), col: THEME[W.theme].dust }); } }
  else if (f.land > 0) { key = 'land'; setClip(f, key); sample(C[OWN[wp] ? 'land_' + wp : 'land'], 1 - f.land / f.land0, T); sample(C[OWN[wp] ? 'land_' + wp : 'land'], 1, RT); mixTo(T, { to: RT.to, bn: RT.bn, hd: RT.hd, lF: RT.lF, kF: RT.kF, lB: RT.lB, kB: RT.kB }, 1 - f.ldep); bd = .09; } // 跳得低就少蹲一点
  else { key = id; setClip(f, id); sample(C[id], (f.at * .42) % 1, T); bd = .2; }
  // 惯性过渡：切换动作时记下姿势差，再平滑消掉，既不跳变也不拖慢招式
  const off = f.off || (f.off = {}), cur = f.cur;
  if (key === f.key) { if (f.lsw) swapLegs(T); } else {
    // 全身纯黑，两条腿分不出前后，所以换动作时挑更顺的那种对应，避免双腿穿插
    const gap = (a, b, c, d) => Math.abs(cur[a] - T[c]) + Math.abs(cur[b] - T[d]), q = gap('lF', 'lB', 'lF', 'lB') + .4 * gap('kF', 'kB', 'kF', 'kB'), r = gap('lF', 'lB', 'lB', 'lF') + .4 * gap('kF', 'kB', 'kB', 'kF'); f.lsw = r < q - .2; if (f.lsw) swapLegs(T);
    f.key = key; f.bt = 0; f.bd = bd; for (const n of PK) { let d = cur[n] - T[n]; if (ANG.has(n)) { d %= TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; } off[n] = d; } }
  f.bt += dt; const r = 1 - EASE.io(clamp(f.bt / f.bd, 0, 1)); for (const n of PK) cur[n] = T[n] + off[n] * r;
  // 上身惯性：急停前倾、起步后仰，头发和盔缨也跟着摆
  const dv = (f.vx - (f.pvx || 0)) * f.dir; f.pvx = f.vx; f.lv = clamp((f.lv || 0) - dv * .011, -7, 7); f.lv += (-190 * (f.ln || 0) - 15 * f.lv) * dt; f.ln = clamp((f.ln || 0) + f.lv * dt, -.3, .3);
  if (!f.air && !(f.downT > 0)) { cur.to += f.ln * .7; cur.hd += f.ln * .6; }
  // 挨打的冲力叠在任何动作上：上身被打歪，头和手晚一拍甩出去
  f.iv = clamp((f.iv || 0) + (-330 * (f.im || 0) - 17 * (f.iv || 0)) * dt, -14, 14); f.im = clamp((f.im || 0) + f.iv * dt, -.6, .6); if (Math.abs(f.im) > .002 && !(f.downT > 0)) { cur.to += f.im * .8; cur.bn += f.im * .35; cur.hd += f.im * .5 + f.iv * .018; if (!A) { cur.aF -= f.im * .7; cur.aB -= f.im * .9; } }
  // 跟随与重叠：躯干先动，头和空着的手晚一拍甩到位，停下时再荡回来
  const tv = clamp((cur.to - (f.pto === undefined ? cur.to : f.pto)) / dt, -14, 14); f.pto = cur.to; f.dv = clamp((f.dv || 0) + (-300 * (f.dg || 0) - 19 * (f.dv || 0) - tv * 15) * dt, -9, 9); f.dg = clamp((f.dg || 0) + f.dv * dt, -.4, .4);
  if (!f.air && !(f.downT > 0)) { cur.hd += f.dg * .55; cur.bn += f.dg * .2; if (cur.g < .3 && wp !== 'bow' && wp !== 'ebow') { cur.aB += f.dg * .9; cur.eB += Math.abs(f.dg) * .5; } }
  f.clip0 = key;
  f.sway = clamp(f.ln * 2.5 + f.vy / 500 - Math.abs(f.vx) / 420 + Math.sin(f.at * 3) * .08, -1.3, 1.2);
  // 压缩与拉伸
  f.sqv = (f.sqv || 0) + (-420 * (f.sq || 0) - 24 * (f.sqv || 0)) * dt; f.sq = clamp((f.sq || 0) + f.sqv * dt, -.16, .14);
  const j = solve(cur, WEAPON[wp].len, f.j, boneOf(f.look));
  // 腾空时身体绕腰腹转，髋的高度跟着抛物线走；否则收腿和翻身会让整个人上下窜
  const inJ = key === 'jump' || key === 'flip'; f.pin = clamp((f.pin || 0) + (inJ ? dt / .09 : -dt / (f.y > 2 ? .12 : .05)), 0, 1);
  if (f.pin > 0) { const B = boneOf(f.look), h = B.tor * .5, q = EASE.io(f.pin), low = Math.max(j.fF.y, j.fB.y, j.kF.y, j.kB.y), dx = -h * Math.sin(cur.rot) * q; let dy = (-(B.ul + B.ll) * .93 - h * (1 - Math.cos(cur.rot)) - j.hip.y) * q; dy = Math.min(dy, f.y / f.s - low); for (const n in j) { j[n].x += dx; j[n].y += dy; } }
  // 刀尖不插进地里（震地除外）
  if (f.y < 3 && j.tip.y > -1 && !cur.rot && key.indexOf('stab') !== 0 && wp !== 'fist' && wp !== 'bow' && wp !== 'ebow') { const L = WEAPON[wp].len, q = clamp((-2 - j.hF.y) / L, -1, 1), s = Math.sin(cur.w) < 0 ? -1 : 1; cur.w = Math.acos(q) * s; j.tip.x = j.hF.x + L * Math.sin(cur.w); j.tip.y = j.hF.y + L * q; j.mid.x = j.hF.x + L * .35 * Math.sin(cur.w); j.mid.y = j.hF.y + L * .35 * q; }
  plant(f, dt); lockFeet(f, dt);
  // 掉头时身体真的转过来，而不是一帧镜像
  if (f.pdir !== undefined && f.pdir !== f.dir && !f.team && !f.air && !(f.downT > 0) && !cur.rot) f.tn = .13; f.pdir = f.dir; if (f.tn > 0) f.tn -= dt; if (f.air || cur.rot) f.tn = 0;
  if (key === 'flip' && FLIP[wp].yaw) { f.yr = TAU * EASE.io(1 - f.flip / f.flip0); if (f.yr > Math.PI) f.yr -= TAU; } else if (f.yr) { f.yr *= Math.exp(-dt * 20); if (Math.abs(f.yr) < .05) f.yr = 0; } // 旋身被出招打断时顺势转回来
  const th = (A ? yawOf(A) : 0) || f.yr || (f.tn > 0 ? Math.PI * EASE.io(f.tn / .13) : 0); f.dp = null; if (th) { f.sw3 = [j.tip.x - j.hip.x, j.tip.y, j.hip.x]; f.dp = turn3D(j, cur, th, f.look); }
  // 刀光：按刀身转过的角度补点，快挥时也是圆弧；只有挥动够快才有，蓄力时没有
  const tr = f.trail; while (tr.length && f.at - tr[0][4] > (f.look.clean && A && A.sk ? .2 : .1)) tr.shift();
  if (A && A.d.trail) {
    const H = j.hF, L = Math.hypot(j.tip.x - H.x, j.tip.y - H.y), n = [f.x + f.dir * f.s * H.x, f.y - f.s * H.y, Math.atan2(-(j.tip.y - H.y), (j.tip.x - H.x) * f.dir), L * f.s], l = f.lt; f.lt = n;
    if (l && f.ltA === A && A.t > (A.d.t0 || 0) && A.t < (A.d.t1 || 9) && !(A.d.ev.length === 2 && A.t < A.d.ev[1][0] - .09)) { let da = (n[2] - l[2]) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; if (Math.abs(da) * n[3] + Math.hypot(n[0] - l[0], n[1] - l[1]) * .5 > 6.5 * f.s) { const N = clamp(Math.ceil(Math.abs(da) / .28), 1, 10); for (let i = 1; i <= N; i++) { const u = i / N, a = l[2] + da * u, x = lerp(l[0], n[0], u), y = lerp(l[1], n[1], u); tr.push([x + Math.cos(a) * n[3], y + Math.sin(a) * n[3], x + Math.cos(a) * n[3] * .35, y + Math.sin(a) * n[3] * .35, f.at - dt * (1 - u)]); } } }
    f.ltA = A;
  }
  stepCloth(f, dt);
}
// 踩实地面：站立和出招时脚钉在原地，重心移动太多才迈一小步，不再滑步
const LB = {}, legB = (look, p, i) => { const B = boneOf(look); LB.ul = B.ul * (i ? p.m1 : p.l1); LB.ll = B.ll * (i ? p.m2 : p.l2); return LB; };
function plant(f, dt) {
  const j = f.j, cur = f.cur, hi = cur.y > lerp(12, 3, clamp(cur.pl, 0, 1)), free = f.y > 1 || f.run || f.air || f.downT > 0 || f.dashT > 0 || cur.rot || hi || f.D.fly || (f.act && f.act.d.spin) || f.spawn > 0;
  if (free) { f.feet = null; return; } const q = f.feet || (f.feet = [{}, {}]), quick = f.act && Math.abs(f.vx) > 110, ST = quick ? .07 : .1; // 突进出招时两脚可以同时跟上，不会被身体甩在后面
  [['kF', 'fF'], ['kB', 'fB']].forEach(([kn, ft], i) => {
    const o = q[i], want = f.x + f.dir * f.s * (j[ft].x - cur.x * cur.pl); if (j[ft].y < (cur.pl < .4 ? -12 : -6)) { o.x = undefined; return; }
    if (o.x === undefined || Math.abs(want - o.x) > 46 * f.s || o.dir !== f.dir) { o.x = o.w = want; o.t = 0; o.dir = f.dir; }
    const other = q[1 - i]; if (!(o.t > 0) && (quick || !(other.t > 0)) && Math.abs(want - o.x) > 9 * f.s && !(Math.abs(want - o.w) < 5 * f.s)) { o.t = o.d = ST; o.a = o.x; o.w = want; } // 目标没变就不重复迈步，够不着也不会来回抖
    let up = 0; if (o.t > 0) { o.t -= dt; const u = clamp(1 - o.t / o.d, 0, 1); o.x = lerp(o.a, want, EASE.io(u)); up = Math.sin(u * Math.PI) * 5; }
    const tx = legIK(j, kn, ft, (o.x - f.x) * f.dir / f.s, Math.min(-.5, j[ft].y) - up, legB(f.look, cur, i)); o.x = f.x + f.dir * f.s * tx;
  });
}

// ---------- AI ----------
function aiHero(f, idx, dt) {
  const c = f.ctl = { mx: 0 }, t = nearest(f), lead = W.heroes[W.lead], isLead = f === lead; f.ai -= dt;
  if (!t) { const gx = isLead ? W.x1 : lead.x - lead.dir * (50 + idx * 32); if (Math.abs(gx - f.x) > 30) c.mx = clamp((gx - f.x) / 60, -1, 1); return; }
  const d = Math.abs(t.x - f.x), dir = Math.sign(t.x - f.x) || 1, big = t.D.boss;
  for (const z of W.zones) if (z.team !== f.team && Math.abs(z.x - f.x) < z.w + 14 && z.t < .45 && z.t > 0 && Math.random() < .07) { c.mx = Math.sign(f.x - z.x) || 1; tryDash(f); return; }
  for (const s of W.shots) if (s.team !== f.team && s.y < 40 && Math.abs(s.x - f.x) < 80 && (f.x - s.x) * s.vx > 0 && Math.random() < .09) tryJump(f);
  if (f.ai <= 0 && !f.act) {
    f.ai = rnd(.25, .7); const near = foes(f).filter(e => Math.abs(e.x - f.x) < 200).length;
    const R = { yue: [90, 150, 80, 250], yu: [420, 150, 80, 300], quan: [60, 170, 200, 110], ye: [190, 260, 300, 300], chen: [150, 999, 240, 460], sheng: [300, 190, 190, 220] }[f.h];
    for (const i of [3, 2, 1, 0]) if (f.cds[i] <= 0 && d < R[i] && low(t) < 90 && (i < 3 || near >= 3 || big || t.D.elite) && (isLead || Math.random() < .6) && (!f.D.sk[i].heal || f.hp < f.mhp * .7)) { c.mx = 0; f.dir = dir; trySkill(f, i); return; }
  }
  if (!isLead && Math.abs(f.x - lead.x) > 420) { c.mx = Math.sign(lead.x - f.x); return; }
  const reach = f.D.rng + 12 * t.s;
  if (f.h === 'yu' && d < 85 && !big) { c.mx = -dir; if (Math.random() < .01) tryDash(f); if (f.x < W.x0 + 40 || f.x > W.x1 - 40) tryAttack(f); return; }
  if (d > reach) c.mx = dir; else { f.dir = f.act ? f.dir : dir; if (low(t) > 85 && f.h !== 'yu') tryJump(f); tryAttack(f); }
}
function aiFoe(f, dt) {
  const c = f.ctl = { mx: 0 }, t = nearest(f); if (!t || f.act || f.stunT > 0 || f.hurtT > 0 || f.downT > 0 || f.spawn > 0) return;
  const d = Math.abs(t.x - f.x), dir = Math.sign(t.x - f.x) || 1; f.cdT -= dt;
  if (f.D.fly) {
    if (f.air) return; if (f.sw) { const q = f.sw; q.t += dt; const u = q.t / .95; f.x = lerp(q.a, q.b, u); f.y = f.fy - Math.sin(Math.min(1, u) * Math.PI) * (f.fy - 26); f.dir = Math.sign(q.b - q.a) || 1; if (!q.h && strike(f, B4(26, 50, -26), { m: 1, kb: 110 })) q.h = 1; if (u >= 1) { f.sw = null; f.cdT = rnd(...f.D.cd); } return; }
    f.y += (f.fy + Math.sin(f.at * 4) * 8 - f.y) * Math.min(1, dt * 4); f.vy = 0; f.dir = dir; c.mx = d > 170 ? dir : d < 50 ? -dir * .5 : 0; c.back = 1; if (f.cdT <= 0 && d < 220) { f.sw = { t: 0, a: f.x, b: clamp(t.x + dir * 140, W.x0 + 20, W.x1 - 20) }; f.flash = .15; Snd.play('arrow'); if (W.net) Net.ev('w', f.id, f.x, f.sw.b); } return;
  }
  if (f.D.boss) {
    const p2 = f.hp < f.mhp * .5; if (p2 && !f.p2) { f.p2 = 1; banner('狂暴', f.look.col); Snd.play('warn'); shake(12); flash(f.look.col, .4); P({ k: 'shock', x: f.x, y: 0, r: 260, col: f.look.col, life: .6 }); }
    if (f.cdT <= 0) { f.dir = dir; let n = pick(f.D.ai(f, d, p2)); if (n === f.lastA) n = pick(f.D.ai(f, d, p2)); f.lastA = n; const a = f.D.acts[n]; start(f, a); if (a.warn) W.zones.push({ x: f.x + dir * a.warn / 2, w: a.warn / 2, t: .55, team: 1, kind: 'warn', src: f }); if (a.leap) W.zones.push({ x: clamp(t.x, W.x0 + 50, W.x1 - 50), w: 120, t: 1.27, team: 1, kind: 'warn', src: f }); return; }
    if (d > f.D.rng) c.mx = dir; else if (d < 50) c.mx = -dir * .6, c.back = 1; else f.dir = dir; return;
  }
  const busy = W.foes.filter(e => e.act && !e.dead).length;
  if (f.D.keep && d < f.D.keep && f.x > W.x0 + 50 && f.x < W.x1 - 50) { c.mx = -dir * .8; if (f.cdT < .3) c.mx = 0; }
  else if (d > f.D.rng * (f.cdT > .5 && !f.D.bomb && !f.D.keep ? 1.35 : .9)) c.mx = dir;
  if (c.mx === 0 || Math.abs(c.mx) < 1) f.dir = dir;
  if (f.cdT <= 0 && d < f.D.rng + 8 && t.y < 90 && (busy < 4 || f.D.bomb)) { f.dir = dir; c.mx = 0; start(f, pick(f.D.acts)); }
}

// ---------- 训练场 ----------
const TR = { hero: 'yue', foe: 'w', n: 1, fight: 0, cd: 0, speed: 1, bones: 0 }; // 选项在本次打开期间保留。fight：1 会还手，2 左右移动，3 两样都开
// 伤害统计：sum 累计，sec 是前面几段战斗的秒数，t0 到 t1 是当前这段的第一下和最后一下，on 表示正在打
const TSTAT = () => ({ sum: 0, hits: 0, max: 0, sec: 0, t0: 0, t1: 0, on: false });
// 停手 2.5 秒就暂停计时，并且去掉停手的那段，所以每秒伤害不会被发呆拉低；再打会接着累计
const trainSec = (R, live) => R.sec + (R.on ? (live ? W.t : R.t1) - R.t0 : 0);
function trainClear() { Object.assign(W.tr, TSTAT()); }
function trainHeal() { for (const f of W.foes) if (!f.D.post) { f.hp = f.hl = f.mhp; f.p2 = 0; f.poise = 0; } }
function startTrain() { newWorld('train', 0); if (!TRY) tryOn(); W.tr = { ...TSTAT(), mod: {} }; W.stage = 0; W.x1 = 900; W.cam.x = 420; W.heroes = [makeHero(TR.hero, 330)]; trainFoes(); if (VW > 500) banner('训练场', '#fff'); /* 竖屏上这块横幅会盖住伤害统计 */ }
// 临时属性只放在 W.tr.mod 里，W 一换就没了；正式属性永远从存档重新算，所以恢复默认不会有误差
// 以后接联机时，正式战斗只能用服务器算出的属性，不能收这里的数值
const ATTR = { hp: { n: '生命上限', lo: 1, hi: 999999, st: 100 }, atk: { n: '攻击力', lo: 1, hi: 99999, st: 5 }, def: { n: '减伤', lo: 0, hi: 90, st: 5, pc: 1 }, sp: { n: '移动速度', lo: 50, hi: 800, st: 10 }, crit: { n: '暴击率', lo: 0, hi: 100, st: 5, pc: 1 }, cdm: { n: '暴击伤害', lo: 100, hi: 1000, st: 10, pc: 1 } };
const r1 = v => Math.round(v * 10) / 10;
function attrBase(h) { const s = heroStat(h), D = HERO[h]; return { hp: s.hp, atk: r1(s.atk), def: r1(D.def * 100), sp: D.sp, crit: r1(s.crit * 100), cdm: r1(s.cdm * 100) }; }
// 返回 { v } 或 { err }。只认普通的十进制写法，别的一律退回
function attrParse(k, txt) {
  const A = ATTR[k], s = String(txt).normalize('NFKC').trim().replace(/%$/, '').trim(), u = A.pc ? '%' : ''; if (!s) return { err: '请填数字' }; if (/^-/.test(s)) return { err: '不能是负数' }; if (!/^\d{1,9}(\.\d{1,4})?$/.test(s)) return { err: '请填普通数字' };
  const v = k === 'hp' ? Math.round(+s) : r1(+s); return v < A.lo || v > A.hi ? { err: `范围 ${A.lo}${u} 到 ${A.hi}${u}` } : { v };
}
function attrPut(f) { // 先回到正式属性，再盖上临时数值
  const s = heroStat(f.h), m = W.tr.mod, D = f.D; f.mhp = m.hp ?? s.hp; f.atk = m.atk ?? s.atk; f.def = m.def === undefined ? D.def : m.def / 100; f.msp = m.sp ?? D.sp; f.crit = m.crit === undefined ? s.crit : m.crit / 100; f.cdm = m.cdm === undefined ? s.cdm : m.cdm / 100; f.hp = f.mhp;
}
// 换人或重置：统计归零，飞行物、残影、延时伤害和慢动作全部清掉，木桩回到原位
function trainReset() { trainClear(); W.parts = []; W.sched = []; W.zones = []; W.shots = []; W.dark = W.frz = W.gray = W.slowT = W.stop = W.flash = W.shake = W.punch = W.hurt = 0; trainFoes(); for (const e of W.foes) e.spawn = 0; }
// keep：只换皮肤时保留临时属性；换英雄一律清空
function trainHero(h, keep) { if (!keep || h !== TR.hero) W.tr.mod = {}; TR.hero = h; W.combo = W.comboT = 0; const o = W.heroes[0], f = makeHero(h, o.x); f.dir = o.dir; f.cds = [0, 0, 0, 0]; f.inv = .3; attrPut(f); W.heroes = [f]; W.lead = 0; trainReset(); smoke(f.x, 26); }
function trainFoes() {
  W.foes = []; W.zones = []; W.shots = []; W.sched = W.sched.filter(() => 0); W.boss = null; const D = FOE[TR.foe], n = D.boss ? 1 : TR.n;
  for (let i = 0; i < n; i++) { const e = spawn(TR.foe, 520 + i * 70); e.home = e.x; if (D.post) e.hp = e.mhp = 1e7; e.spawn = D.post ? 0 : .3; } // 木桩打不完；其他敌人用自己本来的生命值
}
function trainHit(src, t, d, dir) {
  if (!t.team || src.team) return; const R = W.tr; if (!R.on) { R.on = true; R.t0 = W.t; }
  R.t1 = W.t; R.sum += d; R.hits++; R.max = Math.max(R.max, d); t.sway = dir; t.lastHit = W.t; if (t.D.post) t.pv = (t.pv || 0) + dir * Math.min(9, 3 + d * .04);
}
// 左右移动：在原位两侧各 110 的范围里来回走，到头就转身
function patrol(f) { const lo = Math.max(W.x0 + 40, f.home - 110), hi = Math.min(W.x1 - 40, f.home + 110); if (!f.pm) f.pm = -1; if (f.x <= lo) f.pm = 1; if (f.x >= hi) f.pm = -1; }
function trainFoe(f, dt) {
  f.home = f.home ?? f.x; /* Boss 叫来的帮手没有原位，就用出现的地方 */ f.ctl = { mx: 0 }; if (f.D.post) { f.pv = (f.pv || 0) + (-170 * (f.pa || 0) - 6 * (f.pv || 0)) * dt; f.pa = clamp((f.pa || 0) + f.pv * dt, -.5, .5); f.x = f.home; return; }
  if (TR.fight & 1) {
    aiFoe(f, dt); if (!(TR.fight & 2) || f.act || f.cdT <= 0 || f.hurtT > 0 || f.air || f.downT > 0 || f.stunT > 0) return;
    patrol(f); f.ctl.back = 0; f.ctl.mx = f.pm; return; // 两样都开：出招间隙左右走动，准备好了就上前出招
  }
  if (f.act && !f.act.d.leap) f.act = null;
  const h = W.heroes[0], dx = f.home - f.x; if (f.hurtT > 0 || f.air || f.downT > 0 || f.stunT > 0) return;
  if (TR.fight & 2) { patrol(f); f.bk = 0; f.ctl.mx = f.pm; return; }
  if (W.t - (f.lastHit ?? -9) > 1.2 && Math.abs(dx) > (f.bk ? 6 : 40)) { f.bk = 1; f.ctl.mx = Math.sign(dx) * .9; } else { f.bk = 0; f.dir = Math.sign(h.x - f.x) || f.dir; }
}
// 敌人扣到 1 点就不再往下掉（在 damage 里），只有木桩每帧回满；主角打不死；冷却可以关掉
function trainStep(dt) { for (const f of W.foes) if (f.D.post) f.hp = f.mhp; { const R = W.tr; if (R.on && W.t - R.t1 > 2.5) { R.sec = trainSec(R); R.on = false; } } const h = W.heroes[0]; if (!h) return; h.hp = Math.min(h.mhp, Math.max(1, h.hp) + h.mhp * .25 * dt); if (!TR.cd) for (let i = 0; i < 4; i++) h.cds[i] = Math.min(h.cds[i], .25); }

// ---------- 每帧 ----------
function stepWorld(dt) {
  if (W.net) Net.pre(dt);
  W.rt = (W.rt || 0) + dt; if (W.tr) dt *= TR.speed;
  for (const k of ['flash', 'bt']) if (W[k] > 0) W[k] -= dt * 1.8; W.shake *= Math.exp(-dt * 9); W.punch = (W.punch || 0) * Math.exp(-dt * 7); W.hurt = Math.max(0, (W.hurt || 0) - dt * 2.4); { const h = Math.min(dt, .02); W.kvx = (W.kvx || 0) + (-520 * (W.kx || 0) - 30 * (W.kvx || 0)) * h; W.kvy = (W.kvy || 0) + (-520 * (W.ky || 0) - 30 * (W.kvy || 0)) * h; W.kx = clamp((W.kx || 0) + W.kvx * h, -16, 16); W.ky = clamp((W.ky || 0) + W.kvy * h, -14, 14); } for (const f of W.foes) { if (f.jit > 0) f.jit -= dt; const q = f.hl === undefined ? f.hp : f.hl; f.hl = q > f.hp ? (f.hpShow > 2.15 ? q : Math.max(f.hp, q - f.mhp * dt * .9)) : f.hp; } for (const f of W.heroes) if (f.jit > 0) f.jit -= dt; if (W.banner && (W.banner.t += dt) > 1.7) W.banner = null;
  W.dark = Math.max(0, W.dark - dt * .75);
  // 凌霄的大招：敌人和飞行物定住，画面褪色。招式断了或打完就马上解除
  if (W.frz > 0 && (W.state !== 'play' || W.frzF.dead || W.frzF.act !== W.frzA)) W.frz = 0;
  W.gray = clamp((W.gray || 0) + (W.frz > 0 && W.heroes[W.lead] === W.frzF ? dt * 14 : -dt * 7), 0, 1); if (W.frz > 0) W.dark = Math.max(W.dark, .45);
  if (W.stop > 0) { W.stop -= dt; stepParts(dt * .3); return; } // 顿帧时人停住，墨点火星还在慢慢飞
  if (W.slowT > 0) { W.slowT -= dt; dt *= W.slow; }
  W.t += dt; if (W.state === 'play' && W.mode !== 'home') W.time += dt; if (W.swCd > 0) W.swCd -= dt; if (W.comboT > 0 && (W.comboT -= dt) <= 0) W.combo = 0;
  for (let i = W.sched.length - 1; i >= 0; i--) if ((W.sched[i].t -= dt) <= 0) W.sched.splice(i, 1)[0].fn();
  const L = W.heroes[W.lead], frz = W.frz > 0; if (frz) W.frz -= dt;
  W.heroes.forEach((f, i) => {
    if (f.dead) return; if (W.state !== 'play') { f.ctl = { mx: 0 }; } else if (W.mode === 'home') { f.ctl = { mx: 0 }; if (!f.act) { f.x += (f.home - f.x) * Math.min(1, dt * 5); f.dir = 1; if (W.t > (W.pose || 3)) { W.pose = W.t + rnd(3, 5.5); const q = pick(W.heroes); if (!q.act) start(q, pick(q.D.combo.slice(0, 3))); } } } else if (i === W.lead && !W.auto) { f.ctl = { mx: W.mode === 'show' ? 0 : Input.mx }; if (W.mode !== 'show') Input.apply(f); } else if (W.net && i !== W.lead) Net.follow(f, dt); else if (W.mode !== 'show') aiHero(f, i, dt);
    stepFighter(f, dt);
  });
  for (const f of W.foes) { if (f.dead) continue; if (frz) { if (f.flash > 0) f.flash -= dt; continue; } if (W.mode === 'show') { f.hp = f.mhp; f.ctl = { mx: 0 }; if (!f.air && !f.downT && f.hurtT <= 0) { f.x += (f.home - f.x) * dt * 3; f.dir = Math.sign(W.heroes[0].x - f.x) || 1; } } else if (W.mode === 'train') trainFoe(f, dt); else if (W.state === 'play') W.net && !Net.host ? Net.foe(f, dt) : aiFoe(f, dt); else f.ctl = { mx: 0 }; stepFighter(f, dt); }
  W.foes = W.foes.filter(f => !f.dead);
  for (let i = 0; i < W.foes.length; i++) for (let k = i + 1; k < W.foes.length; k++) { const a = W.foes[i], b = W.foes[k], d = b.x - a.x, m = 15 * (a.s + b.s); if (Math.abs(d) < m && a.y < 5 && b.y < 5) { const q = (d >= 0 ? 1 : -1) * (m - Math.abs(d)) * dt * 2.2; if (!a.D.boss) a.x -= q; if (!b.D.boss) b.x += q; } }
  // 弹道
  for (const s of W.shots) {
    if (frz && (s.enemy || s.src && s.src.team)) continue; s.t += dt; if (s.back && s.t > s.life * .42) { const sx = s.src.x - s.x; if (!s.ret) { s.ret = 1; s.hit.clear(); } s.vx += Math.sign(sx) * 3600 * dt; s.vx = clamp(s.vx, -720, 720); s.vy += (s.src.y + 46 - s.y) * dt * 30; s.vy *= .9; if (Math.abs(sx) < 24 && s.t > s.life * .6) s.t = 99; }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < 0 && !s.back) { s.y = 0; s.t = 99; if (s.boom) { P({ k: 'fx', fn: 'splash', x: s.x, y: 0, dir: 1, r: 46, tm: s.src.look && s.src.look.fxs, col: s.col, seed: Math.random() * 99 | 0, life: .3 }); ink(s.x, 4, 3, 220); for (const t of foes(s)) if (Math.abs(t.x - s.x) < 42 && low(t) < 60 && !s.hit.has(t)) damage(s.src, t, s, s.dir); } }
    if (!s.ghost) for (const t of foes(s)) if (!s.hit.has(t) && Math.abs(t.x - s.x) < s.w + 13 * t.s && s.y + s.h > low(t) && s.y - s.h < t.y + 84 * t.s) { s.hit.add(t); const ok = damage(s.src, t, s, Math.sign(s.vx) || s.dir); if (ok && s.onHit) s.onHit(t); if (!ok && s.sure) { s.hit.delete(t); continue; } if (--s.pierce <= 0) { s.t = 99; break; } }
    if (s.kind === 'fire' || s.kind === 'ice') P({ k: 'glow', x: s.x, y: s.y + rnd(-8, 8), vx: rnd(-20, 20), vy: rnd(-20, 30), col: s.col, life: .25, r: s.kind === 'ice' ? 13 : 16 });
    if (s.kind === 'ice' && Math.abs(s.x - (s.fx ?? s.x - 60)) > 44) { s.fx = s.x; P({ k: 'fx', fn: 'frost', tm: s.src.look && s.src.look.fxs, x: s.x - s.dir * 20, y: 0, dir: s.dir, col: s.col, seed: Math.random() * 99 | 0, life: 1, back: 1 }); }
    if (s.kind === 'wave') P({ k: 'ink', x: s.x, y: 2, vx: rnd(-30, 30), vy: rnd(160, 330), g: 1100, life: .4, r: rnd(2, 5) });
  }
  W.shots = W.shots.filter(s => s.t < s.life && s.x > W.x0 - 200 && s.x < W.x1 + 200);
  // 延时区域
  for (const z of W.zones) { if (frz && z.team) continue; z.t0 = z.t0 || z.t; z.t -= dt; if (z.t <= 0 && !z.done) { z.done = 1; if (z.kind !== 'warn') zoneHit(z); } }
  W.zones = W.zones.filter(z => !z.done);
  stepParts(dt); if ((W.mode === 'stage' || W.mode === 'endless') && !(W.net && !Net.host)) director(dt); if (W.mode === 'train') trainStep(dt);
  // 镜头
  if (W.mode === 'stage' || W.mode === 'endless' || W.mode === 'train') { const c = W.cam, l = W.net ? Net.eye() : W.heroes[W.lead]; let gx = l.x + l.dir * 34; if (W.boss) gx = lerp(gx, W.boss.x, .28); const a = W.x0 + c.vw / 2, b = W.x1 - c.vw / 2 + (VW > VH && !Input.kb ? 85 : 0); c.z += ((W.boss ? (VW > VH ? .86 : .94) : 1) - c.z) * dt * 3; gx = a > b ? (W.x0 + W.x1) / 2 : clamp(gx, a, b); c.x += (gx - c.x) * (1 - Math.exp(-dt * 5)); }
}
function zoneHit(z) {
  const c = { fire: '#ff7a1f', meteor: '#ff5a1f', rock: '#ffb347', clone: '#b07bff' }[z.kind], zc = z.col || z.kind === 'clone' && z.src.look.shade && z.src.look.col || c; Snd.play('boom'); shake(z.kind === 'meteor' ? 10 : 6); if (z.kind === 'clone') { const k = { dir: 1, col: z.src.look.col, tm: z.src.look.fxs }; P({ k: 'fx', fn: 'cloud', x: z.x, y: 0, r: 80, seed: 3, life: .55, bits: 1, ...k }); P({ k: 'fx', fn: 'xcut', x: z.x, y: 44, r: 85, n: 3, seed: 5, life: .4, ...k }); petals(z.x, 30, z.src, 10); } quake(z.x, zc, z.w);
  if (z.kind === 'fire' || z.kind === 'meteor') P({ k: 'col', x: z.x, y: 0, r: z.w, col: zc, life: .5 });
  if (z.kind === 'rock' || z.kind === 'meteor') ink(z.x, 20, 12, 260); if (z.kind === 'clone') smoke(z.x, 60);
  for (const t of foes(z)) if (Math.abs(t.x - z.x) < z.w + 8 * t.s && t.y < 150) damage({ ...z.src, act: null }, t, z.o, Math.sign(t.x - z.x) || 1);
}
function stepParts(dt) {
  const L = W.heroes[W.lead];
  for (const p of W.parts) {
    if (p.A && p.f.act !== p.A) p.t = Math.max(p.t, p.life - .1);
    p.t += dt; if (p.hold) { const h = p.hold; if (h.f.act === h.A && p.t < h.t) { h.o = h.o || tipArc(h.f, p); p.x = h.f.x + h.f.dir * h.o[0]; p.y = h.f.y + h.o[1]; p.dir = h.f.dir; } else p.hold = 0; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; if (p.va) p.a += p.va * dt;
    if (p.k === 'spark') { p.vx *= .93; p.vy *= .93; }
    if ((p.k === 'limb' || p.k === 'coin' || p.k === 'heart' || p.k === 'ink') && p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) * .35; p.vx *= .6; if (p.va) p.va *= .5; if (p.k === 'ink') { p.vx = p.vy = p.g = 0; p.flat = 1; } }
    // 战利品自动吸附（原作被吐槽要手动捡）
    if ((p.k === 'coin' || p.k === 'heart') && p.t > .55 && L && !L.dead) { const dx = L.x - p.x, dy = L.y + 40 - p.y, d = Math.hypot(dx, dy) || 1; p.g = 0; const v = 260 + p.t * 420; p.vx = dx / d * v; p.vy = dy / d * v; if (d < 24) { p.t = 99; if (p.k === 'coin') { W.coins += Math.round(2 + Math.max(0, W.stage) * .8); Snd.play('coin'); } else { for (const h of W.heroes) if (!h.dead) h.hp = Math.min(h.mhp, h.hp + h.mhp * .15); text(L.x, 110, '+生命', '#6bf08e', 18); Snd.play('heal'); } } }
  }
  W.parts = W.parts.filter(p => p.t < p.life);
}
// 联机时以走在最前面、还站着的那个人为准
const front = () => W.net ? Net.front() : W.heroes[W.lead];
function director(dt) {
  if (W.state !== 'play') return; const L = front();
  if (!W.heroes.some(h => !h.dead)) { W.state = 'lose'; if (W.net) Net.ev('l'); after(1.3, () => UI.result(false)); return; }
  const n = alive(W.foes).length;
  if (W.mode === 'endless') {
    if (n === 0 && !W.brk) { W.brk = 1.6; if (W.wave) { for (const h of W.heroes) { if (h.dead) { h.dead = 0; h.hp = h.mhp * .3; h.x = L.x; h.y = 0; h.downT = 0; h.act = null; } h.hp = Math.min(h.mhp, h.hp + h.mhp * .14); } } }
    if (W.brk > 0 && (W.brk -= dt) <= 0) { W.brk = 0; W.wave++; const w = W.wave; W.pow = { hp: 1.3 * Math.pow(1.14, w) * soft(w * 2.5), atk: 1.3 * Math.pow(1.1, w) }; banner('第 ' + w + ' 波', '#fff'); if (w % 5 === 0) spawn(String((w / 5 - 1) % 3 + 1), L.x + (L.x > 470 ? -250 : 250)); else { let b = 3 + w * .9; const pool = 'g' + (w > 1 ? 's' : '') + (w > 2 ? 'a' : '') + (w > 3 ? 'hb' : '') + (w > 5 ? 'cB' : ''); while (b > 0 && W.foes.length < 9) { const k = pick(pool); b -= FOE[k].sc; spawn(k, rnd(W.x0 + 60, W.x1 - 60)); } } }
    return;
  }
  const S = W.segs[W.seg];
  if (!S || (S.done && W.seg < W.segs.length - 1)) {
    const N = W.segs[W.seg + 1]; W.x1 = Math.max(W.x1, N.a + ARENA); W.go = 1;
    if (L.x > N.a + 120) { W.seg++; W.go = 0; W.x0 = N.a; W.x1 = N.a + ARENA; for (const h of W.heroes) if (!h.dead) h.x = Math.max(h.x, N.a + 20); nextBatch(N); }
  } else if (!S.done && n <= 2 && S.q.length && !W.boss) nextBatch(S);
  else if (!S.done && n === 0 && !S.q.length) {
    S.done = 1;
    if (W.seg === W.segs.length - 1) { W.state = 'win'; W.auto = false; if (W.net) Net.ev('v', W.time, W.downs); Snd.play('up'); banner('胜利', '#ffd34a'); after(2.2, () => UI.result(true)); }
    else { if (W.net) Net.ev('g'); for (const h of W.heroes) if (!W.net || Net.mine(h)) regroup(h, L.x); }
  }
}
// 一段打完：倒下的归队，站着的回一点血
function regroup(h, x) { if (h.dead) { h.dead = 0; h.hp = h.mhp * .4; h.x = x - 30; h.y = 0; h.vx = h.vy = 0; h.air = 0; h.stunT = h.hurtT = h.downT = 0; h.inv = 1; text(h.x, 110, h.D.n + ' 归队', '#6bf08e', 18); } else h.hp = Math.min(h.mhp, h.hp + h.mhp * .08); }
function nextBatch(S) { const q = S.q.shift(), L = front(); [...q].forEach((k, i) => { const side = i % 3 === 2 ? -1 : 1; let x = L.x + side * (150 + i * 42 + rnd(30)); if (x < W.x0 + 30 || x > W.x1 - 30) x = L.x - side * (130 + i * 38); if (Math.abs(clamp(x, W.x0 + 30, W.x1 - 30) - L.x) < 80) x = L.x + (L.x > (W.x0 + W.x1) / 2 ? -1 : 1) * 200; spawn(k, x); }); }
