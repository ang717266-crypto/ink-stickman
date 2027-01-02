// 剑圣·凌霄：短发、酒红肩巾、长剑双手高举在肩后。打法是大开大合的旋身连斩，和无尘的单手点刺完全两路
// 动作、数值与判定都在这里，画面在 shengfx.js。g 是左手握柄的程度：1 双手，0 单手
const yseq = (...ks) => seq(...ks.map(([t, o, e]) => [t, { g: 0, aB: clamp(.2 - .8 * (o.aF || 0), -1.7, 1.1), eB: .3 + .12 * Math.abs(o.aF || 0), ...o }, e]));
const SG = { x: -2, to: .2, hd: .02, tw: -.35, aF: .62, eF: 2.05, w: 3.72, lF: .98, kF: .92, lB: -.72, kB: .3, g: 1 }; // 架势：弓步沉腰，双手把剑举在脸侧，剑身斜搭过肩
const SLO = { x: 8, to: .5, bn: .08, hd: -.3, tw: -1, aF: -.62, eF: .3, w: -1.35, lF: 1.1, kF: 1.35, lB: -.75, kB: .5, aB: 1.15, eB: .5 }; // 斩完收到身后：剑拖在后腰，左掌在前
const SUP = { x: 0, to: -.16, hd: .08, tw: -.9, aF: 2.35, eF: .95, w: 4.35, lF: .7, kF: .95, lB: -.45, kB: .6, g: 1 }; // 双手过顶
const SDN = { x: 17, to: .68, bn: .12, hd: -.36, tw: 1, aF: 1, eF: .08, w: 1, lF: 1.36, kF: 1.42, lB: -1.15, kB: .1, g: 1 }; // 劈到底的深弓步
Object.assign(C, {
  idle_long: yseq([0, SG], [1, SG]),
  jump_long: yseq([0, { to: .1, hd: .05, aF: .8, eF: 2, w: 3.9, g: 1, lF: 1.5, kF: 1.9, lB: -.6, kB: .05 }], [.35, { to: .18, bn: .08, aF: 1.1, eF: 1.8, w: 4.1, g: 1, lF: 1.75, kF: 2.3, lB: .1, kB: 1.6 }], [.65, { to: .1, aF: 1.6, eF: 1.5, w: 4.35, g: 1, lF: 1.25, kF: 1.5, lB: -.5, kB: 1.4 }], [1, { to: .02, hd: .1, aF: 1.9, eF: 1.25, w: 4.45, g: 1, lF: .8, kF: .5, lB: -.45, kB: .8 }]),
  land_long: yseq([0, { ...SG, to: .5, bn: .15, hd: -.25, lF: 1.35, kF: 1.8, lB: -.6, kB: 1.3 }], [.4, { ...SG, to: .6, bn: .2, hd: -.35, lF: 1.5, kF: 2.05, lB: -.6, kB: 1.45 }], [1, SG]),
  // 二段跳：剑贴着身子转成一个圆，连人带剑翻过去
  flip_long: yseq([0, { to: .1, aF: 1.6, eF: 1, w: 3.9, g: 1, lF: .35, kF: .25, lB: -.45, kB: .1 }], [.3, { to: .7, bn: .35, hd: .25, aF: 1.35, eF: .2, w: 2, g: 1, lF: 1.8, kF: 2.3, lB: 1.3, kB: 2.2 }, 'out'], [.64, { to: .7, bn: .35, hd: .25, aF: 1.3, eF: .2, w: 1.95, g: 1, lF: 1.8, kF: 2.3, lB: 1.3, kB: 2.2 }], [1, { to: .1, aF: 1.5, eF: 1.5, w: 4.2, g: 1, lF: 1.1, kF: 1.1, lB: -.4, kB: 1.1 }]),
  // 闪避：贴地前窜，剑平拖在身后
  dash_long: yseq([0, { to: .6, hd: -.3, aF: -.4, eF: .3, w: -1.3, lF: 1.5, kF: 1.6, lB: -.9, kB: .2 }], [.35, { to: 1.05, bn: .1, hd: -.6, tw: -.6, aF: -.75, eF: .1, w: -1.5, aB: 1.5, eB: .2, lF: 1.75, kF: 1.75, lB: -1.3, kB: .1 }, 'out'], [.8, { to: 1, bn: .1, hd: -.55, tw: -.6, aF: -.7, eF: .1, w: -1.48, aB: 1.4, eB: .3, lF: 1.7, kF: 1.8, lB: -1.25, kB: .2 }], [1, { ...SLO, to: .6 }]),
  // 一·开山：双手从肩后劈到膝前，剑不停，顺势甩到身后
  y1: yseq([0, SG], [.16, { ...SUP, x: -7 }, 'out'], [.4, SDN, 'hit'], [.56, { ...SDN, x: 18, to: .76, tw: .6, aF: .35, eF: .2, w: -.1, g: .4 }, 'out'], [1, SLO, 'out']),
  // 二·回风：矮身旋一整圈，剑平着扫过去
  y2: yseq([0, SLO], [.2, { x: 8, to: .42, hd: -.2, tw: -.4, aF: .9, eF: .2, w: 1.45, lF: 1, kF: 1.5, lB: -.5, kB: 1.2, aB: -1.3, eB: .2 }, 'in'], [.42, { x: 14, to: .36, hd: -.15, tw: .8, aF: 1.42, eF: .04, w: 1.55, lF: 1.2, kF: 1.4, lB: -.95, kB: .5, aB: -1.5, eB: .1 }, 'out'], [.66, { x: 15, to: .42, hd: -.2, tw: 1, aF: 1.3, eF: .1, w: 1.2, lF: 1.25, kF: 1.35, lB: -1.1, kB: .25, aB: -1.5, eB: .15 }], [1, { ...SLO, to: .58 }, 'out']),
  // 三·燕返：从身后贴地拖起来，蹬地挑到头顶
  y3: yseq([0, { ...SLO, to: .58 }], [.2, { x: 6, to: .78, bn: .2, hd: -.45, tw: -1.1, aF: -.7, eF: .2, w: -1.1, lF: 1.4, kF: 2, lB: -.55, kB: 1.1, aB: 1.2, eB: .4 }, 'out'], [.42, { x: 16, y: 15, to: -.28, bn: -.1, hd: .12, tw: 1, aF: 2.5, eF: .05, w: 2.75, lF: 1.35, kF: 1.75, lB: -.6, kB: .05, aB: -.9, eB: .2 }, 'hit'], [.62, { x: 17, y: 18, to: -.34, bn: -.12, hd: .15, tw: .8, aF: 2.85, eF: .2, w: 3.6, lF: 1.5, kF: 2, lB: -.5, kB: .25, aB: -.9, eB: .3 }, 'out'], [1, { ...SUP, x: 8 }]),
  // 四·坠星：连人带剑前翻一圈，落地时把剑砸下去
  y4: yseq([0, { ...SUP, x: 6 }], [.12, { x: 4, to: .6, bn: .15, hd: -.3, aF: 1.4, eF: 1.2, w: 3.9, g: 1, lF: 1.4, kF: 2, lB: -.4, kB: 1.4 }, 'out'], [.25, { x: 8, y: 40, rot: 1.2, to: .5, bn: .25, aF: 2.3, eF: .6, w: 3.9, g: 1, lF: 1.7, kF: 2.2, lB: .9, kB: 2 }, 'out'], [.37, { x: 13, y: 46, rot: 4.3, to: .5, bn: .25, aF: 2.4, eF: .5, w: 3.9, g: 1, lF: 1.7, kF: 2.2, lB: .9, kB: 2 }, 'lin'], [.46, { ...SDN, x: 20, rot: TAU, to: .8, lF: 1.5, kF: 1.75, lB: -1.2, kB: .3, w: 1.15 }, 'in'], [.72, { ...SDN, x: 20, rot: TAU, to: .86, lF: 1.5, kF: 1.85, lB: -1.2, kB: .35, w: 1.2 }, 'out'], [1, { ...SG, x: 6, rot: TAU }]),
  // 换着来的起手：侧身反手一剑，从下往外抡开
  y5: yseq([0, SG], [.2, { x: -3, to: .45, bn: .1, hd: -.2, tw: -1.2, aF: -.5, eF: .5, w: -1.6, lF: .95, kF: 1.4, lB: -.7, kB: .8, aB: 1, eB: .6 }, 'out'], [.42, { x: 18, to: .2, hd: -.1, tw: 1.1, aF: 1.75, eF: .03, w: 1.95, lF: 1.3, kF: 1.1, lB: -1.15, kB: .06, aB: -1.6, eB: .1 }, 'hit'], [.64, { x: 19, to: .1, hd: -.02, tw: 1, aF: 2.2, eF: .15, w: 2.9, lF: 1.3, kF: 1.15, lB: -1.15, kB: .1, aB: -1.5, eB: .15 }, 'out'], [1, { ...SUP, x: 7 }]),
  // 空中：团身一圈轮斩
  y_air: yseq([0, { to: 0, aF: 2.2, eF: .9, w: 4.3, g: 1, lF: 1.1, kF: 1.7, lB: -.3, kB: 1.1 }], [.4, { to: .6, bn: .2, hd: -.2, tw: 1, aF: 1.2, eF: .05, w: 1.3, g: 1, lF: 1.5, kF: 1.9, lB: -.6, kB: 1 }, 'hit'], [.65, { to: .8, bn: .25, hd: -.25, tw: 1, aF: .4, eF: .1, w: .1, g: .6, lF: 1.5, kF: 1.8, lB: -.7, kB: 1 }, 'out'], [1, { to: .4, aF: -.4, eF: .3, w: -1.2, lF: .9, kF: .9, lB: -.4, kB: .8 }]),
  // 双连斩：第一剑劈到底，人不落地直接拧身一圈，第二剑抡得更大
  y_dbl: yseq([0, SG], [.11, { ...SUP, x: -9, to: -.25, w: 4.6 }, 'out'], [.23, SDN, 'hit'], [.33, { x: 15, y: 12, to: .3, hd: -.1, tw: -.5, aF: 1.5, eF: .5, w: 2.2, g: .8, lF: 1.3, kF: 1.9, lB: -.2, kB: 1.5 }, 'out'], [.43, { x: 18, y: 26, to: -.25, bn: -.1, hd: .1, aF: 2.6, eF: .6, w: 4.6, g: 1, lF: 1.3, kF: 1.9, lB: -.3, kB: 1.5 }], [.53, { ...SDN, x: 26, to: .82, w: 1.1, lF: 1.5, kF: 1.6, lB: -1.3, kB: .1 }, 'hit'], [.76, { ...SDN, x: 26, to: .88, w: 1.02, lF: 1.52, kF: 1.7, lB: -1.3, kB: .14 }, 'out'], [1, { ...SG, x: 6 }]),
  // 阿尔法突袭：剑收到腰侧压到最低，一蹬消失；最后从半空直劈下来，跪地收势
  s_alpha: yseq([0, SG], [.1, { x: -9, to: .95, bn: .2, hd: -.6, tw: -1.2, aF: -.7, eF: .25, w: -1.5, aB: 1.3, eB: .3, lF: 1.6, kF: 2.1, lB: -1, kB: .9 }, 'out'], [.14, { x: 16, to: 1.2, hd: -.7, tw: -.6, aF: -.8, eF: .1, w: -1.55, aB: -1, eB: .2, lF: 1.7, kF: 1.2, lB: -1.5, kB: .05 }, 'in'], [.57, { x: -6, y: 78, to: -.3, bn: -.15, hd: .15, tw: -1, aF: 2.6, eF: .8, w: 4.8, g: 1, lF: 1.3, kF: 2.1, lB: -.4, kB: 1.8 }], [.6, { x: -4, y: 74, to: -.3, bn: -.15, hd: .15, tw: -1, aF: 2.6, eF: .8, w: 4.9, g: 1, lF: 1.3, kF: 2.1, lB: -.4, kB: 1.8 }], [.68, { ...SDN, x: 18, to: .92, w: 1.15, lF: 1.55, kF: 1.85, lB: -1.25, kB: .5 }, 'in'], [.86, { ...SDN, x: 18, to: .96, w: 1.2, lF: 1.58, kF: 1.95, lB: -1.25, kB: .55 }, 'out'], [1, SG]),
  // 双斩附魔：剑从肩上抽起来直指天，火从剑格窜到剑尖，再一把压回肩头
  s_dbl: yseq([0, SG], [.2, { x: -3, to: .5, bn: .1, hd: -.25, tw: -.8, aF: .7, eF: 1.2, w: 2.4, g: 1, lF: 1.1, kF: 1.5, lB: -.7, kB: .7 }, 'out'], [.42, { x: 2, to: -.14, bn: -.08, hd: .2, tw: .3, aF: 2.75, eF: .2, w: 3.14, aB: -.9, eB: .3, lF: .8, kF: .6, lB: -.75, kB: .08 }, 'hit'], [.74, { x: 2, to: -.16, bn: -.08, hd: .22, tw: .3, aF: 2.8, eF: .18, w: 3.14, aB: -1, eB: .25, lF: .8, kF: .62, lB: -.75, kB: .1 }], [1, SG]),
  // 迅捷提速：压低蓄力，旋身一圈把风甩开，落成前冲的姿势
  s_gale: yseq([0, SG], [.24, { x: -6, to: .75, bn: .2, hd: -.45, tw: -1.1, aF: -.5, eF: .5, w: -1.4, aB: .9, eB: .8, lF: 1.3, kF: 1.95, lB: -.7, kB: 1.2 }, 'out'], [.55, { x: 2, y: 10, to: .05, hd: .05, tw: .6, aF: 1.5, eF: .05, w: 1.57, aB: -1.5, eB: .05, lF: .7, kF: 1, lB: -.4, kB: .5 }, 'in'], [.74, { x: 9, to: .7, bn: .1, hd: -.35, tw: 1, aF: -.6, eF: .1, w: -1.3, aB: -1.1, eB: .2, lF: 1.4, kF: 1.4, lB: -1.2, kB: .1 }, 'out'], [1, SG]),
  // 前冲·剑花：伏身蓄势，一步闪到敌人身后停住；慢慢直起身，把剑搭回肩上的一刻剑光才炸开
  s_bloom: (() => { const T = 2.6, lo = { x: -7, to: .92, bn: .2, hd: -.62, tw: -1.15, aF: -.72, eF: .22, w: -1.42, aB: .95, eB: .55, lF: 1.55, kF: 2.1, lB: -1.05, kB: .85 }, cut = { x: 12, to: .86, bn: .1, hd: -.5, tw: 1.1, aF: 1.5, eF: .05, w: 1.72, aB: -1.35, eB: .15, lF: 1.6, kF: 1.55, lB: -1.35, kB: .1 }, up = { x: 2, to: -.06, bn: -.04, hd: .06, lF: .42, kF: .28, lB: -.4, kB: .1 };
    return yseq([0, SG], [.14 / T, lo, 'out'], [.7 / T, { ...lo, x: -10, to: .98, kF: 2.18 }], [.78 / T, { ...cut, x: 4 }, 'in'], [.84 / T, cut, 'out'], [1.34 / T, { ...cut, to: .82 }], [1.6 / T, { ...up, tw: .4, aF: 1.35, eF: .2, w: 1.1, aB: -.4, eB: .3 }, 'in'], [1.74 / T, { ...up, tw: -.2, aF: 2.1, eF: .7, w: 3.1, g: .4, aB: .2, eB: .8 }], [1.85 / T, { ...up, tw: -.35, aF: .62, eF: 2.05, w: 3.85, g: .7 }, 'in'], [2.18 / T, { ...up, tw: -.35, aF: .62, eF: 2.05, w: 3.8, g: .7 }], [2.3 / T, { ...up, x: 4, to: .12, hd: -.12, tw: -.35, aF: .62, eF: 2.05, w: 3.8, g: .7, lF: .8, kF: .8, lB: -.62, kB: .25 }, 'out'], [1, SG]); })()
});
// 一次普攻：判定前一瞬甩出对应形状的剑光，附魔后剑光换成火色、更大
const lsw = (n, ...a) => { const d = swing(...a), at = d.ev[0][0] + .005; d.ev.splice(1, 0, [at, f => { const o = { x: f.x, y: f.y + 48, n, hot: enchOn(f) ? 1 : 0, life: n === 4 ? .4 : .28 }; fx('lsw', f, o); if (n === 2) fx('lsw', f, { ...o, back: 1 }); }]); d.t0 = Math.max(0, at - .07); return d; };
HERO.sheng = {
  n: '剑圣·凌霄', sn: '凌霄', role: '敏捷连击', desc: '单剑快攻，靠普攻持续输出。附魔后每第四剑变成双连斩，再配合提速，出手越打越密。', hp: 390, atk: 25, def: .08, sp: 252, unlock: 15, g: '霄',
  look: { hero: 1, h: .94, hs: 1, ling: 1, collar: 1, wraps: 1, wrapc: '#4a4643', eye: '#ffb735', rim: 'rgba(255,241,215,.7)', hd: 'ling', col: '#f0922e', cc: '#9c2733', wp: 'long', sash: '#f4942a', cloth: [{ at: 'neck', col: '#a02a36', edge: '#3c0b12', n: 11, l: 4.8, w: 2.9, g: -40, wind: 215 }, { at: 'neck', col: '#8a1f2b', edge: '#3c0b12', n: 7, l: 4.6, w: 2.3, g: 260, wind: 195 }, { at: 'waist', col: '#f4942a', edge: '#6a3405', n: 5, l: 4.5, w: 1.9, g: 760, wind: 80 }, { at: 'waist', col: '#ffab45', edge: '#6a3405', n: 4, l: 4.2, w: 1.6, g: 520, wind: 140 }],
    bone: { tor: 21, neck: .8, head: 7.7, hx: 1.8, ua: 13.2, la: 13, ul: 20, ll: 21.5, br: 2 }, body: { ch: 4.9, wa: 2.9, hi: 3.3, th: 3.5, kn: 2.2, an: 1.15, up: 2.4, el: 1.8, wr: 1.25, fi: 2.3, del: 2.5 } }, s: 1.11, rng: 84,
  combo: [lsw(1, 'y1', .4, .155, B4(100), { m: 1, kb: 50 }, [.05, .17, 250]), { ...lsw(2, 'y2', .42, .17, B4(100, 78, -60), { m: 1, kb: 40 }, [.04, .2, 190]), yaw: [.03, .2, 1] }, lsw(3, 'y3', .42, .17, B4(92, 124), { m: 1.2, kb: 30, up: 130 }, [.08, .2, 240]), { ...lsw(4, 'y4', .7, .315, B4(108, 100, -40), { m: 2, kb: 180, up: 220, stop: .1 }, [.1, .3, 230], 'heavy'), end: 1 }],
  combo2: [lsw(5, 'y5', .4, .165, B4(104, 84), { m: 1, kb: 50 }, [.06, .18, 290]), lsw(1, 'y1', .38, .15, B4(100), { m: 1, kb: 45 }, [.05, .16, 200]), { ...lsw(2, 'y2', .42, .17, B4(100, 78, -60), { m: 1.15, kb: 50 }, [.04, .2, 190]), yaw: [.03, .2, 1] }, { ...lsw(4, 'y4', .7, .315, B4(108, 100, -40), { m: 2, kb: 180, up: 220, stop: .1 }, [.1, .3, 230], 'heavy'), end: 1 }],
  air: lsw(1, 'y_air', .34, .13, B4(90, 84, -40, -50), { m: 1.05, kb: 60, up: 110 }),
  // 双连斩：附魔期间每第四次普攻换成这一招。算普攻，威力跟着双斩的技能等级涨
  dbl: { clip: 'y_dbl', dur: .64, trail: 1, end: 1, yaw: [.17, .29, 1], mv: [.05, .3, 190], ev: [[.1, () => Snd.play('slash')], [.145, f => shDouble(f, 0)], [.28, () => Snd.play('heavy')], [.335, f => shDouble(f, 1)]] }
};
HORDER.push('sheng');
// 玄龙剑尊、金龙天君从无尘移过来：剑袍、龙鳞肩饰、龙首剑和长龙都在，头发换成凌霄自己的短发，发带换成肩巾
SKIN.sheng = {
  xuan: { n: '玄龙剑尊', pool: 'beast', look: { ling: 2, dragon: 'xuan', fxs: 'xuan', col: '#8a66cc', cc: '#8c2038', wraps: 0, sash: '#8c2038', eye: '#d9b8ff', rim: 'rgba(232,224,246,.8)', cloth: [{ at: 'neck', col: '#8e1f38', edge: '#2a0810', n: 11, l: 4.8, w: 2.7, g: -40, wind: 215 }, { at: 'neck', col: '#3b2a58', edge: '#0d0913', n: 9, l: 4.7, w: 2.3, g: 230, wind: 195 }, { at: 'waist', col: '#55233f', edge: '#150a12', n: 6, l: 4.8, w: 1.9, g: 480, wind: 165 }] } },
  jin: { n: '金龙天君', pool: 'beast', look: { ling: 2, dragon: 'jin', fxs: 'jin', col: '#e0a52e', cc: '#d49a25', wraps: 0, sash: '#d49a25', eye: '#ffd24a', rim: 'rgba(255,246,214,.85)', cloth: [{ at: 'neck', col: '#e2aa35', edge: '#4a2c08', n: 11, l: 4.8, w: 2.7, g: -40, wind: 215 }, { at: 'neck', col: '#fbf6ea', edge: '#3a230a', n: 9, l: 4.7, w: 2.3, g: 230, wind: 195 }, { at: 'waist', col: '#d49a25', edge: '#3a230a', n: 8, l: 4.9, w: 1.9, g: 350, wind: 190 }, { at: 'waist', col: '#1d1713', edge: '#8a5a14', n: 6, l: 4.7, w: 1.9, g: 600, wind: 140 }] } }
};
for (const k in SKIN.sheng) SKIN.sheng[k].look = { ...HERO.sheng.look, ...SKIN.sheng[k].look };

