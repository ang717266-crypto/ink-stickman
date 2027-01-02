// 钻石与皮肤抽奖。正式数据单独存一份（WKEY），不进存档码，也不受训练场影响
// 以后接联机时，钻石、抽奖结果和皮肤拥有状态必须由服务器计算和校验，本地这份只能当显示用
let WKEY = 'ink-stickman-wallet-v1'; // 和 KEY 一样，登录后换成账号自己的那份
const PITY = 50, COST = 100, SWAP = 300, DIA = (i, again) => i % 4 === 3 ? again ? 13 : 25 : again ? 5 : 10; // 首通：章节最后一关 25 钻，其余 10 钻。重复通关固定给一半，12.5 进位成 13
const BIG = 9999999999; // 钻石和金币最多存这么多
const ODDS = [{ n: '完整皮肤', p: 2, skin: 1 }, { n: '外观碎片 ×20', p: 6, f: 20 }, { n: '外观碎片 ×10', p: 22, f: 10 }, { n: '外观碎片 ×5', p: 70, f: 5 }];
// 三个奖池。皮肤在 SKIN 里写 pool 就归到那个池，不写就是常驻；没做完的皮肤不要写进 SKIN，只在 soon 里预告
// 常驻池的保底、记录、目标沿用老字段（直接在钱包最外层），老存档不用搬；其他池放在 px 里，各自从 0 开始
const POOL = {
  std: { n: '常驻皮肤', open: 1, free: 24 * 3600e3, // 隔多久免费单抽一次（毫秒），从上一次免费抽算起
    cost: COST, pity: PITY, odds: ODDS, t: '一直开放，原有皮肤都在这里', col: '#8fb2e0' },
  beast: { n: '四圣兽系列', open: 1, cost: 150, pity: PITY, odds: ODDS, t: '龙、虎、朱雀、玄武主题皮肤', col: '#e0a13c' },
  fest: { n: '节日限定', open: 0, t: '新年、万圣节、圣诞等节日皮肤', col: '#d8563f', soon: ['新年', '万圣节', '圣诞'] } // 价格、概率和保底定下来之前不开
};
const poolOf = id => { const [h, k] = String(id).split('.'), s = SKIN[h] && Object.hasOwn(SKIN[h], k) && SKIN[h][k]; return s ? Object.hasOwn(POOL, s.pool) ? s.pool : 'std' : ''; };
const Wal = {
  d: null,
  fresh: () => ({ dia: 0, free: 0, frag: 0, pity: 0, n: 0, own: [], log: [], first: [], used: [], aim: '', px: Object.fromEntries(Object.keys(POOL).filter(p => p !== 'std').map(p => [p, { pity: 0, n: 0, log: [], aim: '' }])) }),
  bag: (p, w = Wal.d) => p === 'std' ? w : w.px[p], // 某个池自己的保底、次数、记录和目标
  all: () => Object.keys(SKIN).flatMap(h => Object.keys(SKIN[h]).map(k => h + '.' + k)),
  // 一个池的数据：目标只认这个池的皮肤。记录是历史，皮肤后来换了池也留在当初抽它的那个池里
  tidy(b, q, p, own) { const n = (v, m) => Number.isFinite(v) ? clamp(Math.floor(v), 0, m) : 0, mine = s => typeof s === 'string' && poolOf(s) === p; b.pity = n(q.pity, (POOL[p].pity || PITY) - 1); b.n = n(q.n, 9999999); if (mine(q.aim) && !own.includes(q.aim)) b.aim = q.aim; if (Array.isArray(q.log)) b.log = q.log.filter(e => e && Number.isFinite(e.t) && Number.isFinite(e.c) && (Number.isFinite(e.f) || poolOf(e.s))).slice(0, 200); },
  // 玄龙剑尊、金龙天君从无尘移给了凌霄：拥有、目标和记录跟着改名，不重复发，保底不动。写回时旧名字也留一份，开着老页面也不会丢
  moved: q => JSON.parse(JSON.stringify(q).replace(/"chen\.(xuan|jin)"/g, '"sheng.$1"')), old: w => ({ ...w, own: [...w.own, ...w.own.filter(s => /^sheng\.(xuan|jin)$/.test(s)).map(s => s.replace('sheng', 'chen'))] }),
  clean(q) { if (q && typeof q === 'object') q = this.moved(q); const d = this.fresh(), n = (v, b) => Number.isFinite(v) ? clamp(Math.floor(v), 0, b) : 0; if (!q || typeof q !== 'object') return d; d.dia = n(q.dia, BIG); d.free = n(q.free, Date.now() + POOL.std.free); /* 手机时间调乱过也最多等两天 */ d.frag = n(q.frag, 9999999); if (Array.isArray(q.own)) d.own = this.all().filter(k => q.own.includes(k)); this.tidy(d, q, 'std', d.own); for (const p in d.px) { const b = q.px && q.px[p]; if (b && typeof b === 'object') this.tidy(d.px[p], b, p, d.own); } if (Array.isArray(q.used)) d.used = [...new Set(q.used)].filter(s => /^[0-9a-f]{16}$/.test(s)); if (Array.isArray(q.first)) d.first = [...new Set(q.first)].filter(i => Number.isInteger(i) && i >= 0 && i < STAGE.length); return d; },
  // 每次都先读最新的一份，开着两个页面也不会重复花同一笔钻石
  read() { try { const s = localStorage.getItem(WKEY); if (s) return this.clean(JSON.parse(s)); } catch (e) { } return this.clean(JSON.parse(JSON.stringify(this.d || this.fresh()))); },
  load() { this.d = this.read(); },
  // 在副本上算完，一次写入成功才算数；写失败就什么都没发生
  tx(fn) { const w = this.read(), r = fn(w); if (!r) return null; try { const s = JSON.stringify(this.old(w)); localStorage.setItem(WKEY, s); if (localStorage.getItem(WKEY) !== s) return null; } catch (e) { return null; } this.d = w; Acc.touch(); return r; },
  has(h, k) { return !k || this.d.own.includes(h + '.' + k); },
  of(p) { return this.all().filter(k => poolOf(k) === p); },
  left(w = this.d, p = '') { return (p ? this.of(p) : this.all()).filter(k => !w.own.includes(k)); },
  can(id) { const p = poolOf(id); return !!p && !!POOL[p].open; },
  // 通关奖励：存不进去时先记在内存里，这次打开期间还在
  // first 记下每一关的首通奖励领过没有，和关卡进度分开存，清掉进度或导入存档码也不能再领一次首通
  again(i) { return Save.d.stars[i] > 0 || this.d.first.includes(i); },
  mark(w) { for (const i in Save.d.stars) if (Save.d.stars[i] > 0 && !w.first.includes(+i)) w.first.push(+i); return 1; },
  win(i, done) { const f = w => { const again = !!done || w.first.includes(i); this.mark(w); if (!w.first.includes(i)) w.first.push(i); return { again, v: (w.dia += DIA(i, again), DIA(i, again)) }; }; return this.tx(f) || f(this.d); }
};
const rand = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } };
const Gacha = {
  // 抽一次：只动传进来的副本 w，保底和记录只动 id 所在的池。完整皮肤只会是 id 这一款，保底也一样
  one(w, rnd01, id, free) {
    const p = poolOf(id), L = POOL[p], g = Wal.bag(p, w), c = g.pity + 1; let r = rnd01() * 100, o = L.odds[L.odds.length - 1]; if (c >= L.pity) o = L.odds[0]; else for (const q of L.odds) { if (r < q.p) { o = q; break; } r -= q.p; }
    const e = { t: Date.now(), c }; if (free) { w.free = e.t; e.z = 1; } else w.dia -= L.cost; g.n++; if (o.skin) { e.s = id; w.own.push(id); g.aim = ''; g.pity = 0; } else { e.f = o.f; w.frag += o.f; g.pity = c; }
    g.log.unshift(e); g.log.length = Math.min(g.log.length, 200); return e;
  },
  // 抽取目标：正在看的这款，已经拥有就没有目标
  aim(w = Wal.d) { return this.sel && Wal.can(this.sel) && Wal.left(w).includes(this.sel) ? this.sel : ''; },
  // 对着目标 id 抽 n 次，每次独立。中途抽到就停，没抽的不扣钻。目标已拥有、奖池没开时整次作废，一颗钻都不扣
  pull(n, rnd01 = rand, id = this.aim()) { return Wal.tx(w => { if (!id || !Wal.can(id) || w.dia < POOL[poolOf(id)].cost * n || !Wal.left(w).includes(id)) return null; const out = []; while (out.length < n && !w.own.includes(id)) out.push(this.one(w, rnd01, id)); return out; }); },
  // 还要等多少毫秒才能免费抽，0 表示现在就能抽
  wait0: (w = Wal.d) => Math.max(0, (w.free || 0) + POOL.std.free - Date.now()),
  free: (w = Wal.d) => !Gacha.wait0(w) && Wal.left(w, 'std').length > 0,
  // 免费单抽：只在常驻池，不扣钻，保底照算。能不能抽在写入时再查一遍，开两个页面也只能抽一次
  gift(rnd01 = rand, id = this.aim()) { return Wal.tx(w => !id || poolOf(id) !== 'std' || !this.free(w) || !Wal.left(w).includes(id) ? null : [this.one(w, rnd01, id, 1)]); },
  left0() { const s = Math.ceil(this.wait0() / 1000), z = v => String(v).padStart(2, '0'); return `${z(s / 3600 | 0)}:${z((s / 60 | 0) % 60)}:${z(s % 60)}`; },
  tick() { const e = $('gFree'); if (!e || $('gacha').hidden) return; if (this.wait0()) e.textContent = this.left0(); else if ($('modal').hidden) this.info($('gMsg').textContent); },
  swap(id) { return Wal.tx(w => { if (!Wal.can(id) || w.frag < SWAP || !Wal.left(w).includes(id)) return null; const g = Wal.bag(poolOf(id), w); w.frag -= SWAP; w.own.push(id); if (g.aim === id) g.aim = ''; g.log.unshift({ t: Date.now(), c: 0, s: id }); g.log.length = Math.min(g.log.length, 200); return id; }); },
  name(id) { const [h, k] = id.split('.'); return SKIN[h][k].n; },
  sel: null, pool: null, busy: 0,
  face(wide, t) { UI.show('gacha'); const g = $('gacha'); g.classList.toggle('wide', wide); g.querySelector('.panel').scrollTop = 0; $('gBack').textContent = t; },
  back() { if (this.pool) this.hub(); else UI.home(); },
  bags: w => `<span><i class="dia"></i>${short(w.dia)}</span><span><i class="frg"></i>${w.frag}</span>`,
  // 三个奖池的选择界面
  hub() {
    Wal.load(); TRY = null; this.pool = this.sel = null; this.face(true, '返回大厅'); const w = Wal.d;
    $('gInfo').innerHTML = `<div class="gh"><h2>抽奖</h2>${this.bags(w)}</div><div class="hub">${Object.keys(POOL).map(p => { const L = POOL[p], A = Wal.of(p), g = Wal.bag(p), left = Wal.left(w, p), id = g.aim || left[0] || A[0], on = L.open && A.length; return `<button data-x="pool:${p}" style="--c:${L.col}"><span class="art">${L.open && id ? `<canvas width="200" height="260" data-full="${id}"></canvas>` : `<em>${p === 'beast' ? '圣兽' : '节日'}</em>`}</span><b>${L.n}</b><small>${L.t}</small><i>${!L.open ? '敬请期待' : !on ? '首款皮肤筹备中' : left.length ? p === 'std' && this.free(w) ? '今天可以免费抽一次' : `保底 ${g.pity}/${L.pity}` : '已集齐'}</i><u>${L.open ? `单抽 ${L.cost} 钻${on ? `　已拥有 ${A.length - left.length}/${A.length}` : ''}` : '活动还没开放'}</u></button>`; }).join('')}</div><p class="gt">三个奖池的保底进度和抽奖记录各算各的。钻石和碎片通用，只能靠打关卡和兑换码获得，不能购买。</p>`; this.art('gInfo');
  },
  // 进某个奖池；不带参数就留在当前皮肤所在的池
  open(p = poolOf(this.sel) || this.pool || 'std') {
    Wal.load(); const a = POOL[p].open ? Wal.of(p) : []; this.pool = p; if (!a.length) { TRY = null; this.sel = null; this.face(true, '返回奖池'); return this.wait(p); }
    const g = Wal.bag(p); if (!a.includes(this.sel)) this.sel = g.aim || Wal.left(Wal.d, p)[0] || a[0]; if (this.aim() && g.aim !== this.sel) Wal.tx(w => Wal.left(w).includes(this.sel) && (Wal.bag(p, w).aim = this.sel)); /* 记住目标，刷新后还是这款 */ const [h, k] = this.sel.split('.'), land = VW > VH; TRY = { [h]: k }; // 只是预览，离开这页就清掉
    newWorld('show', 1); W.cam.z = land ? 1.15 : 1.25; W.cam.x = land ? 265 : 262; W.x1 = 620; W.heroes = [makeHero(h, 200)]; W.heroes[0].cds = [0, 0, 0, 0]; const e = spawn('g', 325); e.spawn = 0; e.home = 325; e.mhp = e.hp = 1e9;
    this.face(false, '返回奖池'); this.info();
  },
  rules: L => `<h3>抽取概率</h3><table class="odds">${L.odds.map(o => `<tr><td>${o.n}</td><td>${o.p}%</td></tr>`).join('')}</table><p class="gt">这是每一抽的概率。加上第 ${L.pity} 抽必得，平均约 32 抽得到一款。完整皮肤只会是当前目标，${L.n}里的目标共用一个保底进度，和其他奖池互不影响，抽到完整皮肤才清零。五连抽就是独立抽 5 次，中途抽到目标就停，没抽的不扣钻。钻石靠打关卡和兑换码获得，不能购买。</p>`,
  // 还没有皮肤可抽，或者活动没开
  wait(p) {
    const L = POOL[p], w = Wal.d, g = Wal.bag(p); $('gInfo').innerHTML = `<div class="gh"><h2>${L.n}</h2>${this.bags(w)}</div><div class="soon"><b>${L.open ? '筹备中' : '敬请期待'}</b><p>${L.open ? '这个系列的皮肤还没有做完，做好一款放进来一款。现在不能抽，也不会扣钻石。' : '活动还没开放。价格、概率和保底会在开放前写在这里。'}</p><ul>${(L.soon || []).map(s => `<li>${s}<small>${L.open ? '筹备中' : '未开放'}</small></li>`).join('')}</ul></div>${L.open ? `<div class="pity"><p class="aim" id="gAim">当前抽取目标：<strong>无</strong></p><p><span>保底进度</span><b>${g.pity}/${L.pity}</b></p><div><i style="width:${g.pity / L.pity * 100}%"></i></div><small>单抽 ${L.cost} 钻石，五连抽 ${L.cost * 5} 钻石。</small></div><div class="gb">${[1, 5].map(n => `<button class="btn hot" data-x="${n === 1 ? 'one' : 'five'}" disabled><b>${n === 1 ? '单抽' : '五连抽'}</b><small>还没有可抽的皮肤</small></button>`).join('')}</div>${this.rules(L)}<div class="gl"><button class="btn" data-x="log">抽奖记录</button></div>` : ''}`;
  },
  info(msg = '') {
    const p = poolOf(this.sel), L = POOL[p], w = Wal.d, g = Wal.bag(p), A = Wal.of(p), left = Wal.left(w, p), [h, k] = this.sel.split('.'), own = Wal.has(h, k), none = !left.length, fr = p === 'std' && this.free(w), btn = (n, t) => { const c = L.cost * n, no = own || w.dia < c; if (n === 1 && fr && !own) return `<button class="btn hot fr" data-x="one"><b>免费单抽</b><small>0 钻</small></button>`; return `<button class="btn hot" data-x="${n === 1 ? 'one' : 'five'}" ${no ? 'disabled' : ''}><b>${t}</b><small>${none ? '皮肤已集齐' : own ? '这款已拥有' : no ? `还差 ${c - w.dia} 钻` : `<i class="dia"></i>${c}`}</small></button>`; };
    $('gInfo').innerHTML = `<div class="gh"><h2>${L.n}</h2>${this.bags(w)}</div>
<div class="gs">${A.length > 1 ? `<div class="gp">${A.map(q => `<button data-x="see:${q}" class="${q === this.sel ? 'on' : ''}" aria-pressed="${q === this.sel}">${this.name(q)}${left.includes(q) ? '' : '<small>已拥有</small>'}</button>`).join('')}</div>` : ''}<div class="gn"><b>${SKIN[h][k].n}</b><small>${HERO[h].n}的皮肤，只换外观和特效，不加属性</small>${L.free && !none && !fr ? `<em class="fe">下次免费 <b id="gFree">${this.left0()}</b></em>` : ''}<em class="${own ? 'y' : ''}">${own ? '已拥有' : '未拥有'}</em></div>
<div class="pfx">${HERO[h].sk.map((s, i) => `<button data-p="${i}" aria-label="预览${s.n}"><img src="${iconURL(h, i)}" alt="" draggable="false"><small>${s.n}</small></button>`).join('')}</div></div>
<div class="pity"><p class="aim" id="gAim">当前抽取目标：<strong>${own ? '无' : SKIN[h][k].n}</strong></p><p><span>保底进度</span><b>${g.pity}/${L.pity}</b></p><div><i style="width:${g.pity / L.pity * 100}%"></i></div><small>${none ? '这个奖池的皮肤你都有了，等新皮肤加入再抽。' : own ? `这款已拥有，可以预览、试穿和换装。要继续抽，请先点上面的「${this.name(left[0])}」。` : `最多再抽 ${L.pity - g.pity} 次，必得「${SKIN[h][k].n}」。同一奖池换目标不清零。`}</small>${L.soon ? `<small class="nx">筹备中：${L.soon.join('、')}</small>` : ''}</div>
<div class="gb">${btn(1, '单抽')}${btn(5, '五连抽')}</div>${L.free && !none && fr ? `<p class="gfr">${own ? '免费单抽还没用，先点上面没拥有的皮肤' : '常驻皮肤每 24 小时免费单抽一次，保底照算'}</p>` : ''}<p id="gMsg" role="status">${msg}</p>
${this.rules(L)}
<h3>碎片兑换</h3><div class="gx"><p>${w.frag}/${SWAP} 碎片，可以直接换「${SKIN[h][k].n}」，不影响保底进度</p><button class="btn" data-x="swap" ${own || w.frag < SWAP ? 'disabled' : ''}>${own ? '已拥有' : '兑换'}</button></div>
<div class="gl"><button class="btn" data-x="log">抽奖记录</button><button class="btn" data-x="try">训练场试穿</button><button class="btn" data-x="wear">换装</button></div>`;
  },
  show(out, asked = out.length) { // 翻牌
    $('modal').hidden = false; const L = POOL[this.pool], got = out.find(e => e.s), paid = out.filter(e => !e.z).length * L.cost, w = Wal.d;
    $('box').innerHTML = `<h2 id="gBox">${got ? '获得新皮肤' : '抽奖结果'}</h2><div class="cards">${out.map((e, i) => `<div class="card${e.s ? ' sk1' : ''}" style="animation-delay:${i * .13}s">${e.s ? `<canvas width="200" height="260" data-full="${e.s}"></canvas><b>${this.name(e.s)}</b><small>${e.c >= L.pity ? '保底获得' : `第 ${e.c} 抽`}</small>` : `<i class="frg"></i><b>碎片 ×${e.f}</b>`}</div>`).join('')}</div><p>${got && asked > out.length ? `第 ${out.length} 抽就抽到了，剩下 ${asked - out.length} 抽没有抽，也没有扣钻。<br>` : ''}${out[0].z ? '免费单抽，没有花钻石' : `花费 ${paid} 钻石`}，剩余 ${w.dia}　${L.n}保底 ${Wal.bag(this.pool).pity}/${L.pity}</p><div class="row">${got ? '<button class="btn" data-x="on:' + got.s + '">现在换上</button>' : ''}<button class="btn hot" data-x="close">收下</button></div>`; this.art();
  },
  art(b = 'box') { $(b).querySelectorAll('[data-full]').forEach(c => full(c, ...c.dataset.full.split('.'))); },
  log() {
    const f = t => { const d = new Date(t), z = v => String(v).padStart(2, '0'); return `${d.getMonth() + 1}月${d.getDate()}日 ${z(d.getHours())}:${z(d.getMinutes())}`; }, g = Wal.bag(this.pool), L = g.log;
    $('modal').hidden = false; $('box').innerHTML = `<h2 id="gBox">${POOL[this.pool].n}记录</h2><p>这个奖池共抽 ${g.n} 次${L.length >= 200 ? '，这里显示最近 200 条' : ''}</p><ul class="glog">${L.length ? L.map(e => `<li class="${e.s ? 'y' : ''}"><span>${f(e.t)}</span><b>${e.s ? this.name(e.s) : `碎片 ×${e.f}`}</b><small>${e.z ? '免费　' : ''}${e.c ? `保底第 ${e.c} 抽` : '碎片兑换'}</small></li>`).join('') : '<li>还没有抽过</li>'}</ul><div class="row"><button class="btn hot" data-x="close">关闭</button></div>`;
  },
  equip(id) { const [h, k] = id.split('.'); if (!Wal.has(h, k)) return; (Save.d.skin = Save.d.skin || {})[h] = k; Save.save(); $('pick').innerHTML = ''; },
  act(v) {
    const now = performance.now(), [c, id] = v.split(':'), [h, k] = (this.sel || '.').split('.');
    if (c === 'pool') { if (Object.hasOwn(POOL, id)) { this.sel = null; this.open(id); } return; }
    if (c === 'one' || c === 'five') { if (now < this.busy || !$('modal').hidden) return; this.busy = now + 500; const n = c === 'one' ? 1 : 5, out = n === 1 && this.pool === 'std' && this.free() ? this.gift() : this.pull(n); this.info(out ? '' : '没有抽成，钻石没有扣。可能是钻石不够、这款已经拥有，或浏览器不允许保存数据。'); if (out) { Snd.play(out.some(e => e.s) ? 'up' : 'coin'); this.show(out, n); } }
    else if (c === 'swap') { const r = this.swap(this.sel); this.info(r ? '' : '没有兑换成，碎片没有扣。'); if (r) { Snd.play('up'); $('modal').hidden = false; $('box').innerHTML = `<h2 id="gBox">兑换成功</h2><div class="cards"><div class="card sk1"><canvas width="200" height="260" data-full="${r}"></canvas><b>${this.name(r)}</b></div></div><div class="row"><button class="btn" data-x="on:${r}">现在换上</button><button class="btn hot" data-x="close">收下</button></div>`; this.art(); } }
    else if (c === 'on') { this.equip(id); $('modal').hidden = true; this.info('已换上，正式战斗里也会用这套。'); }
    else if (c === 'close') $('modal').hidden = true; else if (c === 'log') this.log(); else if (c === 'see') { this.sel = id; this.open(); }
    else if (c === 'try') { UI.preTrain(h); UI.preSkin(k); } else if (c === 'wear') UI.heroes(h, '#hSkin'); else if (c === 'open') this.open();
  }
};
setInterval(() => Gacha.tick(), 1000);
