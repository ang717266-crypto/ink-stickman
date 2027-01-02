// 装备：全队共用武器、护甲、护符三格，强化等级跟着格子走，换装备不会丢。
// 珍品带 1 条附加属性，绝品 2 条，神品 3 条。没穿上的珍品以上放进背包，凡品良品自动分解。
// 后三条附加属性现在不再掉落，只有以前洗出来的装备上有，照样算数
const BAGMAX = 24, AFX = { cdm: ['暴击伤害', 6, 12], sk: ['技能伤害', 3, 6], red: ['受到的伤害', 2, 4, '-'], cdr: ['技能冷却', 2, 4, '-'], leech: ['击败回血', .3, .6], gold: ['关卡金币', 5, 10], atk: ['攻击', 2, 4], hp: ['生命', 2, 4], crit: ['暴击率', 1.5, 3] }, AFROLL = ['cdm', 'sk', 'red', 'cdr', 'leech', 'gold'];
const gVal = (b, e) => b * (1 + e * .12);
const Gear = {
  arm: '', msg: '', sel: 'wp', tab: '', sort: 'r', who: '', from: '', up: false,
  roll(r) { const k = AFROLL.slice(), a = []; for (let i = 0; i < r - 1; i++) { const q = k.splice(Math.random() * k.length | 0, 1)[0], [, lo, hi] = AFX[q]; a.push([q, Math.round((lo + Math.random() * (hi - lo)) * 10) / 10]); } return a; },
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
  // 曾经短暂有过头盔、护腕、战靴三个部位。现在只有三格，那三个部位的装备连同花掉的强化金币一起折成金币
  fix(d) {
    const num = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : a, extra = ['hd', 'br', 'bt'], G = d.gear = d.gear || {}; let c = 0; const sell = g => { c += Gear.worth({ b: Math.round(num(g.b, 1, 999)) }); for (let i = 0; i < Math.round(num(g.e, 0, EMAX)); i++) c += gCost(i); };
    for (const s of extra) { if (G[s]) sell(G[s]); delete G[s]; } for (const s in SLOT) if (!G[s]) G[s] = null;
    d.bag = (Array.isArray(d.bag) ? d.bag : []).filter(g => g && (SLOT[g.s] || (extra.includes(g.s) && sell(g), false))); for (const g of [...Object.values(G), ...d.bag]) if (g) { delete g.st; delete g.lk; }
    if (c) { d.coins = (d.coins || 0) + c; d.sold = (d.sold || 0) + c; } return d;
  },
  clean(g, s) { const n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : a; if (!g || !Object.hasOwn(SLOT, s)) return null; const r = Math.round(n(g.r, 0, 4)), a = [], seen = new Set(); if (Array.isArray(g.a)) for (const q of g.a) if (Array.isArray(q) && Object.hasOwn(AFX, q[0]) && !seen.has(q[0]) && a.length < r - 1) { seen.add(q[0]); a.push([q[0], n(q[1], AFX[q[0]][1], AFX[q[0]][2])]); } return { s, r, e: Math.round(n(g.e, 0, EMAX)), b: Math.round(n(g.b, 1, 999)), a }; },
  pct: (s, v) => Math.round(v * (s === 'ch' ? .5 : 1)), // 护符的数值一半算作暴击率
  img: (s, r) => `<img class="e-i" src="icons/gear/${s}${r}.webp" alt="" draggable="false">`,
  cell: (g, e) => g ? `<span class="e-c" style="--q:${RAR[g.r][1]}">${Gear.img(g.s, g.r)}${e ? `<em>+${e}</em>` : ''}</span>` : '',
  // ---------- 装备页 ----------
  show(from) { Gear.from = from || ''; Gear.arm = Gear.msg = ''; Gear.sel = Save.d.gear.wp ? 'wp' : Object.keys(SLOT).find(s => Save.d.gear[s]) || 'wp'; Gear.up = false; Gear.who = from && unlocked(from) ? from : Save.d.team[0]; if (Save.d.sold) { Gear.msg = `头盔、护腕、战靴已折成 ${short(Save.d.sold)} 金币。`; delete Save.d.sold; Save.save(); } UI.show('gearP'); Gear.hero(); Gear.draw(); $('eBag').scrollTop = 0; },
  hero(d = 0) { const L = HORDER.filter(unlocked), h = Gear.who = L[(Math.max(0, L.indexOf(Gear.who)) + d + L.length) % L.length], c = $('eHero'); c.width = 600; c.height = 780; full(c, h); $('eName').textContent = HERO[h].n; $('ePrev').hidden = $('eNext').hidden = L.length < 2; },
  at(k) { return k[0] === 'b' ? Gear.bag()[+k.slice(1)] : Save.d.gear[k]; },
  list() { const v = Gear.sort === 'r' ? g => g.r * 1e5 + Gear.score(g) : Gear.score; return Gear.bag().map((g, i) => ({ g, i })).filter(q => !Gear.tab || q.g.s === Gear.tab).sort((a, b) => v(b.g) - v(a.g)); },
  draw() {
    const D = Save.d, B = Gear.bag(), L = Gear.list(), weak = B.filter(g => !Gear.better(g)).length, sel = Gear.at(Gear.sel), n = Math.max(BAGMAX, B.length); $('eCoin').innerHTML = UI.coin(D.coins);
    $('eSlots').innerHTML = Object.keys(SLOT).map(s => { const g = D.gear[s]; return `<button data-j="sel:${s}" class="${Gear.sel === s ? 'on' : ''}" aria-pressed="${Gear.sel === s}" style="--q:${g ? RAR[g.r][1] : '#5d6a6a'}" aria-label="${g ? `${Gear.name(g)}，强化 +${g.e}` : SLOT[s][0] + '，空'}"><b>${SLOT[s][0]}</b>${g ? Gear.img(s, g.r) : `<i class="e-no">${Gear.img(s, 0)}</i>`}<small>${g ? `<u>${RAR[g.r][0]}</u>+${g.e}` : '还没有'}</small></button>`; }).join('');
    $('eCnt').textContent = `${B.length}/${BAGMAX}`; $('eTabs').innerHTML = [['', '全部'], ...Object.keys(SLOT).map(s => [s, SLOT[s][0]])].map(([k, t]) => `<button role="tab" data-j="tab:${k}" aria-selected="${Gear.tab === k}" class="${Gear.tab === k ? 'on' : ''}">${t}</button>`).join(''); $('eSort').innerHTML = `排序：<b>${Gear.sort === 'r' ? '品质' : '属性'}</b>`;
    const top = $('eBag').scrollTop; $('eBag').innerHTML = L.map(({ g, i }) => `<button data-j="sel:b${i}" class="${Gear.sel === 'b' + i ? 'on' : ''}" aria-pressed="${Gear.sel === 'b' + i}" aria-label="${Gear.name(g)}${Gear.better(g) ? '，比身上的强' : ''}">${Gear.cell(g)}${Gear.better(g) ? '<s aria-hidden="true">▲</s>' : ''}</button>`).join('') + '<i class="e-e" aria-hidden="true"></i>'.repeat(Math.max(0, n - L.length)); $('eBag').scrollTop = top;
    $('eAll').disabled = !weak; $('eAll').textContent = Gear.arm === 'all' ? `确认分解 ${weak} 件` : '分解较弱的'; $('eMsg').textContent = Gear.msg || (B.length ? '' : '珍品以上没穿上时会收进背包，凡品和良品自动换成金币。');
    $('eDet').innerHTML = Gear.det(sel); $('gearP').classList.toggle('up', Gear.up); $('gearP').classList.toggle('msg', !!Gear.msg);
  },
  det(g) {
    const D = Save.d, k = Gear.sel, H = t => `<h4>${t}</h4>`, df = (d, u = '%') => d ? `<em class="${d > 0 ? 'ud' : 'dn'}">${d > 0 ? '▲ +' : '▼ -'}${Math.abs(d)}${u}</em>` : '<em>持平</em>';
    if (!g) return `<div class="e-hd"><span class="e-big e-no">${Gear.img(SLOT[k] ? k : 'wp', 0)}</span><div><i class="e-tag">空</i><b>${SLOT[k] ? SLOT[k][0] : ''}</b></div></div><p class="e-tip">这一格还没有装备。击败巨影和 Boss 容易掉落。</p>`;
    const s = g.s, o = D.gear[s], inB = k[0] === 'b', e = o ? o.e : 0, v = Gear.pct(s, gVal(g.b, e)), was = o ? Gear.pct(s, gVal(o.b, e)) : 0, full = e >= EMAX, c = gCost(e), a = new Map(g.a || []), w = new Map(o && inB && o.a || []), sg = q => AFX[q][3] || '+';
    const af = [...a].map(([q, n]) => `<li><span>${AFX[q][0]}</span><b>${sg(q)}${n}%</b>${inB ? df(r1(n - (w.get(q) || 0))) : ''}</li>`).concat([...w].filter(([q]) => !a.has(q)).map(([q, n]) => `<li class="lost"><span>${AFX[q][0]}</span><b>没有</b>${df(-n)}</li>`));
    return `<div class="e-hd" style="--q:${RAR[g.r][1]}"><span class="e-big">${Gear.img(s, g.r)}</span><div><i class="e-tag ${inB ? '' : 'w'}">${inB ? '预览，还没穿上' : '正在穿戴'}</i><b>${Gear.name(g)}</b><small>全队共用</small></div></div>
${H('基础属性')}<ul><li><span>${SLOT[s][1]}</span><b>+${v}%</b>${inB ? df(v - was) : full ? '' : `<em>下一级 +${Gear.pct(s, gVal(g.b, e + 1))}%</em>`}</li></ul>${H('附加属性')}<ul>${af.length ? af.join('') : '<li><span>没有附加属性</span></li>'}</ul>
${H('强化进度')}<div class="e-pr"><p>${SLOT[s][0]}格 <b>+${e}</b> / +${EMAX}<small>更换装备保留强化等级</small></p><u><i style="width:${e / EMAX * 100}%"></i></u></div>
<div class="e-go">${inB ? '<button class="gbt" data-j="wear">替换装备</button>' : ''}<button class="${inB ? 'obt' : 'gbt'}" data-j="lv" ${!o || full || D.coins < c ? 'disabled' : ''}>${full ? '已满级' : `强化<small>${!o ? '先穿上装备' : UI.coin(c)}</small>`}</button>${inB ? Gear.arm === 'd' ? '<button class="obt red" data-j="d">确认分解</button><button class="obt" data-j="no">取消</button>' : `<button class="obt e-w" data-j="d">分解<small>得 ${UI.coin(Gear.worth(g))}</small></button>` : ''}</div>`;
  },
  act(j) {
    const D = Save.d, B = Gear.bag(), was = Gear.arm, [k, v] = j.split(':'), g = Gear.at(Gear.sel); Gear.arm = ''; Gear.msg = '';
    if (k === 'sel') { Gear.sel = v; Gear.up = true; return Gear.draw(); } if (k === 'tab') { Gear.tab = v; $('eBag').scrollTop = 0; return Gear.draw(); } if (k === 'sort') { Gear.sort = Gear.sort === 'r' ? 'v' : 'r'; return Gear.draw(); }
    if (k === 'x') { Gear.up = false; return Gear.draw(); } if (k === 'no') return Gear.draw(); if (k === 'hero') return Gear.hero(+v);
    if (k === 'all') { if (was !== 'all') Gear.arm = 'all'; else { let c = 0, n = 0; D.bag = B.filter(q => Gear.better(q) || (c += Gear.worth(q), n++, false)); D.coins += c; Gear.msg = `分解了 ${n} 件，得 ${short(c)} 金币。`; Gear.sel = g ? g.s : 'wp'; Gear.up = false; Snd.play('coin'); } }
    else if (k === 'lv' && g) { const o = D.gear[g.s], c = o && gCost(o.e); if (o && o.e < EMAX && D.coins >= c) { D.coins -= c; o.e++; Gear.msg = `${SLOT[g.s][0]}强化到 +${o.e}。`; Snd.play('up'); } }
    else if (k === 'wear' && g && B.includes(g)) { B.splice(B.indexOf(g), 1); const o = Gear.wear(g); if (o) B.push(o); Gear.sel = g.s; Gear.msg = `已换上${Gear.name(g)}${D.gear[g.s].e ? `，强化 +${D.gear[g.s].e} 保留` : ''}。`; Snd.play('up'); }
    else if (k === 'd' && g && B.includes(g)) { if (was !== 'd') Gear.arm = 'd'; else { B.splice(B.indexOf(g), 1); D.coins += Gear.worth(g); Gear.sel = g.s; Gear.up = false; Gear.msg = `分解了${Gear.name(g)}，得 ${Gear.worth(g)} 金币。`; Snd.play('coin'); } }
    Save.save(); Gear.draw();
  },
  back() { Gear.from ? UI.heroes(Gear.from) : UI.home(); }
};