// 附魔 8 秒、提速 6 秒。秒数按战斗时间算，顿帧和暂停时不流逝
const ENCH = 8, GALE = 6, enchOn = f => f.ench > W.t, galeOn = f => f.gale > W.t, GUP = .5, galeUp = l => GUP * skMul(l);
const atkRate = f => galeOn(f) ? 1 + f.galek : 1;
// 附魔时数普攻：第一、二、三剑照常，第四剑换成双连斩
function shCount(f, d) { if (f.D.dbl && enchOn(f)) f.dn = d === f.D.dbl ? 0 : Math.min(3, (f.dn || 0) + 1); }
const shReady = f => f.D.dbl && enchOn(f) && f.dn >= 3;
function shDouble(f, i) {
  const n = strike(f, B4(i ? 150 : 120, 124, -40), { m: 1.75, sk: f.enchk || 1, kb: i ? 200 : 20, up: i ? 210 : 0, stop: i ? .12 : .06, cut: i ? -.3 : .8, hk: 1 });
  fx('shcross', f, { x: f.x + f.dir * (i ? 34 : 18), y: f.y + 52, n: i, life: i ? .46 : .34 }); if (i) { fx('shrush', f, { x: f.x, y: f.y + 56, sc: .5, L: 220, life: .55 }); dust(ahead(f, 40), 7); P({ k: 'shock', x: ahead(f, 60), y: 0, r: 60, col: f.look.col, life: .3 }); } if (n) { Snd.play(i ? 'cutbig' : 'cut'); shake(i ? 9 : 4); const t = nearest(f, 200); fx('shburst', f, { x: t ? t.x : ahead(f, 80), y: f.y + 50, r: i ? 78 : 44, big: i, life: i ? .42 : .28 }); } else if (i) shake(4);
  if (i && f.tal && f.tal.u === 'sheng' && f.cds) f.cds[0] = Math.max(0, f.cds[0] - 1.5);
}
// 阿尔法突袭：记下最近的四个敌人，一个接一个斩过去；只有一个敌人就在他两侧来回斩四次
function shGo(f) {
  const A = f.act, r = 46; A.L = foes(f).filter(t => !t.dead && !(t.spawn > 0) && (t.x - f.x) * f.dir > -150 && Math.abs(t.x - f.x) < 340).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)).slice(0, 4); A.d0 = f.dir; A.sd0 = f.dir; f.y = f.vy = 0; f.jumps = 0; Snd.play('dash'); dust(f.x, 9); fx('shgone', f, { life: .36, back: 1 }); W.dark = Math.max(W.dark, .34); shake(3);
  const q = [[-60, -30], [0, -46]]; let s = f.dir, x = f.x; for (let i = 0; i < 4; i++) { const t = A.L.length ? A.L[i % A.L.length] : null, X = t ? t.x : x + s * 60; if (t) s = Math.sign(t.x - x) || s; x = X + s * r; q.push([(x - f.x) * f.dir + s * f.dir * 34, [-96, -22, -104, -40][i]]); } q.push([q[5][0] * .5 + 120, -150], [q[5][0] * .5 + 210, -60]); fx('shdrake', f, { y: 0, pts: q, sp: 1150, life: .95 }); // 只有龙皮肤画得出来
}
function shBlink(f, i) {
  const A = f.act, L = (A.L || []).filter(t => !t.dead), t = L.length ? L[i % L.length] : null, x0 = f.x, side = t ? Math.sign(t.x - x0) || A.sd0 : A.d0, x = clamp(t ? t.x + side * (40 + 12 * t.s) : x0 + side * 52, W.x0 + 18 * f.s, W.x1 - 18 * f.s);
  f.y = f.vy = f.vx = 0; f.x = x; f.dir = A.sd0 = side; fx('shhop', f, { x: x0, y: 0, dir: side, L: Math.max(40, Math.abs(x - x0)), n: i, life: .4 }); P({ k: 'ghost', x: x - side * 14, y: [22, 0, 30, 6][i], dir: side, s: f.s * 1.06, p: sample(C[['y3', 'y1', 'y5', 'y4'][i]], [.45, .4, .44, .46][i], {}), look: f.look, life: .34, a: .9, full: 1, tint: lf(f).md });
  if (t) { const n = strike({ ...f, x: t.x, y: 0, dir: side, real: f }, B4(46, 210, -46), { m: .65, kb: 6, stun: .6, stop: .035, light: 1, cut: [-.7, .7, -.15, -1][i], hk: 1 }); fx('shmark', f, { x: t.x, y: t.y + 46 * t.s, tg: t, a: [-.75, .8, -.12, -1.25][i], r: 58, n: i, at: .745 - A.t, life: 1.0 - A.t }); Snd.play(n ? 'cut' : 'slash'); } else Snd.play('slash'); shake(4);
}
// 前冲·剑花：起手的剑阵和横幅
function shOpen(f) {
  const A = f.act; f.vx = 0; if (f.y > 0) f.vy = Math.min(f.vy, -900); W.dark = 1; W.punch = .1 * RM; Snd.play('ult'); fx('shband', f, { s: A.d.n, B: A, life: 1, y: 0 });
  fx('shseal', f, { y: 0, B: A, life: 1.15, back: 1 }); shCoil(f, .8);
}
// 一步闪过去：停在最远那个敌人身后。从这一刻到收剑，敌人和他们的飞行物全都定住
function shSlit(f) {
  const A = f.act, d = f.dir, x0 = f.x, L = foes(f).filter(t => !t.dead && !(t.spawn > 0) && (t.x - x0) * d > -30 && (t.x - x0) * d < 380).map(t => (t.x - x0) * d + 62 + 14 * t.s), x = clamp(x0 + d * Math.max(210, ...L), W.x0 + 30 * f.s, W.x1 - 30 * f.s);
  f.y = f.vy = f.vx = 0; f.x = x; A.cx = x0 + (x - x0) * .5; W.frz = 1.7; W.frzA = A; W.frzF = f; shake(7); kick(d * 9, 0, .03); Snd.play('dash'); Snd.play('cutbig'); dust(x0, 9); dust(x, 7);
  fx('shgone', f, { x: x0, y: 0, life: .36, back: 1 }); const n = 5; for (let i = 0; i < n; i++) P({ k: 'ghost', x: lerp(x0, x, (i + .6) / (n + .4)), y: 0, dir: d, s: f.s, p: sample(C.s_bloom, .3, {}), look: f.look, life: .2 + i * .05, a: .5, full: 1, tint: lf(f).md });
  const w = Math.abs(x - x0); for (const back of [1, 0]) fx('shslit', f, { x: A.cx, y: 58, L: w, B: A, back, life: 2.2 }); fx('shdrake', f, { x: A.cx, y: 58, pts: [[-620, 96], [-330, 60], [-120, 8], [120, -34], [360, -50], [700, -124], [1000, -170]], sp: 1900, life: .8 });
}
const shZone = f => ({ ...f, x: f.act.cx === undefined ? f.x : f.act.cx, y: 0, real: f }), SHB = { x0: -420, x1: 420, y0: -60, y1: 300 };
function shTick(f, i) { const n = strike(shZone(f), SHB, { m: .5, kb: 0, stun: .5, stop: .012, light: 1, thru: 1, cut: [.5, -.6, 1.1, -.2, .8, -1][i], hk: 1 }); f.act.hitN = i + 1; for (const t of foes(f)) if (!t.dead && Math.abs(t.x - f.act.cx) < 420) fx('shcut', f, { x: t.x, y: t.y + 46 * t.s, r: 58 + i * 5, seed: i * 7 + 3, life: .26 }); Snd.play(n ? 'cut' : 'slash'); shake(3); }
function shNova(f) {
  const x = f.act.cx === undefined ? f.x : f.act.cx; W.frz = 0; f.act.fb = 1; W.dark = 0; strike(shZone(f), SHB, { m: 6.5, kb: 300, up: 430, stop: .16, brk: 1, thru: 1, cut: .17 }); fx('shnova', f, { x, y: 0, life: 1.1 }); fx('shnova', f, { x, y: 0, life: 1.1, back: 1 }); fx('shrush', f, { x: x - f.dir * 260, y: 120, sc: 1.05, life: 1 });
  dust(x, 14); quake(x, f.look.col, 150); Snd.play('boom'); Snd.play('bighit'); flash('#fff3d2', .55); shake(20);
}
const shShow = f => { if (W.mode === 'show') { const w = W; for (let i = 0; i < 26; i++) after(.2 + i * .1, () => { if (W === w) tryAttack(f); }); } }; // 技能演示页：放完自动打几下，才看得出效果
const shCoil = (f, life) => { for (const back of [1, 0]) fx('shcoil', f, { f, back, y: 0, life }); };
HERO.sheng.sk = [
  { n: '阿尔法突袭', cd: 7, d: '压低身子一蹬，人影消失，在最多四名敌人之间连斩四次，再从半空直劈下来，留在敌人身上的剑痕一齐炸开。只有一名敌人时，四剑都落在他身上。消失期间不会受伤。', clip: 's_alpha', dur: 1.05, inv: 1, trail: 1, t0: .62, vanish: [.14, .61], ev: [[.02, f => fx('gather', f, { f, ox: 0, oy: 34, r: 60, life: .12 })], [.14, shGo], ...[.17, .27, .37, .47].map((t, i) => [t, f => shBlink(f, i)]), [.6, f => { const A = f.act, t = (A.L || []).filter(t => !t.dead).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; if (t) f.dir = Math.sign(t.x - f.x) || f.dir; Snd.play('dash'); }], [.715, f => { const n = strike(f, B4(140, 120, -50), { m: 1, kb: 200, up: 160, stun: .4, stop: .12, cut: .9, hk: 1 }); fx('shfall', f, { x: f.x, y: f.y + 50, life: .46 }); for (const t of (f.act.L || [])) if (!t.dead) fx('shburst', f, { x: t.x, y: t.y + 48 * t.s, r: 66, big: 1, life: .42 }); dust(ahead(f, 50), 9); Snd.play('boom'); Snd.play(n ? 'cutbig' : 'slash'); shake(n ? 11 : 5); }]] },
  { n: '双斩', cd: 14, lab: '双连斩伤害', d: '剑指苍天，给剑附上 8 秒剑焰。附魔期间剑越打烧得越旺，每第四次普攻变成双连斩：一剑劈下，拧身再补一道更大的。', clip: 's_dbl', dur: .66, armor: 1, ev: [[.06, f => fx('gather', f, { f, ox: 10, oy: 60, r: 80, life: .2 })], [.26, f => { f.ench = W.t + ENCH; f.enchk = f.act.sk; f.dn = 0; f.combo = 99; fx('shflame', f, { f, A: f.act, life: .62 }); shCoil(f, 1.1); Snd.play('ice'); Snd.play('up'); flash('#fff0c8', .16); shake(6); }], [.6, shShow]] },
  { n: '迅捷提速', cd: 16, d: '旋身甩开一圈疾风，6 秒内普攻速度大幅提高，移动也快两成，身后拖着残影。双连斩会更快打出来。', num: l => ['普攻速度', '+' + Math.round(galeUp(l) * 100) + '%'], clip: 's_gale', dur: .52, armor: 1, yaw: [.12, .38, 1], ev: [[.08, () => Snd.play('slash')], [.24, f => { f.gale = W.t + GALE; f.galek = GUP * f.act.sk / (1 + (f.tal ? f.tal.sk : 0)); fx('shgale', f, { f, life: .6 }); fx('shgale', f, { f, life: .6, back: 1 }); shCoil(f, .9); dust(f.x, 12); Snd.play('dash'); Snd.play('up'); shake(5); }], [.46, shShow]] },
  { n: '前冲·剑花', cd: 30, ult: 1, d: '伏身蓄势，脚下绽开剑阵；一步闪到敌人身后，留下一道横贯全场的剑光，天地失色，敌人定在原地。收剑的一刻剑光接连斩过，最后整朵剑花炸开，把沿线所有敌人震飞。', clip: 's_bloom', dur: 2.6, inv: 1, trail: 1, t0: .74, t1: .86, ev: [[0, shOpen], [.3, f => { fx('shorb', f, { f, B: f.act, life: .5 }); Snd.play('heavy'); }], [.78, shSlit], [1.84, () => { Snd.play('cut'); shake(3); }], ...Array.from({ length: 6 }, (_, i) => [1.92 + i * .042, f => shTick(f, i)]), [2.2, shNova]] }];
