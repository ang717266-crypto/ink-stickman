// 第 4 到第 23 章：新敌人、二十个章节 Boss、八十关和等级曲线。前三章在 actions.js 里，数值不动
// ---------- 新敌人 ----------
const quick = (t, x, m, o, snd) => [t, f => { strike(f, B4(x), { m, kb: 120, ...o }); Snd.play(snd || 'slash'); }];
const zone = (f, x, w, t, kind, o, col) => W.zones.push({ x: clamp(x, W.x0 + 30, W.x1 - 30), w, t, team: 1, src: f, kind, col, o });
const mark = f => { const h = alive(W.heroes); return h.length ? pick(h).x : f.x; };
Object.assign(FOE, {
  n: { n: '影忍', hp: 120, atk: 15, sp: 150, s: 1, rng: 165, cd: [1.5, 2.7], sc: 1.5, look: { ...RED, ...EB.slim, col: '#8a63c9', eye: '#d8b6ff', hd: 'hood', wp: 'dagger' }, acts: [{ clip: 'd4', dur: .95, tele: .5, trail: 1, mv: [.52, .74, 760], ev: [[.52, () => Snd.play('dash')], ...[.56, .63, .7].map(t => [t, f => strike(f, B4(62, 78, -40), { m: 1, kb: 150, once: 1 })])] }] },
  f: { n: '掷火影', hp: 110, atk: 14, sp: 84, s: 1.04, rng: 310, keep: 170, cd: [2, 3.2], sc: 1.5, look: { ...RED, ...EB.slim, col: '#ff7a2a', eye: '#ffd34a', hd: 'mane', wp: 'claw' }, acts: [{ clip: 'toss', dur: 1.1, tele: .5, ev: [[.54, f => { shoot(f, { kind: 'fire', vx: 330, m: 1, kb: 110, h: 15, life: 1.6 }); Snd.play('arrow'); }]] }] },
  m: { n: '影巫', hp: 105, atk: 15, sp: 78, s: 1.02, rng: 360, keep: 210, cd: [2.4, 3.8], sc: 1.6, look: { ...RED, ...EB.tall, col: '#3f9aa8', eye: '#a9f4ff', hd: 'spike', wp: 'club' }, acts: [{ clip: 'ecast', dur: 1.3, tele: .5, ev: [[.45, f => { Snd.play('warn'); zone(f, mark(f), 46, .85, 'fire', { m: 1.1, kb: 60, up: 260 }, '#2f9fb8'); }]] }] },
  r: { n: '狂刀影', hp: 185, atk: 15, sp: 118, s: 1.1, rng: 62, cd: [1.2, 2.1], sc: 1.9, look: { ...RED, ...EB.imp, col: '#d6403a', th: 1.1, hd: 'spike', wp: 'fblade' }, acts: [{ clip: 'ehit', dur: 1.35, tele: .45, trail: 1, multi: [['ehit', 0, .68], ['d2', .68, 1], ['d3', .96, 1.35]], mv: [.36, 1.05, 130], ev: [quick(.44, 74, .7), quick(.76, 74, .7), quick(1.1, 80, 1, { kb: 220, up: 180 }, 'heavy')] }] },
  k: { n: '重戟影', hp: 330, atk: 21, sp: 72, s: 1.2, rng: 106, cd: [1.6, 2.7], sc: 2.5, look: { ...RED, ...EB.wall, col: '#5f8fb5', eye: '#cfeaff', hd: 'helm', wp: 'halberd' }, acts: [eatk('esweep', 1.15, .68, B4(112, 78, -40), { m: 1, kb: 260 }, [.55, .75, 220], 'heavy'), eatk('ethrust', 1.05, .66, B4(128, 60), { m: 1.1, kb: 220 }, [.58, .72, 320])] },
  E: { n: '铁甲巨影', hp: 760, atk: 28, sp: 74, s: 1.55, rng: 200, cd: [1.6, 2.6], sc: 4.6, armor: 1, elite: 1, look: { ...RED, ...EB.ogre, col: '#8fa3b8', eye: '#eaf4ff', th: 1.4, hd: 'bucket', wp: 'hammer' }, acts: [
    { clip: 'eleap', dur: 1.6, tele: .5, leap: [.5, 1.35], ev: [[.5, f => { const t = nearest(f); Snd.play('jump'); if (t) W.zones.push({ x: clamp(t.x, W.x0 + 50, W.x1 - 50), w: 95, t: .85, team: 1, kind: 'warn', src: f }); }], [1.35, f => { f.y = 0; f.vy = 0; strike(f, B4(95, 90, -95), { m: 1.2, kb: 240, up: 260 }); Snd.play('boom'); shake(10); quake(f.x, '#9fb4c8', 100); }]] },
    eatk('esweep', 1.05, .65, B4(135, 80, -40), { m: 1, kb: 300 }, [.5, .72, 300], 'heavy')] }
});

