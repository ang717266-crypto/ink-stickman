// 钻石与皮肤抽奖。正式数据单独存一份（WKEY），不进存档码，也不受训练场影响
// 以后接联机时，钻石、抽奖结果和皮肤拥有状态必须由服务器计算和校验，本地这份只能当显示用
const WKEY = 'ink-stickman-wallet-v1', PITY = 50, COST = 100, SWAP = 300, DIA = (i, again) => i % 4 === 3 ? again ? 13 : 25 : again ? 5 : 10; // 首通：章节最后一关 25 钻，其余 10 钻。重复通关固定给一半，12.5 进位成 13
const BIG = 9999999999; // 钻石和金币最多存这么多
const ODDS = [{ n: '完整皮肤', p: 2, skin: 1 }, { n: '外观碎片 ×20', p: 6, f: 20 }, { n: '外观碎片 ×10', p: 22, f: 10 }, { n: '外观碎片 ×5', p: 70, f: 5 }];
const Wal = {
  d: null,
  fresh: () => ({ dia: 0, frag: 0, pity: 0, n: 0, own: [], log: [], first: [], used: [], aim: '' }),
  all: () => Object.keys(SKIN).flatMap(h => Object.keys(SKIN[h]).map(k => h + '.' + k)),
  clean(q) { const d = this.fresh(), n = (v, b) => Number.isFinite(v) ? clamp(Math.floor(v), 0, b) : 0; if (!q || typeof q !== 'object') return d; d.dia = n(q.dia, BIG); d.frag = n(q.frag, 9999999); d.pity = n(q.pity, PITY - 1); d.n = n(q.n, 9999999); if (Array.isArray(q.own)) d.own = this.all().filter(k => q.own.includes(k)); if (this.all().includes(q.aim) && !d.own.includes(q.aim)) d.aim = q.aim; /* 当前抽取目标，只能是还没有的皮肤 */ if (Array.isArray(q.used)) d.used = [...new Set(q.used)].filter(s => /^[0-9a-f]{16}$/.test(s)); if (Array.isArray(q.first)) d.first = [...new Set(q.first)].filter(i => Number.isInteger(i) && i >= 0 && i < STAGE.length); if (Array.isArray(q.log)) d.log = q.log.filter(e => e && Number.isFinite(e.t) && Number.isFinite(e.c) && (Number.isFinite(e.f) || this.all().includes(e.s))).slice(0, 200); return d; },
  // 每次都先读最新的一份，开着两个页面也不会重复花同一笔钻石
  read() { try { const s = localStorage.getItem(WKEY); if (s) return this.clean(JSON.parse(s)); } catch (e) { } return this.clean(JSON.parse(JSON.stringify(this.d || this.fresh()))); },
  load() { this.d = this.read(); },
  // 在副本上算完，一次写入成功才算数；写失败就什么都没发生
  tx(fn) { const w = this.read(), r = fn(w); if (!r) return null; try { const s = JSON.stringify(w); localStorage.setItem(WKEY, s); if (localStorage.getItem(WKEY) !== s) return null; } catch (e) { return null; } this.d = w; return r; },
  has(h, k) { return !k || this.d.own.includes(h + '.' + k); },
  left(w = this.d) { return this.all().filter(k => !w.own.includes(k)); },
  // 通关奖励：存不进去时先记在内存里，这次打开期间还在
  // first 记下每一关的首通奖励领过没有，和关卡进度分开存，清掉进度或导入存档码也不能再领一次首通
  again(i) { return Save.d.stars[i] > 0 || this.d.first.includes(i); },
  mark(w) { for (const i in Save.d.stars) if (Save.d.stars[i] > 0 && !w.first.includes(+i)) w.first.push(+i); return 1; },
  win(i, done) { const f = w => { const again = !!done || w.first.includes(i); this.mark(w); if (!w.first.includes(i)) w.first.push(i); return { again, v: (w.dia += DIA(i, again), DIA(i, again)) }; }; return this.tx(f) || f(this.d); }
};
const rand = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } };
const Gacha = {
  // 抽一次：只动传进来的副本 w。完整皮肤只会是 id 这一款，保底也一样
  one(w, rnd01, id) {
    const c = w.pity + 1; let r = rnd01() * 100, o = ODDS[ODDS.length - 1]; if (c >= PITY) o = ODDS[0]; else for (const q of ODDS) { if (r < q.p) { o = q; break; } r -= q.p; }
    const e = { t: Date.now(), c }; w.dia -= COST; w.n++; if (o.skin) { e.s = id; w.own.push(id); w.aim = ''; w.pity = 0; } else { e.f = o.f; w.frag += o.f; w.pity = c; }
    w.log.unshift(e); w.log.length = Math.min(w.log.length, 200); return e;
  },
  // 抽取目标：正在看的这款，已经拥有就没有目标
  aim(w = Wal.d) { return this.sel && Wal.left(w).includes(this.sel) ? this.sel : ''; },
  // 对着目标 id 抽 n 次，每次独立。中途抽到就停，没抽的不扣钻。目标已拥有时整次作废，一颗钻都不扣
  pull(n, rnd01 = rand, id = this.aim()) { return Wal.tx(w => { if (!id || w.dia < COST * n || !Wal.left(w).includes(id)) return null; const out = []; while (out.length < n && !w.own.includes(id)) out.push(this.one(w, rnd01, id)); return out; }); },
  swap(id) { return Wal.tx(w => { if (w.frag < SWAP || !Wal.left(w).includes(id)) return null; w.frag -= SWAP; w.own.push(id); if (w.aim === id) w.aim = ''; w.log.unshift({ t: Date.now(), c: 0, s: id }); return id; }); },
  name(id) { const [h, k] = id.split('.'); return SKIN[h][k].n; },
  sel: null, busy: 0,
  open() {
    Wal.load(); const a = Wal.all(); if (!a.includes(this.sel)) this.sel = Wal.d.aim || Wal.left()[0] || a[0]; if (this.aim() && Wal.d.aim !== this.sel) Wal.tx(w => Wal.left(w).includes(this.sel) && (w.aim = this.sel)); /* 记住目标，刷新后还是这款 */ const [h, k] = this.sel.split('.'), land = VW > VH; TRY = { [h]: k }; // 只是预览，离开这页就清掉
    newWorld('show', 1); W.cam.z = land ? 1.15 : 1.25; W.cam.x = land ? 265 : 262; W.x1 = 620; W.heroes = [makeHero(h, 200)]; W.heroes[0].cds = [0, 0, 0, 0]; const e = spawn('g', 325); e.spawn = 0; e.home = 325; e.mhp = e.hp = 1e9;
    UI.show('gacha'); $('gacha').querySelector('.panel').scrollTop = 0; this.info();
  },
  info(msg = '') {
    const w = Wal.d, left = Wal.left(), [h, k] = this.sel.split('.'), own = Wal.has(h, k), none = !left.length, btn = (n, t) => { const c = COST * n, no = own || w.dia < c; return `<button class="btn hot" data-x="${n === 1 ? 'one' : 'five'}" ${no ? 'disabled' : ''}><b>${t}</b><small>${none ? '皮肤已集齐' : own ? '这款已拥有' : no ? `还差 ${c - w.dia} 钻` : `<i class="dia"></i>${c}`}</small></button>`; };
    $('gInfo').innerHTML = `<div class="gh"><h2>皮肤抽奖</h2><span><i class="dia"></i>${short(w.dia)}</span><span><i class="frg"></i>${w.frag}</span></div>
<div class="gs">${Wal.all().length > 1 ? `<div class="gp">${Wal.all().map(q => `<button data-x="see:${q}" class="${q === this.sel ? 'on' : ''}" aria-pressed="${q === this.sel}">${this.name(q)}${left.includes(q) ? '' : '<small>已拥有</small>'}</button>`).join('')}</div>` : ''}<div class="gn"><b>${SKIN[h][k].n}</b><small>${HERO[h].n}的皮肤，只换外观和特效，不加属性</small><em class="${own ? 'y' : ''}">${own ? '已拥有' : '未拥有'}</em></div>
<div class="pfx">${HERO[h].sk.map((s, i) => `<button data-p="${i}" aria-label="预览${s.n}"><img src="${iconURL(h, i)}" alt="" draggable="false"><small>${s.n}</small></button>`).join('')}</div></div>
<div class="pity"><p class="aim" id="gAim">当前抽取目标：<strong>${own ? '无' : SKIN[h][k].n}</strong></p><p><span>保底进度</span><b>${w.pity}/${PITY}</b></p><div><i style="width:${w.pity / PITY * 100}%"></i></div><small>${none ? '池里的皮肤你都有了，等新皮肤加入再抽。' : own ? `这款已拥有，可以预览、试穿和换装。要继续抽，请先点上面的「${this.name(left[0])}」。` : `最多再抽 ${PITY - w.pity} 次，必得「${SKIN[h][k].n}」。换目标不清零。`}</small></div>
<div class="gb">${btn(1, '单抽')}${btn(5, '五连抽')}</div><p id="gMsg" role="status">${msg}</p>
<h3>抽取概率</h3><table class="odds">${ODDS.map(o => `<tr><td>${o.n}</td><td>${o.p}%</td></tr>`).join('')}</table><p class="gt">这是每一抽的概率。加上第 ${PITY} 抽必得，平均约 32 抽得到一款。完整皮肤只会是当前目标，所有目标共用一个保底进度，抽到完整皮肤才清零。五连抽就是独立抽 5 次，中途抽到目标就停，没抽的不扣钻。钻石靠打关卡和兑换码获得，不能购买。</p>
<h3>碎片兑换</h3><div class="gx"><p>${w.frag}/${SWAP} 碎片，可以直接换「${SKIN[h][k].n}」，不影响保底进度</p><button class="btn" data-x="swap" ${own || w.frag < SWAP ? 'disabled' : ''}>${own ? '已拥有' : '兑换'}</button></div>
<div class="gl"><button class="btn" data-x="log">抽奖记录</button><button class="btn" data-x="try">训练场试穿</button><button class="btn" data-x="wear">换装</button></div>`;
  },
  show(out, asked = out.length) { // 翻牌
    $('modal').hidden = false; const got = out.find(e => e.s), paid = out.length * COST, w = Wal.d;
    $('box').innerHTML = `<h2 id="gBox">${got ? '获得新皮肤' : '抽奖结果'}</h2><div class="cards">${out.map((e, i) => `<div class="card${e.s ? ' sk1' : ''}" style="animation-delay:${i * .13}s">${e.s ? `<canvas width="200" height="260" data-full="${e.s}"></canvas><b>${this.name(e.s)}</b><small>${e.c >= PITY ? '保底获得' : `第 ${e.c} 抽`}</small>` : `<i class="frg"></i><b>碎片 ×${e.f}</b>`}</div>`).join('')}</div><p>${got && asked > out.length ? `第 ${out.length} 抽就抽到了，剩下 ${asked - out.length} 抽没有抽，也没有扣钻。<br>` : ''}花费 ${paid} 钻石，剩余 ${w.dia}　保底 ${w.pity}/${PITY}</p><div class="row">${got ? '<button class="btn" data-x="on:' + got.s + '">现在换上</button>' : ''}<button class="btn hot" data-x="close">收下</button></div>`; this.art();
  },
  art() { $('box').querySelectorAll('[data-full]').forEach(c => full(c, ...c.dataset.full.split('.'))); },
  log() {
    const f = t => { const d = new Date(t), z = v => String(v).padStart(2, '0'); return `${d.getMonth() + 1}月${d.getDate()}日 ${z(d.getHours())}:${z(d.getMinutes())}`; }, L = Wal.d.log;
    $('modal').hidden = false; $('box').innerHTML = `<h2 id="gBox">抽奖记录</h2><p>共抽 ${Wal.d.n} 次${L.length >= 200 ? '，这里显示最近 200 条' : ''}</p><ul class="glog">${L.length ? L.map(e => `<li class="${e.s ? 'y' : ''}"><span>${f(e.t)}</span><b>${e.s ? this.name(e.s) : `碎片 ×${e.f}`}</b><small>${e.c ? `保底第 ${e.c} 抽` : '碎片兑换'}</small></li>`).join('') : '<li>还没有抽过</li>'}</ul><div class="row"><button class="btn hot" data-x="close">关闭</button></div>`;
  },
  equip(id) { const [h, k] = id.split('.'); if (!Wal.has(h, k)) return; (Save.d.skin = Save.d.skin || {})[h] = k; Save.save(); $('pick').innerHTML = ''; },
  act(v) {
    const now = performance.now(), [c, id] = v.split(':'), [h, k] = this.sel.split('.');
    if (c === 'one' || c === 'five') { if (now < this.busy || !$('modal').hidden) return; this.busy = now + 500; const n = c === 'one' ? 1 : 5, out = this.pull(n); this.info(out ? '' : '没有抽成，钻石没有扣。可能是钻石不够、这款已经拥有，或浏览器不允许保存数据。'); if (out) { Snd.play(out.some(e => e.s) ? 'up' : 'coin'); this.show(out, n); } }
    else if (c === 'swap') { const r = this.swap(this.sel); this.info(r ? '' : '没有兑换成，碎片没有扣。'); if (r) { Snd.play('up'); $('modal').hidden = false; $('box').innerHTML = `<h2 id="gBox">兑换成功</h2><div class="cards"><div class="card sk1"><canvas width="200" height="260" data-full="${r}"></canvas><b>${this.name(r)}</b></div></div><div class="row"><button class="btn" data-x="on:${r}">现在换上</button><button class="btn hot" data-x="close">收下</button></div>`; this.art(); } }
    else if (c === 'on') { this.equip(id); $('modal').hidden = true; this.info('已换上，正式战斗里也会用这套。'); }
    else if (c === 'close') $('modal').hidden = true; else if (c === 'log') this.log(); else if (c === 'see') { this.sel = id; this.open(); }
    else if (c === 'try') { UI.preTrain(h); UI.preSkin(k); } else if (c === 'wear') UI.heroes(h, '#hSkin'); else if (c === 'open') this.open();
  }
};
