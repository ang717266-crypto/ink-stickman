// 装备：全队共用武器、护甲、护符三格，强化等级跟着格子走，换装备不会丢。
// 珍品带 1 条附加属性，绝品 2 条，神品 3 条。没穿上的珍品以上放进背包，凡品良品自动分解。
const BAGMAX = 24, AFX = { cdm: ['暴击伤害', 6, 12], sk: ['技能伤害', 3, 6], red: ['受到的伤害', 2, 4, '-'], cdr: ['技能冷却', 2, 4, '-'], leech: ['击败回血', .3, .6], gold: ['关卡金币', 5, 10] };
const gVal = (b, e) => b * (1 + e * .12);
const GICO = { // 毛笔剪影图标，底色是品质色
  wp: '<path d="M39 5l4 4-3 10-18 18-5-5L35 14z"/><path d="M11 28l9 9-3 3-3-2-6 6-4-4 6-6-2-3z"/>',
  ar: '<path d="M15 6l9 5 9-5 10 7-4 10-5-2 1 20-11 4-11-4 1-20-5 2-4-10z"/><path class="l" d="M24 12v31M15 24h18M15 33h18"/>',
  ch: '<path d="M24 4c3 0 5 2 5 5l-2 3h-6l-2-3c0-3 2-5 5-5z"/><path d="M14 13h20l3 6-3 18-10 8-10-8-3-18z"/><path class="l" d="M19 21h10M24 21v13M19 28h10"/>' };