// ---------- 招式工坊：每个 Boss 从这里挑几招，再配自己的颜色、速度和出招习惯 ----------
const MV = {
  slam: (c, w = 170) => ({ clip: 'eslam', dur: 1.4, tele: .85, trail: 1, ev: [[.9, f => { strike(f, B4(w, 90, -20), { m: 1.2, kb: 250, up: 250 }); Snd.play('boom'); shake(12); quake(f.x + f.dir * w * .6, c, 110); }]] }),
  waves: c => ({ clip: 'eslam', dur: 1.5, tele: .85, trail: 1, ev: [[.9, f => { strike(f, B4(160, 90, -20), { m: 1.2, kb: 250, up: 250 }); Snd.play('boom'); shake(13); const x = f.x + f.dir * 90; quake(x, c, 110); wave(f, x, 1); wave(f, x, -1); }], [1.15, f => { wave(f, f.x, 1); wave(f, f.x, -1); }]] }),
  sweep: (w = 165) => eatk('esweep', 1.1, .64, B4(w, 78, -50), { m: 1, kb: 360, up: 110 }, [.54, .74, 300], 'heavy'),
  whirl: c => ({ clip: 'esweep', dur: 2, tele: .6, trail: 1, multi: [['esweep', 0, .85], ['d4', .85, 1.15], ['esweep', 1.15, 1.6], ['d4', 1.6, 2]], mv: [.6, 1.7, 210], ev: [.64, .94, 1.24, 1.54].map((t, i) => [t, f => { strike(f, B4(125, 85, -125), { m: i < 3 ? .6 : 1.1, kb: i < 3 ? 70 : 320, up: i < 3 ? 0 : 260 }); Snd.play('heavy'); if (i === 3) quake(f.x, c, 110); }]) }),
  leap: (c, w = 130) => ({ clip: 'eleap', dur: 1.6, tele: .45, leap: [.48, 1.32], ev: [[.48, () => Snd.play('jump')], [1.32, f => { f.y = 0; f.vy = 0; strike(f, B4(w, 90, -w), { m: 1.35, kb: 290, up: 320, stun: .35 }); Snd.play('boom'); shake(16); quake(f.x, c, w + 20); }]] }),
  combo: c => ({ clip: 'esweep', dur: 1.5, trail: 1, tele: .45, multi: [['esweep', 0, .7], ['sw2', .7, 1.05], ['sw4', 1.05, 1.5]], mv: [.3, 1.35, 140], ev: [quick(.45, 138, .8, {}, 'heavy'), quick(.87, 134, .8, {}, 'heavy'), [1.32, f => { strike(f, B4(150, 90), { m: 1.3, kb: 260, up: 280 }); Snd.play('boom'); shake(9); quake(f.x + f.dir * 80, c, 90); }]] }),
  claws: () => ({ clip: 'ehit', dur: 1.45, tele: .42, trail: 1, multi: [['ehit', 0, .66], ['d2', .66, .98], ['d3', .94, 1.45]], mv: [.36, 1.1, 200], ev: [quick(.42, 120, .7), quick(.74, 120, .7), quick(1.08, 130, 1.1, { kb: 220, up: 280 }, 'heavy')] }),
  rush: () => ({ clip: 'd4', dur: 1.15, tele: .5, trail: 1, trailBody: 1, warn: 480, mv: [.55, .85, 1150], ev: [[.56, () => Snd.play('dash')], ...[.58, .65, .72, .8].map(t => [t, f => strike(f, B4(90, 90, -90), { m: 1.1, kb: 200, up: 240, once: 1 })])] }),
  // 冲过去再折回来，第二下前会停一拍
  twice: () => ({ clip: 'd4', dur: 1.9, tele: .5, trail: 1, trailBody: 1, warn: 420, multi: [['d4', 0, 1], ['d4', 1, 1.9]], mv: [.55, .8, 1100], ev: [[.56, () => Snd.play('dash')], ...[.58, .66, .74].map(t => [t, f => strike(f, B4(90, 90, -90), { m: .9, kb: 120, up: 200, once: 1 })]), [1, f => { const t = nearest(f); if (t) f.dir = Math.sign(t.x - f.x) || 1; f.act.hit = null; W.zones.push({ x: f.x + f.dir * 210, w: 210, t: .5, team: 1, kind: 'warn', src: f }); }], ...[1.5, 1.56, 1.62, 1.68].map((t, i) => [t, f => { if (!i) Snd.play('dash'); f.x = clamp(f.x + f.dir * 95, W.x0 + 30, W.x1 - 30); strike(f, B4(70, 90, -110), { m: 1, kb: 220, up: 240, once: 1 }); }])] }),
  // 化墨消失，出现在目标身后再出刀，落点有圈
  blink: c => ({ clip: 'ecast', dur: 1.7, tele: .4, trail: 1, multi: [['ecast', 0, .62], ['ehit', .62, 1.7]], ev: [[.3, f => { Snd.play('warn'); const t = nearest(f); f.act.bx = clamp((t ? t.x + t.dir * -90 : f.x), W.x0 + 40, W.x1 - 40); W.zones.push({ x: f.act.bx, w: 75, t: .75, team: 1, kind: 'warn', src: f }); }], [.58, f => { smoke(f.x, 40); f.x = f.act.bx; const t = nearest(f); if (t) f.dir = Math.sign(t.x - f.x) || 1; smoke(f.x, 40); Snd.play('dash'); }], [1.06, f => { strike(f, B4(130, 90, -40), { m: 1.2, kb: 230, up: 230 }); Snd.play('heavy'); quake(f.x + f.dir * 50, c, 70); }]] }),
  moon: () => FOE[2].acts.moon,
  fan: (c, n = 5) => ({ clip: 'toss', dur: 1.15, tele: .48, ev: [[.52, f => { for (let i = 0; i < n; i++) shoot(f, { kind: 'fire', vx: 360, a: (i - (n - 1) / 2) * .17, m: .8, kb: 110, h: 17, life: 2, tint: c }); Snd.play('boom'); }]] }),
  volley: () => ({ clip: 'sh2', dur: 1.5, tele: .55, ev: [.58, .8, 1.02].map(t => [t, f => { for (const y of [30, 62]) arrow(f, { m: .7, kb: 90, sp: 520, enemy: 1, y: f.y + y }); }]) }),
  pillar: (c, n = 6) => ({ clip: 'ecast', dur: 1.45, tele: .5, ev: [[.35, f => { Snd.play('warn'); const x = mark(f), d = Math.sign(x - f.x) || 1; for (let i = 0; i < n; i++) zone(f, x + d * (i - 1) * 85, 36, .78 + i * .14, 'fire', { m: .95, kb: 60, up: 320 }, c); }]] }),
  // 从自己脚下向两边一圈圈炸开，贴身或者拉远都能躲
  ripple: c => ({ clip: 'raise', dur: 1.8, tele: .6, ev: [[.4, f => { Snd.play('warn'); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) zone(f, f.x + s * i * 92, 40, .6 + i * .2, 'fire', { m: 1, kb: 70, up: 290 }, c); }]] }),
  rocks: c => ({ clip: 'ecast', dur: 1.5, tele: .5, ev: [[.3, () => { Snd.play('boom'); shake(8); }], [.5, f => { const x = mark(f); for (let i = 0; i < 6; i++) zone(f, x + rnd(-170, 170), 42, .95 + i * .16, 'rock', { m: .9, kb: 110, up: 160, stun: .3 }, c); }]] }),
  rain: c => ({ clip: 'raise', dur: 1.9, tele: .6, ev: [[.3, () => Snd.play('warn')], [.6, f => { const n = 9, s = (W.x1 - W.x0) / n, k = Math.random() * n | 0; for (let i = 0; i < n; i++) if (i !== k) zone(f, W.x0 + s * (i + .5), s * .46, 1.35 + (i % 3) * .35, 'meteor', { m: 1.1, kb: 90, up: 260 }, c); }]] }),
  call: (k, n = 2) => ({ clip: 'ecast', dur: 1.2, tele: .4, ev: [[.5, f => { Snd.play('warn'); if (alive(W.foes).length < 5) for (let i = 0; i < n; i++) spawn(k, f.x + (i % 2 ? 1 : -1) * (90 + i * 20)); }]] })
};
// near / far：离得近或远时从里面挑；rage：半血以后加进来的招
function boss(key, n, hp, atk, sp, s, look, acts, near, far, rage, o) {
  FOE[key] = { n, hp, atk, sp, s, rng: 135, boss: 1, armor: 1, look: { ...RED, rim: 'rgba(255,240,215,.6)', th: 1.3, ...look }, acts, ai: (f, d, p2) => (d > 230 ? far : near).concat(p2 ? rage : []), ...o };
}
const OG = EB.ogre, WA = EB.wall, TA = EB.tall, SL = EB.slim;
{
  let c;
  c = '#9cc4d8'; boss('狼', '雪岭狼王', 3600, 27, 150, 1.6, { col: c, eye: '#e6fbff', hd: 'mane', wp: 'claw' }, { claws: MV.claws(), rush: MV.rush(), leap: MV.leap(c, 110), call: MV.call('n') }, ['claws', 'claws', 'leap'], ['rush', 'leap', 'rush'], ['rush', 'call']);
  c = '#e0a94a'; boss('沙', '沙海刀魁', 3900, 28, 105, 1.65, { ...OG, col: c, eye: '#fff0a8', hd: 'spike', wp: 'fblade' }, { whirl: MV.whirl(c), claws: MV.claws(), ripple: MV.ripple(c), leap: MV.leap(c) }, ['claws', 'whirl', 'claws'], ['leap', 'ripple'], ['ripple', 'whirl']);
  c = '#4f9fb4'; boss('蛟', '渡江蛟客', 3700, 27, 140, 1.5, { ...TA, col: c, eye: '#b8f6ff', hd: 'hat', wp: 'spear' }, { combo: MV.combo(c), rush: MV.rush(), moon: MV.moon(), pillar: MV.pillar('#3fb0cf') }, ['combo', 'rush', 'combo'], ['moon', 'rush', 'pillar'], ['pillar', 'moon'], { rng: 120 });
  c = '#d9b45a'; boss('佛', '石佛金刚', 4700, 29, 62, 1.95, { ...WA, col: c, eye: '#fff3b0', hd: 'bucket', wp: 'hammer' }, { slam: MV.slam(c, 185), waves: MV.waves(c), rocks: MV.rocks(c), sweep: MV.sweep(175) }, ['slam', 'sweep', 'waves'], ['rocks', 'waves'], ['rocks', 'waves']);
  c = '#d4452f'; boss('枫', '血枫庄主', 3800, 28, 145, 1.5, { ...SL, col: c, eye: '#ffd0a0', hd: 'hair', wp: 'halberd' }, { combo: MV.combo(c), blink: MV.blink(c), twice: MV.twice(), fan: MV.fan('#e0502f') }, ['combo', 'combo', 'blink'], ['twice', 'fan', 'blink'], ['twice', 'fan']);
  c = '#3d7fb8'; boss('涛', '怒涛船王', 4400, 30, 84, 1.8, { ...OG, col: c, eye: '#bfe6ff', hd: 'bucket', wp: 'hammer' }, { waves: MV.waves(c), sweep: MV.sweep(), ripple: MV.ripple(c), call: MV.call('a') }, ['waves', 'sweep', 'sweep'], ['ripple', 'waves'], ['ripple', 'call']);
  c = '#a9c23a'; boss('雷', '雷泽夔牛', 4500, 30, 96, 1.95, { ...OG, col: c, eye: '#f7ffb0', hd: 'ox', wp: 'hammer' }, { leap: MV.leap(c, 150), slam: MV.slam(c), pillar: MV.pillar('#d8e04a', 7), rush: MV.rush() }, ['slam', 'leap', 'slam'], ['rush', 'pillar', 'leap'], ['pillar', 'leap']);
  c = '#8fa3b8'; boss('锁', '锁天力士', 4800, 29, 74, 1.9, { ...WA, col: c, eye: '#f0f8ff', hd: 'troll', wp: 'hammer' }, { whirl: MV.whirl(c), slam: MV.slam(c, 200), rocks: MV.rocks(c), call: MV.call('k', 1) }, ['whirl', 'slam', 'slam'], ['rocks', 'rocks', 'whirl'], ['whirl', 'call']);
  c = '#7a5bd0'; boss('判', '鬼市判官', 4100, 28, 120, 1.6, { ...TA, col: c, eye: '#dcc8ff', hd: 'general', wp: 'club' }, { blink: MV.blink(c), fan: MV.fan('#8f6be0', 7), ripple: MV.ripple('#8f6be0'), combo: MV.combo(c), call: MV.call('n') }, ['combo', 'blink', 'combo'], ['fan', 'blink', 'ripple'], ['ripple', 'call']);
  c = '#e0709a'; boss('花', '千面花妖', 4000, 27, 150, 1.5, { ...SL, col: c, eye: '#ffe0ee', hd: 'hair', wp: 'dagger' }, { claws: MV.claws(), blink: MV.blink(c), fan: MV.fan('#f07aa8', 7), pillar: MV.pillar('#f07aa8') }, ['claws', 'blink', 'claws'], ['blink', 'fan', 'pillar'], ['fan', 'blink'], { rng: 105 });
  c = '#6fc4d8'; boss('冰', '玄冰巨灵', 5000, 30, 66, 2, { ...OG, col: c, eye: '#f0ffff', hd: 'spike', wp: 'hammer' }, { slam: MV.slam(c, 190), rain: MV.rain('#7fd4e8'), pillar: MV.pillar('#7fd4e8', 7), waves: MV.waves(c) }, ['slam', 'waves', 'slam'], ['pillar', 'rain'], ['rain', 'pillar']);
  c = '#b59a5a'; boss('墓', '不腐墓主', 4500, 29, 86, 1.8, { ...WA, col: c, eye: '#9dffb0', hd: 'demon', wp: 'halberd' }, { combo: MV.combo(c), ripple: MV.ripple('#6fbf7a'), call: MV.call('r'), sweep: MV.sweep(175) }, ['combo', 'sweep', 'combo'], ['ripple', 'ripple', 'call'], ['ripple', 'call']);
  c = '#c9d2da'; boss('剑', '剑冢守魂', 4200, 30, 150, 1.55, { ...TA, col: c, eye: '#ffffff', hd: 'helm', wp: 'fblade' }, { claws: MV.claws(), twice: MV.twice(), moon: MV.moon(), rain: MV.rain('#b8c6d2') }, ['claws', 'twice', 'claws'], ['twice', 'moon', 'moon'], ['rain', 'twice']);
  c = '#ff6a1f'; boss('炎', '赤焰炎魔', 4900, 30, 98, 1.95, { ...OG, col: c, eye: '#ffe27a', hd: 'demon', wp: 'hammer' }, { leap: MV.leap(c, 150), fan: MV.fan('#ff6a1f', 7), rain: MV.rain('#ff5a1f'), slam: MV.slam(c), call: MV.call('b') }, ['slam', 'slam', 'leap'], ['fan', 'leap', 'rain'], ['rain', 'call']);
  c = '#4fb0a0'; boss('云', '云海剑使', 4200, 29, 160, 1.5, { ...SL, col: c, eye: '#e0fff6', hd: 'tail', wp: 'fblade' }, { blink: MV.blink(c), combo: MV.combo(c), moon: MV.moon(), twice: MV.twice(), volley: MV.volley() }, ['combo', 'blink', 'twice'], ['moon', 'twice', 'volley'], ['blink', 'moon']);
  c = '#5f9a72'; boss('泉', '黄泉渡魂', 4600, 29, 100, 1.75, { ...TA, col: c, eye: '#b8ffd0', hd: 'hat', wp: 'halberd' }, { sweep: MV.sweep(180), pillar: MV.pillar('#62b585', 7), ripple: MV.ripple('#62b585'), blink: MV.blink(c), call: MV.call('m') }, ['sweep', 'blink', 'sweep'], ['pillar', 'ripple'], ['ripple', 'call']);
  c = '#d0a038'; boss('禁', '禁军统帅', 4800, 31, 130, 1.7, { ...WA, col: c, eye: '#fff0b8', hd: 'general', wp: 'halberd', pad: 1 }, { combo: MV.combo(c), rush: MV.rush(), volley: MV.volley(), whirl: MV.whirl(c), call: MV.call('h') }, ['combo', 'whirl', 'combo'], ['rush', 'volley', 'rush'], ['whirl', 'call']);
  c = '#6a7fe0'; boss('霄', '九霄雷君', 4700, 31, 125, 1.75, { ...OG, col: c, eye: '#eef2ff', hd: 'general', wp: 'hammer' }, { leap: MV.leap(c, 150), pillar: MV.pillar('#7f95ff', 8), rain: MV.rain('#7f95ff'), waves: MV.waves(c), rush: MV.rush() }, ['waves', 'leap', 'waves'], ['pillar', 'rush', 'rain'], ['rain', 'pillar']);
  c = '#8a4a8f'; boss('逆', '逆墨影主', 4800, 31, 155, 1.6, { ...SL, col: c, eye: '#ffc8ff', hd: 'hood', wp: 'fblade' }, { twice: MV.twice(), blink: MV.blink(c), claws: MV.claws(), ripple: MV.ripple('#a25aa8'), fan: MV.fan('#a25aa8', 7) }, ['claws', 'blink', 'claws'], ['twice', 'ripple', 'fan'], ['twice', 'blink']);
  c = '#c9301f'; boss('渊', '墨渊之主', 6200, 32, 135, 2, { ...OG, col: c, eye: '#ffe0a0', hd: 'demon', wp: 'fblade', pad: 1 }, { combo: MV.combo(c), leap: MV.leap(c, 160), rain: MV.rain('#c9301f'), ripple: MV.ripple('#c9301f'), blink: MV.blink(c), twice: MV.twice(), moon: MV.moon() }, ['combo', 'combo', 'leap', 'blink'], ['twice', 'ripple', 'moon'], ['rain', 'blink', 'ripple']);
}

