// 装备：全队共用六个部位，强化等级跟着部位走，换装备不会丢。
// 珍品带 1 条附加属性，绝品 2 条，神品 3 条，珍品以上都属于某一套。没穿上的珍品以上放进背包，凡品良品自动分解。
const BAGMAX = 36, AFX = { cdm: ['暴击伤害', 6, 12], sk: ['技能伤害', 3, 6], red: ['受到的伤害', 2, 4, '-'], cdr: ['技能冷却', 2, 4, '-'], leech: ['击败回血', .3, .6], gold: ['关卡金币', 5, 10], atk: ['攻击', 2, 4], hp: ['生命', 2, 4], crit: ['暴击率', 1.5, 3] };
const gVal = (b, e) => b * (1 + e * .12);
// 后三个部位的主属性越高涨得越慢，最多到这里写的数，免得后期数值失控
const GSOFT = { hd: ['hp', 30], br: ['cdm', 50], bt: ['sk', 25] }, GNOUN = { wp: '刃', ar: '甲', ch: '符', hd: '盔', br: '腕', bt: '靴' };
// 套装：集齐 2、4、6 件各开一条效果
const GSET = [
  { n: '破军', c: '#b3401f', fx: [[2, 'atk', 6], [4, 'cdm', 20], [6, 'atk', 10]] },
  { n: '玄甲', c: '#2f5d7c', fx: [[2, 'hp', 8], [4, 'red', 6], [6, 'leech', 1.5]] },
  { n: '灵犀', c: '#5b3f9a', fx: [[2, 'sk', 6], [4, 'cdr', 6], [6, 'sk', 10]] },
  { n: '追命', c: '#8c2548', fx: [[2, 'crit', 5], [4, 'crit', 5], [6, 'cdm', 25]] }];
const fxT = (k, v) => `${AFX[k][0]} ${AFX[k][3] || '+'}${v}%`;
const GICO = { // 毛笔剪影图标，底色是品质色
  wp: '<path d="M39 5l4 4-3 10-18 18-5-5L35 14z"/><path d="M11 28l9 9-3 3-3-2-6 6-4-4 6-6-2-3z"/>',
  ar: '<path d="M15 6l9 5 9-5 10 7-4 10-5-2 1 20-11 4-11-4 1-20-5 2-4-10z"/><path class="l" d="M24 12v31M15 24h18M15 33h18"/>',
  ch: '<path d="M24 4c3 0 5 2 5 5l-2 3h-6l-2-3c0-3 2-5 5-5z"/><path d="M14 13h20l3 6-3 18-10 8-10-8-3-18z"/><path class="l" d="M19 21h10M24 21v13M19 28h10"/>',
  hd: '<path d="M24 3l3 7c8 2 13 8 13 17v6l4 5-9 2-1-9H14l-1 9-9-2 4-5v-6c0-9 5-15 13-17z"/><path class="l" d="M24 11v18M13 25c7-3 15-3 22 0"/><path d="M19 34h10l-2 9h-6z"/>',
  br: '<path d="M13 5l22 0-3 11 3 17-4 11H17l-4-11 3-17z"/><path d="M7 17l8-4-2 12zM41 17l-8-4 2 12z"/><path class="l" d="M16 15h16M15 24h18M16 33h16"/>',
  bt: '<path d="M14 4h15l-1 21c5 2 13 4 16 9v8H12l-2-8z"/><path class="l" d="M13 12h15M12 19h16M11 36h32"/><path d="M8 14l-5-4 1 9 6 4z"/>' };
