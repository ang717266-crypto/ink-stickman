// 天赋：队伍每升 3 级，每个英雄都得 1 点；每个英雄各加各的，可以随时免费重置。
// 三条路线各 4 个天赋，越往下越强。每条线投满 3 / 6 / 10 点，才能点下一个。
const TALB = [
  { k: 'atk', n: '锋芒', s: '攻', t: [
    { n: '利刃', max: 5, d: r => `攻击 +${r * 2}%` },
    { n: '破绽', max: 5, d: r => `暴击率 +${r * 2}%` },
    { n: '重创', max: 5, d: r => `暴击伤害 +${r * 6}%` },
    { n: '斩杀', max: 1, d: () => '敌人生命低于 30% 时，对它伤害 +25%' }] },
  { k: 'def', n: '铁骨', s: '守', t: [
    { n: '强体', max: 5, d: r => `生命 +${r * 3}%` },
    { n: '坚韧', max: 5, d: r => `受到的伤害 -${r * 2}%` },
    { n: '回春', max: 5, d: r => `每击败一个敌人，回复 ${(r * .6).toFixed(1)}% 生命` },
    { n: '不屈', max: 1, d: () => '每局一次，受到致命伤害时留 1 点生命，并无敌 2 秒' }] },
  { k: 'art', n: '灵诀', s: '技', t: [
    { n: '精研', max: 5, d: r => `技能伤害 +${r * 2}%` },
    { n: '疾风', max: 5, d: r => `技能冷却 -${r * 2}%` },
    { n: '连势', max: 5, d: r => `普攻每次命中，所有技能冷却减少 ${(r * .02).toFixed(2)} 秒` },
    null] }];
// 灵诀最后一个天赋，每个英雄不同
const TALU = {
  yue: { n: '剑势', max: 1, d: () => '放技能后 4 秒内，普攻伤害 +40%' },
  yu: { n: '寒羽', max: 1, d: () => '霜穿减速延长到 4 秒，对被减速的敌人伤害 +25%' },
  quan: { n: '燃血', max: 1, d: () => '自己生命低于 50% 时，伤害 +25%' },
  ye: { n: '影袭', max: 1, d: () => '从背后打中敌人时，伤害 +25%' },
  chen: { n: '剑心', max: 1, d: () => '归元剑心完整放完后，其他技能冷却减少 2.5 秒' },
  sheng: { n: '连斩', max: 1, d: () => '每打出一次双连斩，阿尔法突袭的冷却减少 1.5 秒' } };
const TALG = [0, 3, 6, 10], talPts = lv => Math.floor(lv / 3), talDef = (h, i) => i === 11 ? TALU[h] : TALB[i >> 2].t[i & 3];
const Tal = {
  get: h => Save.d.tal && Save.d.tal[h] || Array(12).fill(0),
  used: a => a.reduce((x, y) => x + y, 0),
  free: h => Math.max(0, talPts(Save.d.lv) - Tal.used(Tal.get(h))),
  branch: (a, b) => a[b * 4] + a[b * 4 + 1] + a[b * 4 + 2] + a[b * 4 + 3],
  need: (a, i) => Math.max(0, TALG[i & 3] - a.slice((i >> 2) * 4, i).reduce((x, y) => x + y, 0)), // 还差几点才解锁
  can: (h, i) => { const a = Tal.get(h); return Tal.free(h) > 0 && a[i] < talDef(h, i).max && !Tal.need(a, i); },
  add(h, i) { if (!Tal.can(h, i)) return false; const a = Tal.get(h).slice(); a[i]++; (Save.d.tal = Save.d.tal || {})[h] = a; Save.save(); return true; },
  reset(h) { if (Save.d.tal) delete Save.d.tal[h]; Save.save(); },
  // 存档码里的天赋：点数超了、跳过前置的，一律当作没点，把点数还给玩家
  clean(h, a, lv) { if (!Array.isArray(a) || a.length !== 12 || !a.every((v, i) => Number.isInteger(v) && v >= 0 && v <= talDef(h, i).max) || Tal.used(a) > talPts(lv) || a.some((v, i) => v && Tal.need(a, i))) return null; return a.slice(); },
  // 这个英雄身上天赋和装备附加属性加起来的效果
  val(h) { const a = Tal.get(h), G = k => Gear.af(k); return { atk: a[0] * .02 + G('atk'), crit: a[1] * .02 + G('crit'), cdm: a[2] * .06 + G('cdm'), exe: a[3], hp: a[4] * .03 + G('hp'), red: Math.min(.4, a[5] * .02 + G('red')), leech: a[6] * .006 + G('leech'), undy: a[7], sk: a[8] * .02 + G('sk'), cdr: Math.min(.3, a[9] * .02 + G('cdr')), flow: a[10] * .02, u: a[11] ? h : '' }; },
  // 伤害倍率：src 打 t。normal 表示这一下是普攻
  mul(src, t, dir, normal) {
    const T = src.tal; if (!T) return 1; let k = 1; if (T.exe && t.hp < t.mhp * .3) k *= 1.25;
    if (T.u === 'yue' && normal && (src.mom || 0) > W.t) k *= 1.4; else if (T.u === 'yu' && t.slowT > 0) k *= 1.25; else if (T.u === 'quan' && src.hp < src.mhp * .5) k *= 1.25; else if (T.u === 'ye' && dir === t.dir) k *= 1.25; return k;
  },
};