// ---------- 二十章 ----------
[
  ['断雁雪岭', [['雪径遇袭', ['ggn', 'ss'], ['nn', 'ag']], ['冰湖试刃', ['hgn'], ['nnaa', 'ss']], ['狼烟山口', ['nnn'], ['ccn', 'bb'], ['Bn']], ['雪岭狼王', ['nns'], ['狼']]]],
  ['黄沙古道', [['驼铃暗影', ['rgg', 'aa'], ['rr', 'ss']], ['流沙围城', ['bbr', 'cc'], ['rrh']], ['孤烟烽台', ['aaa', 'rr'], ['Brr']], ['沙海刀魁', ['rrg'], ['沙']]]],
  ['烟雨水乡', [['乌篷夜渡', ['mgg', 'ss'], ['mmn']], ['断桥听雨', ['ssm', 'aa'], ['mrr', 'n']], ['芦花伏兵', ['nnm', 'cc'], ['Bmm']], ['渡江蛟客', ['mss'], ['蛟']]]],
  ['千佛石窟', [['残壁问路', ['hhm'], ['kg', 'mm']], ['万佛低眉', ['kss', 'n'], ['kk', 'aa']], ['回廊铜影', ['hhr', 'mm'], ['Ek']], ['石佛金刚', ['kmm'], ['佛']]]],
  ['落枫山庄', [['霜叶满阶', ['nnr', 'aa'], ['rrn', 'm']], ['红叶试剑', ['rrk', 'nn'], ['kkn']], ['庄前血战', ['bbrr', 'aa'], ['Brr', 'nn']], ['血枫庄主', ['rrn'], ['枫']]]],
  ['沧浪海港', [['潮声压境', ['ffg', 'ss'], ['ffr', 'cc']], ['缆绳之间', ['kff'], ['ccnn', 'ff']], ['甲板死斗', ['bbk', 'ff'], ['Erf']], ['怒涛船王', ['ffk'], ['涛']]]],
  ['雷泽荒沼', [['泥足深陷', ['mmr', 'gg'], ['kmm', 'bb']], ['沼火飘摇', ['fffm'], ['rrk', 'ff']], ['鼓声如雷', ['kkm', 'cc'], ['BE']], ['雷泽夔牛', ['mkf'], ['雷']]]],
  ['铁索天堑', [['悬空一线', ['nnn', 'aa'], ['ccnk']], ['风中铁索', ['aakk'], ['nnr', 'ffa']], ['断崖阻击', ['khh', 'aam'], ['Ekk']], ['锁天力士', ['kkr'], ['锁']]]],
  ['鬼市夜街', [['灯影重重', ['mmnn'], ['nnr', 'mf']], ['百鬼叫卖', ['rrr', 'cc'], ['mmk', 'bbn']], ['无面摊主', ['nnmm', 'kk'], ['Enn', 'mm']], ['鬼市判官', ['mnr'], ['判']]]],
  ['桃花幻境', [['落英藏锋', ['nnaa', 'r'], ['mmnn']], ['镜花水月', ['ffmm'], ['nnnk', 'cc']], ['乱红如雨', ['rrnn', 'aa'], ['BBm']], ['千面花妖', ['nnm'], ['花']]]],
  ['寒冰天窟', [['冰棱如刀', ['kkss', 'm'], ['hhkk']], ['寒潮倒灌', ['mmmf', 'kk'], ['Ehm']], ['冻骨长廊', ['kkrr'], ['EB', 'nn']], ['玄冰巨灵', ['kkm'], ['冰']]]],
  ['古墓迷城', [['封土初开', ['rrgg', 'mm'], ['rrkk']], ['机关重重', ['bbbb', 'aa'], ['ffkk', 'bb']], ['陪葬兵阵', ['hhkk', 'ss'], ['Ekkr']], ['不腐墓主', ['rrkm'], ['墓']]]],
  ['百炼剑冢', [['万剑低鸣', ['rrnn', 'aa'], ['kkrn']], ['断剑长阶', ['nnrr', 'kk'], ['Brrn']], ['铸剑炉前', ['ffbb', 'kkr'], ['EEr']], ['剑冢守魂', ['rrnk'], ['剑']]]],
  ['赤焰火山', [['灰烬行者', ['ffbb', 'rr'], ['ffkk', 'b']], ['熔岩栈道', ['ccff', 'rrb'], ['Bffb']], ['火雨焚城', ['fffm', 'bbb'], ['EBf', 'bb']], ['赤焰炎魔', ['ffrk'], ['炎']]]],
  ['云海仙阁', [['踏云而上', ['ccaa', 'nn'], ['mmkk', 'cc']], ['仙鹤惊飞', ['cccc', 'nnr'], ['aakk', 'mm']], ['凌虚剑阵', ['nnnr', 'kk'], ['Ennm']], ['云海剑使', ['nnka'], ['云']]]],
  ['幽冥黄泉', [['引魂灯灭', ['mmmn', 'rr'], ['kkmm', 'n']], ['奈何桥头', ['rrkk', 'mm'], ['BBrm']], ['忘川逆流', ['nnmm', 'ffk'], ['EBm', 'rr']], ['黄泉渡魂', ['mmrk'], ['泉']]]],
  ['皇城禁阙', [['夜叩宫门', ['hhkk', 'aa'], ['kkss', 'hh']], ['丹墀血影', ['kkaa', 'rrn'], ['Ekhh']], ['殿前亲军', ['hkkh', 'aaf'], ['EEk', 'aa']], ['禁军统帅', ['kkha'], ['禁']]]],
  ['九霄雷殿', [['雷云压顶', ['mmcc', 'kk'], ['ffmm', 'rrk']], ['天阶试炼', ['kknn', 'mmr'], ['EBnn']], ['万雷齐落', ['mmmf', 'kkr'], ['EEm', 'nn']], ['九霄雷君', ['kkmf'], ['霄']]]],
  ['逆墨长河', [['倒影生杀', ['nnrr', 'kk'], ['rrmm', 'nnk']], ['旧敌重来', ['T'], ['沙']], ['墨浪千重', ['kkrr', 'ffm'], ['EEB']], ['逆墨影主', ['nnrk'], ['逆']]]],
  ['无极墨渊', [['渊口鏖兵', ['kkrr', 'mmf'], ['EBkk', 'nn']], ['双影夹道', ['枫'], ['花']], ['群雄末路', ['剑'], ['霄']], ['墨渊之主', ['kkrn'], ['EE'], ['渊']]]]
].forEach(([n, st], i) => { CHAP.push({ n, t: i + 3 }); for (const [m, ...w] of st) STAGE.push({ n: m, w }); });