const Gear = {
  arm: '', msg: '', sel: 'wp', re: null,
  icon: (s, r) => `<svg class="gi" viewBox="0 0 48 48" style="--q:${RARD[r] || '#a08a68'}" aria-hidden="true">${GICO[s]}</svg>`,
  roll(r) { const k = Object.keys(AFX), a = []; for (let i = 0; i < r - 1; i++) { const q = k.splice(Math.random() * k.length | 0, 1)[0]; a.push(Gear.one(q)); } return a; },
  one(q) { const [, lo, hi] = AFX[q]; return [q, Math.round((lo + Math.random() * (hi - lo)) * 10) / 10]; },
  // 打怪掉的新装备。前三个部位影响最大，出得也多一些
  drop(lvl, r) { const s = pick(['wp', 'ar', 'ch', 'wp', 'ar', 'ch', 'wp', 'ar', 'ch', 'hd', 'br', 'bt', 'hd', 'br', 'bt']), g = { s, r, e: 0, a: Gear.roll(r), b: Math.round(6 + lvl * 4 + r * (5 + lvl * .6) + rnd(4)) }; if (r > 1) g.st = Math.random() * GSET.length | 0; return g; },
  // 老存档：补上新部位；以前的珍品以上没有套装，按它自己的数值定一个，每次读都一样
  setOf: (s, b) => (Object.keys(SLOT).indexOf(s) + Math.round(b)) % GSET.length,
  fix(d) { const G = d.gear = d.gear || {}; for (const s in SLOT) if (!G[s]) G[s] = null; if (!Array.isArray(d.bag)) d.bag = []; for (const g of [...Object.values(G), ...d.bag]) if (g && g.r > 1 && !GSET[g.st]) g.st = Gear.setOf(g.s, g.b); return d; },
  // 某个部位主属性加多少（百分数）
  main: (s, v) => s === 'ch' ? v * .5 : GSOFT[s] ? GSOFT[s][1] * v / (v + 150) : v,
  pct(s, v) { const m = Gear.main(s, v); return GSOFT[s] ? Math.round(m * 10) / 10 : Math.round(m); },
  count(G) { const c = GSET.map(() => 0); for (const s in SLOT) { const g = G[s]; if (g && GSET[g.st]) c[g.st]++; } return c; },
  // 附加属性、套装和后三个部位合起来的某项效果
  af(k, G = Save.d.gear) { let v = 0; for (const s in SLOT) { const g = G[s]; if (!g) continue; if (g.a) for (const [q, n] of g.a) if (q === k) v += n; if (GSOFT[s] && GSOFT[s][0] === k) v += Gear.main(s, gVal(g.b, g.e)); } Gear.count(G).forEach((c, i) => { for (const [n, q, x] of GSET[i].fx) if (q === k && c >= n) v += x; }); return v / 100; },
  // 一整身装备的战力，用来比较换哪件更强，套装也算在内
  pow(G = Save.d.gear) {
    const m = s => G[s] ? gVal(G[s].b, G[s].e) / 100 : 0, f = k => Gear.af(k, G), cr = .1 + m('ch') * .5 + f('crit'), cd = 1.8 + Math.max(0, cr - 1) * .5 + f('cdm');
    return Math.round(100 * (1 + m('wp')) * (1 + f('atk')) * (1 + Math.min(1, cr) * (cd - 1)) * (1 + f('sk') * .5) * (1 + Math.min(.3, f('cdr')) * .4) * Math.sqrt((1 + m('ar')) * (1 + f('hp')) / (1 - Math.min(.4, f('red'))) + f('leech') * 4) * (1 + f('gold') * .05));
  },
  put: (G, g) => ({ ...G, [g.s]: { ...g, e: G[g.s] ? G[g.s].e : 0 } }),
  diff: g => Gear.pow(Gear.put(Save.d.gear, g)) - Gear.pow(),
  name: g => RAR[g.r][0] + (GSET[g.st] ? GSET[g.st].n + GNOUN[g.s] : SLOT[g.s][0]),
  score: g => (100 + g.b) * (1 + (g.a || []).length * .06), // 单件好坏，不看身上穿的
  better: g => !Save.d.gear[g.s] || Gear.diff(g) > 0,
  worth: g => 15 + g.b * 3,
  bag() { return Save.d.bag = Save.d.bag || []; },
  // 穿上 g，强化等级留给新装备；返回换下来的那件
  wear(g) { const D = Save.d, o = D.gear[g.s]; D.gear[g.s] = { ...g, e: o ? o.e : g.e || 0 }; return o ? { ...o, e: 0 } : null; },
  // 收进背包；凡品良品，或者背包满了，就换成金币，上锁的不动。返回得到的金币，0 表示收进了背包
  keep(g) { const B = Gear.bag(); if (g.r < 2) { Save.d.coins += Gear.worth(g); return Gear.worth(g); } B.push(g); if (B.length <= BAGMAX) return 0; let k = B.length - 1; B.forEach((q, i) => { if (!q.lk && Gear.score(q) < Gear.score(B[k])) k = i; }); const x = B.splice(k, 1)[0]; Save.d.coins += Gear.worth(x); return x === g ? Gear.worth(g) : 0; },
  // 打完一关收一件装备，返回结算里显示的一行
  take(g) {
    const nm = `<span style="color:${RAR[g.r][1]}">${Gear.name(g)}</span>（${SLOT[g.s][1]} +${Gear.pct(g.s, g.b)}%${g.a && g.a.length ? `，${g.a.length} 条附加属性` : ''}）`;
    if (Gear.better(g)) { const o = Gear.wear(g); if (o) Gear.keep(o); return `<li>换上 ${nm}${o && Save.d.gear[g.s].e ? `，强化 +${Save.d.gear[g.s].e} 保留` : ''}</li>`; }
    const c = Gear.keep(g); return c ? `<li>分解 ${nm}，得 ${c} 金币</li>` : `<li>收进背包 ${nm}</li>`;
  },
  clean(g, s) { const n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : a; if (!g || !Object.hasOwn(SLOT, s)) return null; const r = Math.round(n(g.r, 0, 4)), a = [], seen = new Set(); if (Array.isArray(g.a)) for (const q of g.a) if (Array.isArray(q) && Object.hasOwn(AFX, q[0]) && !seen.has(q[0]) && a.length < r - 1) { seen.add(q[0]); a.push([q[0], n(q[1], AFX[q[0]][1], AFX[q[0]][2])]); } const o = { s, r, e: Math.round(n(g.e, 0, EMAX)), b: Math.round(n(g.b, 1, 999)), a }; if (r > 1) o.st = Number.isInteger(g.st) && GSET[g.st] ? g.st : Gear.setOf(s, o.b); if (g.lk) o.lk = 1; return o; },
  // 从身上和背包里挑战力最高的一身。从现在这身和每一套各试一遍，再逐个部位换到不能更强为止
  best() {
    const B = Gear.bag(), now = Save.d.gear, all = s => B.filter(g => g.s === s).concat(now[s] || []), put = (G, g) => ({ ...Gear.put(G, g), ['_' + g.s]: g });
    const up = G => { for (let k = 0, ch = true; ch && k < 8; k++) { ch = false; for (const s in SLOT) for (const g of all(s)) { const N = put(G, g); if (Gear.pow(N) > Gear.pow(G)) { G = N; ch = true; } } } return G; };
    let top = up({ ...now }), p = 0; while (Gear.pow(top) > p) { p = Gear.pow(top); const from = top; GSET.forEach((_, t) => { let G = from; for (const s in SLOT) { const q = all(s).filter(g => g.st === t).sort((a, b) => Gear.score(b) - Gear.score(a))[0]; if (q) G = put(G, q); } G = up(G); if (Gear.pow(G) > Gear.pow(top)) top = G; }); }
    if (Gear.pow(top) <= Gear.pow()) return []; const r = []; for (const s in SLOT) { const g = top['_' + s]; if (g && B.includes(g)) r.push(g); } return r;
  },
  // ---------- 强化、升品、洗练 ----------
  ups(g, n) { let c = 0, k = 0; while (k < n && g.e + k < EMAX && c + gCost(g.e + k) <= Save.d.coins) c += gCost(g.e + k++); return { k, c }; }, // 手上的金币最多能连升几级
  rrCost: g => Math.round(100 * g.r + g.b * g.r * 2.5),
  upCost: g => Math.round((200 + g.b * 6) * (g.r - 1)),
  // 升品的材料：背包里同品质、没上锁的，先用最差的两件
  mats: g => Gear.bag().filter(q => q !== g && q.r === g.r && !q.lk).sort((a, b) => Gear.score(a) - Gear.score(b)).slice(0, 2),
  // 升一级品质：主属性按同一关掉落的高一级来算，套装和原有附加属性不变，再多一条
  raise(g) { const l = Math.max(0, (g.b - 6 - 5 * g.r) / (4 + .6 * g.r)), left = Object.keys(AFX).filter(k => !g.a.some(q => q[0] === k)); g.r++; g.b = Math.min(999, Math.round(g.b + 5 + .6 * l)); g.a = [...g.a, Gear.one(pick(left))]; },
  at(k) { return k[0] === 'b' && /^b\d+$/.test(k) ? Gear.bag()[+k.slice(1)] : Save.d.gear[k]; },
  // ---------- 界面 ----------
  lock: '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 018 0v2h1v7H3V7zm2 0h4V5a2 2 0 00-4 0z"/></svg>',
  afx: (a, c = '') => (a || []).map(([k, v]) => `<i class="${c}">${fxT(k, v)}</i>`).join(''),
  setP(g) { const S = GSET[g.st]; if (!S) return ''; const n = Gear.count(Save.d.gear)[g.st]; return `<p class="gst" style="--s:${S.c}"><b>${S.n}套装 ${n}/6</b>${S.fx.map(([k, q, v]) => `<span class="${n >= k ? 'y' : ''}">${k} 件 ${fxT(q, v)}</span>`).join('')}</p>`; },
  btn: (j, t, sub, off, c = '') => `<button class="up ${c}" data-j="${j}" ${off ? 'disabled' : ''}>${t}${sub ? `<small>${sub}</small>` : ''}</button>`,
  det() {
    const D = Save.d, k = Gear.sel, inB = /^b\d/.test(k), g = Gear.at(k); if (!g) return `<div class="gdet"><div class="gdh"><span class="gq">${Gear.icon(k, -1)}</span><div><b>${SLOT[k][0]}</b><p>加${SLOT[k][1]}。还没有，击败巨影和 Boss 容易掉落。</p></div></div></div>`;
    const o = D.gear[g.s], e = inB ? o ? o.e : 0 : g.e, now = Gear.pct(g.s, gVal(g.b, e)), nx = `${SLOT[g.s][1]} `, coin = D.coins, full = !inB && e >= EMAX, one = gCost(e), m5 = inB ? null : Gear.ups(g, 5), up = g.r > 1 && g.r < 4, M = up ? Gear.mats(g) : [], uc = up ? Gear.upCost(g) : 0, rc = Gear.rrCost(g), df = inB ? Gear.diff(g) : 0, re = Gear.re && Gear.re.g === g ? Gear.re.a : null, was = inB && o ? Gear.pct(g.s, gVal(o.b, e)) : 0;
    const acts = re ? Gear.btn('ok', '用新的') + Gear.btn('no', '留原来的', '', 0, 'lo') : [
      inB ? Gear.btn('w', '换上') : Gear.btn('u', full ? '已满级' : '强化', full ? '' : short(one), full || coin < one) + (full ? '' : Gear.btn('U', `连升 ${m5.k > 1 ? m5.k : 5} 级`, m5.k > 1 ? short(m5.c) : '金币不够', m5.k < 2)),
      up ? Gear.btn('m', Gear.arm === 'm' ? '确认升品' : '升品', M.length < 2 ? `缺同品质 ${2 - M.length} 件` : short(uc), M.length < 2 || coin < uc) : '',
      g.r > 1 ? Gear.btn('r', '洗练', short(rc), coin < rc) : '',
      inB ? Gear.btn('l', g.lk ? '解锁' : '上锁', '', 0, 'lo') + Gear.btn('d', Gear.arm === 'd' ? '确认分解' : '分解', g.lk ? '已上锁' : '+' + short(Gear.worth(g)), g.lk, 'lo') : ''].join('');
    return `<div class="gdet" style="--q:${RARD[g.r]}"><div class="gdh"><span class="gq">${Gear.icon(g.s, g.r)}</span><div><b class="qn">${Gear.name(g)}${!inB && e ? ` +${e}` : ''}</b><p class="dm">${inB ? `<span>换上后${nx}+${now}%</span>${o ? `<em class="${now < was ? 'dn' : 'ud'}">${now === was ? '持平' : (now > was ? '▲' : '▼') + Math.round(Math.abs(now - was) * 10) / 10}</em>` : ''}` : full ? `<span>${nx}<b>+${now}%</b></span>` : `<span>${nx}+${now}%</span> <span>→ <b>+${Gear.pct(g.s, gVal(g.b, e + 1))}%</b></span>`}</p>${inB ? `<p class="dm"><span>战力</span><em class="${df < 0 ? 'dn' : 'ud'}">${df ? (df > 0 ? '▲' : '▼') + Math.abs(df) : '持平'}</em></p>` : ''}</div></div>
${g.a && g.a.length ? `<p class="af">${Gear.afx(g.a)}</p>` : ''}${re ? `<p class="af nw"><b>新的</b>${Gear.afx(re, 'n')}</p>` : ''}${Gear.setP(g)}${Gear.arm === 'm' ? `<p class="gw">会用掉背包里的 ${M.map(Gear.name).join('、')}</p>` : ''}<div class="ga">${acts}</div></div>`;
  },
  html() {
    const D = Save.d, B = Gear.bag(); if (!Gear.at(Gear.sel)) { if (!SLOT[Gear.sel]) Gear.sel = 'wp'; } const sg = Gear.at(Gear.sel), cs = sg ? sg.s : Gear.sel, L = B.map((g, i) => ({ g, i, d: Gear.diff(g) })).sort((a, b) => (b.g.s === cs) - (a.g.s === cs) || b.d - a.d), C = Gear.count(D.gear), act = C.flatMap((c, i) => GSET[i].fx.filter(f => c >= f[0]).map(f => `<span style="--s:${GSET[i].c}">${GSET[i].n} ${f[0]}：${fxT(f[1], f[2])}</span>`)), weak = L.filter(q => q.d <= 0 && !q.g.lk).length;
    return `<div class="gtop" id="hGear"><p>装备战力 <b>${Gear.pow()}</b><small>全队共用，换装备强化等级保留</small></p><button class="up" data-j="best" ${Gear.best().length ? '' : 'disabled'}>一键换强</button></div>
<div class="gsl">${Object.keys(SLOT).map(s => { const g = D.gear[s]; return `<button data-j="sel:${s}" class="${cs === s ? 'on' : ''}" aria-pressed="${Gear.sel === s}" aria-label="${g ? Gear.name(g) : SLOT[s][0] + '，空'}">${Gear.icon(s, g ? g.r : -1)}${g && g.e ? `<em>+${g.e}</em>` : ''}<small>${SLOT[s][0]}</small></button>`; }).join('')}</div>
${act.length ? `<div class="gss">${act.join('')}</div>` : ''}${Gear.det()}<p class="note" role="status">${Gear.msg}</p>
<div class="bagh"><h3>背包 <small>${B.length}/${BAGMAX}</small></h3><button class="btn" data-j="all" ${weak ? '' : 'disabled'}>${Gear.arm === 'all' ? `确认分解 ${weak} 件` : '分解较弱的'}</button></div>
${B.length ? `<div class="gbag">${L.map(({ g, i, d }) => `<button data-j="sel:b${i}" class="${Gear.sel === 'b' + i ? 'on' : ''}${g.s === cs ? '' : ' ot'}" aria-pressed="${Gear.sel === 'b' + i}" aria-label="${Gear.name(g)}${d > 0 ? '，更强' : ''}${g.lk ? '，已上锁' : ''}">${Gear.icon(g.s, g.r)}${GSET[g.st] ? `<small style="--s:${GSET[g.st].c}">${GSET[g.st].n}</small>` : ''}${d > 0 ? '<em>▲</em>' : ''}${g.lk ? Gear.lock : ''}</button>`).join('')}</div>` : '<p class="note">背包是空的。珍品、绝品、神品没穿上时会放在这里，凡品和良品自动换成金币。</p>'}
<p class="note">珍品以上可以洗练附加属性，也可以用 2 件同品质装备升一级品质，最高神品。上锁的装备不会被分解，也不会当材料。</p>`;
  },
  act(j) {
    const D = Save.d, B = Gear.bag(), was = Gear.arm, g = Gear.at(Gear.sel), pay = c => D.coins >= c && (D.coins -= c, true); Gear.arm = ''; Gear.msg = '';
    if (j.startsWith('sel:')) { Gear.sel = j.slice(4); Gear.re = null; return UI.heroInfo(); }
    if (j === 'all') { if (was !== 'all') Gear.arm = 'all'; else { let c = 0, n = 0; D.bag = B.filter(q => q.lk || Gear.diff(q) > 0 || (c += Gear.worth(q), n++, false)); D.coins += c; Gear.msg = `分解了 ${n} 件，得 ${short(c)} 金币。`; Gear.sel = g ? g.s : 'wp'; Snd.play('coin'); } }
    else if (j === 'best') { const L = Gear.best(), p = Gear.pow(); for (const q of L) { const i = B.indexOf(q); B.splice(i, 1); const o = Gear.wear(q); if (o) Gear.keep(o); } if (L.length) { Gear.sel = L[0].s; Gear.msg = `换了 ${L.length} 件，战力 ${p} 升到 ${Gear.pow()}。`; Snd.play('up'); } }
    else if (g) {
      const inB = B.includes(g);
      if (j === 'u' && !inB && g.e < EMAX && pay(gCost(g.e))) { g.e++; Snd.play('up'); }
      else if (j === 'U' && !inB) { const q = Gear.ups(g, 5); if (q.k && pay(q.c)) { g.e += q.k; Gear.msg = `强化到 +${g.e}，花了 ${short(q.c)} 金币。`; Snd.play('up'); } }
      else if (j === 'w' && inB) { B.splice(B.indexOf(g), 1); const o = Gear.wear(g); if (o) Gear.keep(o); Gear.sel = g.s; Gear.msg = `已换上${Gear.name(g)}${D.gear[g.s].e ? `，强化 +${D.gear[g.s].e} 保留` : ''}。`; Snd.play('up'); }
      else if (j === 'l' && inB) { if (g.lk) delete g.lk; else g.lk = 1; }
      else if (j === 'd' && inB && !g.lk) { if (was !== 'd') Gear.arm = 'd'; else { B.splice(B.indexOf(g), 1); D.coins += Gear.worth(g); Gear.sel = g.s; Gear.msg = `分解了${Gear.name(g)}，得 ${Gear.worth(g)} 金币。`; Snd.play('coin'); } }
      else if (j === 'm' && g.r > 1 && g.r < 4) { const M = Gear.mats(g); if (M.length === 2) { if (was !== 'm') Gear.arm = 'm'; else if (pay(Gear.upCost(g))) { const n = Gear.name(g); D.bag = B.filter(q => !M.includes(q)); Gear.raise(g); if (inB) Gear.sel = 'b' + D.bag.indexOf(g); Gear.re = null; Gear.msg = `${n}升为${Gear.name(g)}，多了${fxT(...g.a[g.a.length - 1])}。`; Snd.play('up'); } } }
      else if (j === 'r' && g.r > 1 && pay(Gear.rrCost(g))) { Gear.re = { g, a: Gear.roll(g.r) }; Gear.msg = '比较一下再选，离开就留原来的。'; Snd.play('coin'); }
      else if ((j === 'ok' || j === 'no') && Gear.re && Gear.re.g === g) { if (j === 'ok') { g.a = Gear.re.a; Gear.msg = '已换成新的附加属性。'; Snd.play('up'); } Gear.re = null; }
    }
    Save.save(); UI.fresh(); UI.heroInfo();
  },
};