const Gear = {
  arm: '', msg: '',
  icon: (s, r) => `<svg class="gi" viewBox="0 0 48 48" style="--q:${RARD[r] || '#a08a68'}" aria-hidden="true">${GICO[s]}</svg>`,
  roll(r) { const k = Object.keys(AFX), a = []; for (let i = 0; i < r - 1; i++) { const q = k.splice(Math.random() * k.length | 0, 1)[0], [, lo, hi] = AFX[q]; a.push([q, Math.round((lo + Math.random() * (hi - lo)) * 10) / 10]); } return a; },
  af(k) { let v = 0; for (const s in Save.d.gear) { const g = Save.d.gear[s]; if (g && g.a) for (const [q, n] of g.a) if (q === k) v += n; } return v / 100; },
  name: g => RAR[g.r][0] + SLOT[g.s][0],
  // 换装备时比较：同一格强化等级一样，所以只比基础值和附加属性
  score(g) { const o = Save.d.gear[g.s]; return (100 + gVal(g.b, o ? o.e : 0)) * (1 + (g.a || []).length * .06); },
  better(g) { const o = Save.d.gear[g.s]; return !o || Gear.score(g) > Gear.score(o); },
  worth: g => 15 + g.b * 3,
  bag() { return Save.d.bag = Save.d.bag || []; },
  // 穿上 g，强化等级留给新装备；返回换下来的那件
  wear(g) { const D = Save.d, o = D.gear[g.s]; D.gear[g.s] = { ...g, e: o ? o.e : g.e || 0 }; return o ? { ...o, e: 0 } : null; },
  // 收进背包；凡品良品，或者背包满了，就换成金币。返回得到的金币，0 表示收进了背包
  keep(g) { const B = Gear.bag(); if (g.r < 2) { Save.d.coins += Gear.worth(g); return Gear.worth(g); } B.push(g); if (B.length <= BAGMAX) return 0; let k = 0; B.forEach((q, i) => { if (Gear.score(q) < Gear.score(B[k])) k = i; }); const x = B.splice(k, 1)[0]; Save.d.coins += Gear.worth(x); return x === g ? Gear.worth(g) : 0; },
  // 打完一关收一件装备，返回结算里显示的一行
  take(g) {
    const nm = `<span style="color:${RAR[g.r][1]}">${Gear.name(g)}</span>（${SLOT[g.s][1]} +${g.b}%${g.a && g.a.length ? `，${g.a.length} 条附加属性` : ''}）`;
    if (Gear.better(g)) { const o = Gear.wear(g); if (o) Gear.keep(o); return `<li>换上 ${nm}${o && Save.d.gear[g.s].e ? `，强化 +${Save.d.gear[g.s].e} 保留` : ''}</li>`; }
    const c = Gear.keep(g); return c ? `<li>分解 ${nm}，得 ${c} 金币</li>` : `<li>收进背包 ${nm}</li>`;
  },
  clean(g, s) { const n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : a; if (!g || !SLOT[s]) return null; const r = Math.round(n(g.r, 0, 4)), a = [], seen = new Set(); if (Array.isArray(g.a)) for (const q of g.a) if (Array.isArray(q) && Object.hasOwn(AFX, q[0]) && !seen.has(q[0]) && a.length < r - 1) { seen.add(q[0]); a.push([q[0], n(q[1], AFX[q[0]][1], AFX[q[0]][2])]); } return { s, r, e: Math.round(n(g.e, 0, EMAX)), b: Math.round(n(g.b, 1, 999)), a }; },
  afx: g => (g.a || []).map(([k, v]) => `<i>${AFX[k][0]} ${AFX[k][3] || '+'}${v}%</i>`).join(''),
  pct: (s, v) => Math.round(v * (s === 'ch' ? .5 : 1)), // 护符的数值一半算作暴击率
  html() {
    const D = Save.d, B = Gear.bag().map((g, i) => [g, i]).sort((a, b) => Gear.score(b[0]) - Gear.score(a[0]));
    return `<h3 id="hGear">全队装备</h3><p class="note">全队共用，换装备时强化等级会保留。</p>${Object.keys(SLOT).map(k => {
      const g = D.gear[k]; if (!g) return `<div class="skr ge"><span class="gq">${Gear.icon(k, -1)}</span><div><b>${SLOT[k][0]}</b><p>还没有，击败巨影和 Boss 容易掉落</p></div><span></span></div>`;
      const c = gCost(g.e), full = g.e >= EMAX, now = Gear.pct(k, gVal(g.b, g.e));
      return `<div class="skr ge" style="--q:${RARD[g.r]}"><span class="gq">${Gear.icon(k, g.r)}</span><div><b class="qn">${Gear.name(g)}${g.e ? ` +${g.e}` : ''}</b><p class="dm"><span>${SLOT[k][1]} ${full ? '' : `+${now}%`}</span> <span>${full ? `<b>+${now}%</b>` : `→ <b>+${Gear.pct(k, gVal(g.b, g.e + 1))}%</b>`}</span></p>${g.a && g.a.length ? `<p class="af">${Gear.afx(g)}</p>` : ''}</div><button class="up" data-g="${k}" ${full || D.coins < c ? 'disabled' : ''}>${full ? '满级' : '强化<br>' + short(c)}</button></div>`; }).join('')}
<div class="bagh"><h3>背包 <small>${B.length}/${BAGMAX}</small></h3><button class="btn" data-j="all" ${B.some(([g]) => !Gear.better(g)) ? '' : 'disabled'}>${Gear.arm === 'all' ? '再点一次确认' : '分解较弱的'}</button></div><p class="note" role="status">${Gear.msg}</p>
${B.length ? B.map(([g, i]) => { const o = D.gear[g.s], e = o ? o.e : 0, v = Gear.pct(g.s, gVal(g.b, e)), df = v - (o ? Gear.pct(g.s, gVal(o.b, e)) : 0);
      return `<div class="skr ge bg" style="--q:${RARD[g.r]}"><span class="gq">${Gear.icon(g.s, g.r)}</span><div><b class="qn">${Gear.name(g)}</b><p class="dm"><span>换上后${SLOT[g.s][1]} +${v}%</span> <em class="${df < 0 ? 'dn' : 'ud'}">${df > 0 ? '▲' + df : df < 0 ? '▼' + -df : '持平'}</em></p>${g.a && g.a.length ? `<p class="af">${Gear.afx(g)}</p>` : ''}</div><div class="bb"><button class="up" data-j="w${i}">换上</button><button class="up lo" data-j="d${i}">${Gear.arm === 'd' + i ? '确认分解' : '分解 +' + short(Gear.worth(g))}</button></div></div>`; }).join('') : '<p class="note">背包是空的。珍品、绝品、神品没穿上时会放在这里，凡品和良品自动换成金币。</p>'}`;
  },
  act(j) {
    const B = Gear.bag(), i = +j.slice(1); let arm = ''; Gear.msg = '';
    if (j === 'all') { if (Gear.arm !== 'all') arm = 'all'; else { let c = 0, n = 0; Save.d.bag = B.filter(g => Gear.better(g) || (c += Gear.worth(g), n++, false)); Save.d.coins += c; Gear.msg = `分解了 ${n} 件，得 ${short(c)} 金币。`; Snd.play('coin'); } }
    else if (j[0] === 'w' && B[i]) { const g = B.splice(i, 1)[0], o = Gear.wear(g); if (o) B.push(o); Gear.msg = `已换上${Gear.name(g)}${Save.d.gear[g.s].e ? `，强化 +${Save.d.gear[g.s].e} 保留` : ''}。`; Snd.play('up'); }
    else if (j[0] === 'd' && B[i]) { if (Gear.arm !== j) arm = j; else { const g = B.splice(i, 1)[0]; Save.d.coins += Gear.worth(g); Gear.msg = `分解了${Gear.name(g)}，得 ${Gear.worth(g)} 金币。`; Snd.play('coin'); } }
    Gear.arm = arm; Save.save(); UI.fresh(); UI.heroInfo();
  },
};