// ---------- 等级曲线 ----------
// 前 12 关和以前一样。后面按“打到这一关大概几级、身上大概什么装备”来定敌人强度，不再单纯一关乘一个倍数
const LVMAX = 90;
const recLv = i => i < 12 ? i + 1 : Math.round(12 + (i - 11) * .85);
const lvK = l => Math.pow(1.09, Math.min(l, 40) - 1) * Math.pow(1.04, Math.max(0, l - 40));
const xpNeed = l => Math.round(l <= 14 ? 90 * Math.pow(1.28, l - 1) : 90 * Math.pow(1.28, 13) * Math.pow(1.05, l - 14));
const xpWin = i => i < 12 ? 70 + i * 34 : Math.round(xpNeed(recLv(i)) * .85);
const EMAX = 15; // 装备强化上限，后面章节金币多，留个去处
const want = i => lvK(recLv(i)) * (1 + (16 + 5.2 * i) * .015);
// 暴击、技能和强化都满上来以后，队伍会比单看等级强得多，从第 6 章起慢慢把这部分补进敌人身上
const ramp = (i, a, b) => i < 23 ? 1 : 1 + a * Math.min(1, (i - 22) / 20) + b * (i - 22) / 69;
// 技能每级加成从 12% 改成 3%~5% 以后，按这一关大概的技能等级把敌人生命相应调低，通关难度保持和原来差不多
const soft = i => { const l = Math.min(10, 1 + i * .23); return 1 - .7 * (1 - skMul(Math.round(l)) / (1 + .12 * (Math.round(l) - 1))); };
// 有了天赋、换装备保留强化以后，队伍后期强很多；从第 5 章起敌人跟着慢慢变强，前 4 章不变
const grow = (i, m) => 1 + m * clamp((i - 16) / 36, 0, 1);
function stagePow(i) { const j = Math.min(i, 11), k = i > 11 ? want(i) / want(11) : 1; return { hp: (i ? 1.75 : 1.3) * Math.pow(1.2, j) * k * ramp(i, .7, .9) * soft(i) * grow(i, 1.3), atk: 1.25 * Math.pow(1.145, j) * k * ramp(i, .45, .4) * grow(i, .7) }; }
const stageNo = i => (i >> 2) + 1 + '-' + (i % 4 + 1);
