// 输入、界面、主循环
const Input = {
  mx: 0, atk: 0, buf: null, bt: 0, keys: {}, kb: false,
  // 自动识别设备：碰屏幕用触屏布局，动鼠标或按键盘用电脑布局
  mode(kb) { if (this.kb === kb && document.body.dataset.in || UI.ked) return; this.kb = kb; document.body.dataset.in = kb ? 'kb' : 'touch'; this.mx = this.atk = 0; },
  press(k) { this.buf = k; this.bt = .28; if (k === 'atk') this.atk = 1; },
  apply(f) {
    if (this.bt > 0) this.bt -= 1 / 60; else this.buf = null;
    const b = this.buf; let done = 0;
    if (b === 'jump') { const j = f.jumps; tryJump(f); done = f.jumps !== j; }
    else if (b === 'dash') { tryDash(f); done = f.dashT > 0; }
    else if (b && b[0] === 's') { done = trySkill(f, +b[1]); }
    else if (b === 'atk') { const a = f.act; tryAttack(f); done = f.act !== a; }
    if (done) this.buf = null; if (this.atk && !this.buf) tryAttack(f);
  }
};
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const SLOT = { wp: ['武器', '攻击'], ar: ['护甲', '生命'], ch: ['护符', '暴击'] };
const RARD = ['#5f5850', '#1c6e36', '#1a5b98', '#7234a8', '#96560a']; // 宣纸底上用的深色品质色
const stars = n => '<span class="stars">' + [1, 2, 3].map(i => i <= n ? '★' : '<s>★</s>').join('') + '</span>';
const nick = h => HERO[h].sn || HERO[h].n; // 窄地方用短名
const unlocked = h => HERO[h].unlock === 0 || Save.d.stars[HERO[h].unlock - 1 + 0] > 0;
const nextStage = () => { let i = 0; while (i < STAGE.length && Save.d.stars[i]) i++; return i; };
const skCost = l => Math.round(80 * Math.pow(1.42, l - 1)), gCost = e => Math.round(70 * Math.pow(1.5, e));

const UI = {
  ch: 0, hero: 'yue', hudT: 0, hint: null,
  show(id) { for (const s of ['home', 'heroes', 'pre', 'gacha', 'room', 'modal', 'hud']) $(s).hidden = s !== id; if (id === 'hud') applyKeys(); },
  home(keep) {
    { const D = Save.d, t = D.team.filter(unlocked); if (t.length !== D.team.length) D.team = t.length ? t : ['yue']; } // 旧存档里可能有现在还没解锁的英雄
    this.show('home'); Snd.fight = false; const n = nextStage(); this.ch = this.ch ?? 0;
    newWorld('home', CHAP[this.ch].t); Snd.mood = this.ch; W.x0 = -200; W.heroes = Save.d.team.slice().reverse().map((h, i, A) => { const f = makeHero(h, 196 + (i - (A.length - 1) / 2) * 66); f.dir = 1; return f; }); W.lead = -1; W.heroes[-1] = undefined; // 队长站最前面
    const D = Save.d, need = xpNeed(D.lv); W.heroes.forEach(f => { f.home = f.x; }); this.inked();
    $('lvl').querySelector('b').textContent = D.lv; $('lvl').querySelector('small').textContent = D.lv >= LVMAX ? '满级' : `经验 ${D.xp} / ${need}`; $('lvl').querySelector('i').style.width = Math.min(100, D.xp / need * 100) + '%'; Wal.load(); $('money').innerHTML = `<span title="钻石"><i class="dia"></i>${short(Wal.d.dia)}</span><span title="金币"><i class="cn"></i>${short(D.coins)}</span>`;
    $('plates').innerHTML = W.heroes.map(f => `<button class="plate" data-hero="${f.h}" aria-label="查看${f.D.n}" title="${nick(f.h)}"></button>`).join(''); this.pk = '';
this.cp = this.ch / 3 | 0; this.chapTabs();
    if (this.sel === undefined || this.sel >> 2 !== this.ch || this.sel > n) this.sel = clamp(n, this.ch * 4, this.ch * 4 + 3);
    $('stages').innerHTML = STAGE.slice(this.ch * 4, this.ch * 4 + 4).map((s, k) => { const i = this.ch * 4 + k, lock = i > n; return `<button data-s="${i}" class="${i === n ? 'next' : ''}${k === 3 ? ' bs' : ''}" ${lock ? 'disabled' : ''} aria-label="${this.ch + 1}-${k + 1} ${s.n}${lock ? '，未解锁' : ''}"><canvas width="128" height="128" data-k="${s.w[s.w.length - 1].slice(-1)[0].split('').sort((a, b) => FOE[b].hp - FOE[a].hp)[0]}"></canvas><b>${this.ch + 1}-${k + 1}</b><span>${s.n}</span>${lock ? '<em>未解锁</em>' : stars(Save.d.stars[i] || 0)}</button>`; }).join('');
    $('stages').querySelectorAll('canvas').forEach(c => bust(c, c.dataset.k));
    this.pickStage(this.sel);
    const nh = HORDER.filter(unlocked).length, sub = { stage: n < STAGE.length ? `下一关 ${stageNo(n)}` : '全部通关', hero: D.team.some(Tal.free) ? '有天赋点可用' : `${nh} / ${HORDER.length} 已加入`, train: '练招不限时', end: n < 4 ? '过 1-4 解锁' : `最高 ${D.endless} 波`, skin: Wal.left().length ? Wal.left(Wal.d, 'std').length ? `常驻保底 ${Wal.d.pity}/${PITY}` : '三个奖池' : '已集齐' };
    $('lob').querySelectorAll('button').forEach(b => { const k = b.dataset.l, c = b.querySelector('canvas'); if (!c.dataset.ok) { c.dataset.ok = 1; Lobby.icon(k, c); } b.style.setProperty('--c', Lobby.COL[k]); b.querySelector('small').textContent = sub[k]; b.disabled = k === 'end' && n < 4; });
    this.mapShow(keep === true);
    $('bNet').hidden = !Net.ready(); this.sndIcon(); this.bgmBar(); this.place();
  },
  // 章节每页 3 个，两边箭头翻页；没解锁的章节也能翻过去看名字
  cp: 0, t0: 0,
  chapTabs() {
    const n = nextStage(), last = Math.ceil(CHAP.length / 3) - 1, p = this.cp = clamp(this.cp, 0, last), ar = (v, no, t, d) => `<button class="pg" data-pg="${v}" aria-label="${t}" ${no ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
    $('chaps').innerHTML = ar(-1, !p, '前面的章节', 'M15 5l-7 7 7 7') + CHAP.slice(p * 3, p * 3 + 3).map((c, k) => { const i = p * 3 + k; return `<button role="tab" aria-selected="${i === this.ch}" aria-label="第 ${i + 1} 章 ${c.n}" data-c="${i}" class="${i === this.ch ? 'on' : ''}" ${i * 4 > n ? 'disabled' : ''}><small>第 ${i + 1} 章</small>${c.n}</button>`; }).join('') + ar(1, p === last, '后面的章节', 'M9 5l7 7-7 7');
  },
  // 关卡面板：点“闯关”才展开
  mapShow(on) { $('mapBg').hidden = $('map').hidden = !on; $('lob').inert = $('bar').inert = $('plates').inert = on; if (on) this.hov = null; },
  hov: null,
  bgmBar() {
    $('bgmN').textContent = SONGS[Bgm.i].n; $('bgmM').textContent = BGM_MODE[Bgm.mode];
    if ($('bgmBox') && !$('modal').hidden) this.bgmBox();
  },
  bgmBox() {
    $('modal').hidden = false; const L = Bgm.list();
    $('box').innerHTML = `<h2 id="bgmBox">大厅音乐</h2><div class="tr"><span>曲目</span><div>${SONGS.map((s, i) => `<button data-m="${i}" class="${i === Bgm.i ? 'on' : ''}" aria-pressed="${i === Bgm.i}" ${Bgm.bad[i] ? 'disabled' : ''}>${s.n}</button>`).join('')}</div></div>
<div class="tr"><span>播放</span><div>${Object.keys(BGM_MODE).map(m => `<button data-m="${m}" class="${m === Bgm.mode ? 'on' : ''}" aria-pressed="${m === Bgm.mode}">${BGM_MODE[m]}</button>`).join('')}</div></div>
<div class="row"><button class="btn" data-m="x">关闭</button><button class="btn hot" data-m="next" ${L.length < 2 ? 'disabled' : ''}>下一首</button></div>`;
  },
  // 选歌或切歌时如果声音关着，顺便打开
  bgmAct(v) {
    if (v === 'x') { $('modal').hidden = true; return; } if (BGM_MODE[v]) return Bgm.setMode(v);
    if (!Snd.on) { Snd.toggle(); this.sndIcon(); } v === 'next' ? Bgm.next() : Bgm.pick(+v);
  },
  sndIcon() { const b = $('bSnd'); b.classList.toggle('mute', !Snd.on); b.title = Snd.on ? '音效开' : '音效关'; b.setAttribute('aria-pressed', Snd.on); },
  pickStage(i) {
    this.sel = i; const S = STAGE[i], D = Save.d, st = D.stars[i] || 0, ks = [...new Set(S.w.flat().join(''))].sort((a, b) => FOE[b].hp - FOE[a].hp), lim = 120 + (i % 4 === 3 ? 30 : 0), nh = HORDER.find(h => HERO[h].unlock === i + 1);
    $('stages').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === i));
    $('brief').innerHTML = `<div class="bt"><h2>${S.n}</h2><span class="${D.lv < recLv(i) ? 'low' : ''}">推荐 ${recLv(i)} 级</span></div>
<div class="foes" aria-label="本关敌人">${ks.slice(0, 4).map(k => `<figure><canvas width="96" height="96" data-k="${k}"></canvas><figcaption>${FOE[k].n}</figcaption></figure>`).join('')}</div>
<p class="goal">${st ? `三星：无人倒下，${lim} 秒内通关` : `首通得 <b>${100 + i * 40}</b> 金币${nh && !unlocked(nh) ? `，<b>${HERO[nh].n}</b>加入队伍` : ''}`}<br>${Wal.again(i) ? `重复通关得 <b>${DIA(i, 1)}</b> 钻石（50%）` : `首次通关得 <b>${DIA(i)}</b> 钻石`}</p>
<button id="bGo" class="go">出战</button>`;
    $('brief').querySelectorAll('canvas').forEach(c => bust(c, c.dataset.k));
  },
  // 毛笔底纹只画一次，当作按钮和标签的背景
  inked() {
    if (this.ink1) return; this.ink1 = 1; const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return `url(${c.toDataURL()})`; }, st = document.documentElement.style;
    const bar = (col, sd) => g => { brush(g, linePts(4, 62, 596, 56, 5, 40), 50, col, sd, { dry: 7, peak: .5 }); brush(g, linePts(20, 50, 560, 66, 4, 40), 46, col, sd + 3, { dry: 4, peak: .42 }); };
    st.setProperty('--sHot', mk(600, 120, bar('#b32d1a', 3))); st.setProperty('--sInk', mk(600, 120, bar('#2b62c9', 8)));
    st.setProperty('--sPath', mk(600, 40, g => brush(g, linePts(6, 22, 594, 18, 7, 40), 4.5, '#4f6fc0', 5, { dry: 5, peak: .5 })));
  },
  // 大厅里建筑按钮和英雄的位置都跟着 Lobby.lay() 走
  place() {
    const key = VW + 'x' + VH + W.heroes.length; if (this.pk === key) return; this.pk = key; const L = Lobby.lay(), hs = W.heroes, n = hs.length, gap = 66;
    $('home').style.setProperty('--bar', L.bar + 'px'); $('lob').querySelectorAll('button').forEach(b => { const q = L.b[b.dataset.l]; b.style.cssText += `;left:${q.x - q.h / 2}px;top:${q.y - q.h * .95}px;width:${q.h}px;--s:${q.h}px`; });
    W.cam.z = Math.min(L.hw / ((n - 1) * gap + 60), L.A * (L.land ? .22 : .13) / 98) / SC; const z = SC * W.cam.z, cx = hs.reduce((a, f) => a + f.home, 0) / n; W.cam.x = cx - (L.hx - VW / 2) / z;
    [...$('plates').children].forEach((b, i) => { const w = gap * z, h = 92 * z; b.style.cssText = `left:${L.hx + (hs[i].home - cx) * z - w / 2}px;top:${L.gy - h}px;width:${w}px;height:${h}px`; });
  },
  begin(i, net) {
    const team = Save.d.team.filter(unlocked); if (net) Net.world(i); else startStage(i, team.length ? team : ['yue']); this.show('hud'); Snd.fight = true; Snd.mood = W.theme; this.trainBar(); this.buildTeam(); this.syncLead(true); $('tip').hidden = true;
    this.tip(''); this.hint = undefined; this.mark(null);
  },
  // 进训练场前先选英雄和皮肤。能试没解锁的，只记在 TRY 里
  preTrain(h = TR.hero) { tryOn(); this.preOn(h); this.show('pre'); $('pre').querySelector('.panel').scrollTop = 0; },
  preOn(h) {
    TR.hero = h; const land = VW > VH; newWorld('show', HORDER.indexOf(h) % 3); W.cam.z = land ? 1.15 : 1.25; W.cam.x = land ? 265 : 262; W.x1 = 620; W.heroes = [makeHero(h, 200)]; W.heroes[0].cds = [0, 0, 0, 0]; const e = spawn('g', 325); e.spawn = 0; e.home = 325; e.mhp = e.hp = 1e9; this.preInfo();
  },
  preInfo() {
    const h = TR.hero, H = HERO[h], k = skinOf(h), B = attrBase(h);
    $('pTabs').innerHTML = HORDER.map(q => `<button data-y="${q}" class="${q === h ? 'on' : ''}" aria-pressed="${q === h}" style="--c:${lookOf(q).col}"><canvas width="100" height="100"></canvas>${nick(q)}<small>${skinName(q)}</small></button>`).join(''); $('pTabs').querySelectorAll('canvas').forEach((c, i) => face(c, HORDER[i]));
    $('pInfo').style.setProperty('--c', lookOf(h).cc || lookOf(h).col);
    $('pInfo').innerHTML = `<h2>${H.n}</h2><span>${H.role}</span>${unlocked(h) ? '' : '<p class="try">还没解锁，这里可以试用，不会解锁到存档里。</p>'}
<h3>皮肤</h3><div class="skins">${skinKeys(h).map(q => `<button data-z="${q}" class="${q === k ? 'on' : ''}" aria-pressed="${q === k}"><canvas width="200" height="260"></canvas><b>${q ? SKIN[h][q].n : '默认外观'}</b><small>${q === k ? '已选' : '点击试穿'}</small></button>`).join('')}</div>
<h3>技能特效预览</h3><div class="pfx">${H.sk.map((s, i) => `<button data-p="${i}" aria-label="预览${s.n}"><img src="${iconURL(h, i)}" alt="" draggable="false"><small>${s.n}</small></button>`).join('')}</div>
<h3>正式属性</h3><div class="stat"><span>武器 <b>${WPN[H.look.wp]}</b></span>${Object.keys(ATTR).map(a => `<span>${ATTR[a].n} <b>${B[a]}${ATTR[a].pc ? '%' : ''}</b></span>`).join('')}</div>`;
    $('pInfo').querySelectorAll('.skins button').forEach(b => full(b.firstChild, h, b.dataset.z));
  },
  preSkin(k) { const h = TR.hero, f = W.heroes[0]; TRY[h] = k; f.cl = null; f.act = null; W.parts = []; W.sched = []; W.shots = []; W.zones = []; smoke(f.x, 26); this.preInfo(); },
  trainSkin(k) { const h = TR.hero; if (!skinKeys(h).includes(k)) return; TRY[h] = k; trainHero(h, 1); this.trainLook(); },
  trainLook() { $('pick').innerHTML = ''; this.buildTeam(); this.syncLead(true); this.hudT = 0; this.pickBar(); this.modBar(); },
  modBar() { const n = W.tr ? Object.keys(W.tr.mod).length : 0; $('modf').hidden = !n; if (n) $('modf').innerHTML = `训练专用属性<b>已调整 ${n} 项</b>`; },
  // 属性调试。输入框里的内容先放着，点“应用”才生效
  attrBox(msg = '', bad) {
    W.paused = 1; $('modal').hidden = false; const h = TR.hero, B = attrBase(h), m = W.tr.mod;
    $('box').innerHTML = `<h2 id="attrBox">属性调试</h2><p class="atip">${nick(h)}　只在这次训练里有效，退出或换英雄就清掉</p><div class="attrs">${Object.keys(ATTR).map(a => { const A = ATTR[a], u = A.pc ? '%' : ''; return `<div class="at" data-at="${a}"><label for="at-${a}">${A.n}<small>正式 ${B[a]}${u}</small></label><button data-b="-${a}" aria-label="${A.n}减少">－</button><span class="ai"><input id="at-${a}" type="text" inputmode="decimal" autocomplete="off" maxlength="12" value="${m[a] ?? B[a]}">${u ? `<i>${u}</i>` : ''}</span><button data-b="+${a}" aria-label="${A.n}增加">＋</button><em></em></div>`; }).join('')}</div>
<p id="atMsg" role="status" class="${bad ? 'bad' : ''}">${msg}</p><div class="row"><button class="btn" data-b="back">返回</button><button class="btn" data-b="reset">恢复默认属性</button><button class="btn hot" data-b="apply">应用</button></div>`; this.attrChk();
  },
  attrChk() {
    const B = attrBase(TR.hero), out = {}; let bad = 0; $('box').querySelectorAll('.at').forEach(d => { const k = d.dataset.at, r = attrParse(k, d.querySelector('input').value), on = !r.err && r.v !== B[k]; if (r.err) bad++; else if (on) out[k] = r.v; d.classList.toggle('bad', !!r.err); d.classList.toggle('chg', on); d.querySelector('em').textContent = r.err || ''; d.querySelector('input').setAttribute('aria-invalid', !!r.err); }); return bad ? null : out;
  },
  attrAct(v) {
    if (v === 'back') return this.trainMenu(); if (v === 'open') return this.attrBox();
    if (v === 'reset') { W.tr.mod = {}; this.attrDone(); return this.attrBox('已恢复正式属性，生命回满。'); }
    if (v === 'apply') { const o = this.attrChk(); if (!o) { $('atMsg').textContent = '有数值不对，还没有应用。'; $('atMsg').className = 'bad'; return; } W.tr.mod = o; this.attrDone(); const n = Object.keys(o).length; return this.attrBox(n ? `已应用，调整了 ${n} 项，生命回满。` : '已应用，现在都是正式属性。'); }
    const k = v.slice(1), A = ATTR[k], e = $('at-' + k); if (!A) return; const r = attrParse(k, e.value), c = r.err ? (W.tr.mod[k] ?? attrBase(TR.hero)[k]) : r.v; e.value = clamp(r1(c + (v[0] === '-' ? -A.st : A.st)), A.lo, A.hi); $('atMsg').textContent = ''; this.attrChk();
  },
  attrDone() { attrPut(W.heroes[0]); trainClear(); this.hudT = 0; this.tip(''); this.modBar(); },
  // 训练场：单人对木桩或敌人，选项随时可改
  train() { startTrain(); $('pick').innerHTML = ''; this.show('hud'); Snd.fight = true; Snd.mood = W.theme; this.buildTeam(); this.syncLead(true); this.hint = undefined; this.mark(null); this.trainBar(); this.tip(Input.kb ? '按 1 到 5 换英雄，F 满血，C 清零，R 全部重置，T 慢放，Esc 打开训练设置' : '点左上角的头像换英雄，点“设置”可以换皮肤、调属性、换对手'); clearTimeout(this.tt); this.tt = setTimeout(() => { if (W.tr) this.tip(''); }, 5000); },
  trainBar() { const t = !!W.tr; $('auto').hidden = $('coin').hidden = t; $('slow').hidden = $('zero').hidden = $('pick').hidden = !t; $('heal').hidden = !t || !!FOE[TR.foe].post; $('tools').classList.toggle('trn', t); $('bosst').textContent = ''; if (t) this.pickBar(); $('pause').textContent = t ? '设置' : '暂停'; $('pause').setAttribute('aria-label', t ? '训练设置' : '暂停'); const s = TR.speed; $('slow').textContent = s === 1 ? '慢放' : s === .5 ? '½ 速' : '¼ 速'; $('slow').classList.toggle('on', s < 1); this.modBar(); },
  // 全部英雄排成一行，点谁换谁，没解锁的也能试
  pickBar() {
    const el = $('pick'); if (!el.children.length) { el.innerHTML = HORDER.map(h => `<button data-pick="${h}" style="--c:${lookOf(h).col}" aria-label="换成${nick(h)}"><canvas width="100" height="100"></canvas><small>${nick(h)}</small></button>`).join(''); [...el.children].forEach((b, i) => { face(b.querySelector('canvas'), HORDER[i]); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Snd.init(); if (TR.hero !== HORDER[i]) this.trainPick(HORDER[i]); }); b.addEventListener('click', e => { if (!e.detail && TR.hero !== HORDER[i]) this.trainPick(HORDER[i]); }); }); }
    for (const b of el.children) { const on = b.dataset.pick === TR.hero; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  },
  trainSlow() { TR.speed = TR.speed === 1 ? .5 : TR.speed === .5 ? .25 : 1; this.trainBar(); },
  // heal 敌人回满血，zero 只清统计，all 连位置一起重来
  trainDo(v) { const post = FOE[TR.foe].post; if (v === 'heal') { if (post) return; trainHeal(); } else if (v === 'zero') trainClear(); else trainReset(); this.hudT = 0; this.tip({ heal: '敌人已恢复满血', zero: '伤害统计已清零', all: '对手位置、血量和统计都已重置' }[v]); clearTimeout(this.tt); this.tt = setTimeout(() => { if (W.tr) this.tip(''); }, 1400); },
  trainPick(h) { trainHero(h); this.modBar(); this.buildTeam(); this.syncLead(true); this.hudT = 0; this.pickBar(); },
  trainMenu() {
    W.paused = 1; $('modal').hidden = false; const top = $('box').scrollTop, row = (n, k, o, no = () => 0, lit = v => String(TR[k]) === String(v)) => `<div class="tr"><span>${n}</span><div>${o.map(([v, t]) => `<button data-o="${k}" data-w="${v}" class="${lit(v) ? 'on' : ''}" aria-pressed="${lit(v)}"${no(v) ? ' disabled' : ''}>${t}</button>`).join('')}</div></div>`;
    $('box').innerHTML = `<h2>训练场</h2><div class="opts">${row('更换英雄', 'hero', HORDER.map(h => [h, nick(h)]))}<div class="tr"><span>更换皮肤</span><div>${skinKeys(TR.hero).map(k => `<button data-z="${k}" class="${k === skinOf(TR.hero) ? 'on' : ''}" aria-pressed="${k === skinOf(TR.hero)}">${k ? SKIN[TR.hero][k].n : '默认外观'}</button>`).join('')}</div></div><div class="tr"><span>属性调试</span><div><button data-b="open" class="${Object.keys(W.tr.mod).length ? 'on' : ''}">${Object.keys(W.tr.mod).length ? `已调整 ${Object.keys(W.tr.mod).length} 项` : '打开面板'}</button></div></div>${row('对手', 'foe', ['w', 'g', 's', 'a', 'h', 'B', 'T', '2', '3'].map(k => [k, FOE[k].n]))}${row('数量', 'n', [[1, '1 个'], [3, '3 个']])}${row('对手动作', 'fight', [[0, '站着挨打'], [2, '左右移动'], [1, '会还手']], v => v && FOE[TR.foe].post, v => v ? TR.fight & v : !TR.fight)}<div class="tr"><span>重置</span><div>${FOE[TR.foe].post ? '' : '<button data-r="heal">恢复满血</button>'}<button data-r="zero">清零统计</button><button data-r="all">全部重置</button></div></div>${row('技能冷却', 'cd', [[0, '取消'], [1, '正常']])}${row('游戏速度', 'speed', [[1, '正常'], [.5, '½'], [.25, '¼']])}${row('骨骼显示', 'bones', [[0, '剪影'], [1, '骨骼']])}</div><div class="row"><button class="btn" data-a="home">退出</button>${Input.kb ? '' : '<button class="btn" data-a="keys">按键设置</button>'}<button class="btn hot" data-a="resume">继续</button></div>`; $('box').scrollTop = top;
  },
  trainSet(k, v) { if (k === 'hero' && v === TR.hero) return; if (k === 'fight' && +v && FOE[TR.foe].post) return; TR[k] = k === 'hero' || k === 'foe' ? v : k === 'fight' && +v ? TR.fight ^ +v : +v; /* 左右移动和会还手各自开关，可以一起亮 */ if (FOE[TR.foe].post) TR.fight = 0; /* 木桩只能站着挨打 */ if (k === 'hero') this.trainPick(v); if (k === 'foe' || k === 'n') { trainFoes(); trainClear(); this.hudT = 0; } if (k === 'fight') for (const f of W.foes) f.act = null; this.trainBar(); this.trainMenu(); },
  // 手机按键设置：直接拖真正的按键，松手就是它在战斗里的位置
  keyEdit(from) {
    const h = W.heroes[W.lead] ? W.heroes[W.lead].h : Save.d.team[0]; this.ked = { from, k: JSON.parse(JSON.stringify(Save.d.keys || {})), sel: 'atk', drag: null }; W.paused = from === 'home' ? 0 : 1; this.show('hud'); $('hud').classList.add('edit'); $('ked').hidden = false; this.mark(null);
    document.querySelectorAll('.sk').forEach((b, i) => { b.innerHTML = `<img src="${iconURL(h, i)}" alt="" draggable="false"><em></em>`; b.v = null; b.classList.remove('cd', 'rdy'); b.style.setProperty('--p', 0); }); const col = lookOf(h).col; $('btns').style.setProperty('--c', col); $('pad').style.setProperty('--c', col); this.keyPanel();
  },
  keyPanel() {
    const K = this.ked, o = (K.k[keyOri()] || {})[K.sel], R = PADS.map(k => { const r = keyEl(k).getBoundingClientRect(); return { k, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; }), hit = new Set();
    for (const a of R) for (const b of R) if (a.k < b.k) { const q = a.k === 'pad' || b.k === 'pad' ? Math.abs(a.x - b.x) < a.w + b.w - 4 && Math.abs(a.y - b.y) < a.h + b.h - 4 : Math.hypot(a.x - b.x, a.y - b.y) < a.w + b.w - 4; if (q) { hit.add(a.k); hit.add(b.k); } }
    for (const k of PADS) { const c = keyEl(k).classList; c.toggle('ksel', k === K.sel); c.toggle('khit', hit.has(k)); }
    const s = o ? o[2] : 1, w = h => ({ pad: '方向', atk: '攻击', jump: '跳跃', dash: '闪避', s0: '技能一', s1: '技能二', s2: '技能三', s3: '大招' }[h]); $('kedN').textContent = `${w(K.sel)} ${Math.round(s * 100)}%`; $('kedT').textContent = hit.size ? '红圈的按键叠在一起了，容易按错' : `按住按键拖到想要的位置，点一下可以调大小（${VW > VH ? '横屏' : '竖屏'}）`; $('kedT').className = hit.size ? 'bad' : '';
    $('kedS').children[0].disabled = s <= KSIZE[0] + .01; $('kedS').children[2].disabled = s >= KSIZE[1] - .01;
  },
  // 没改过的按键先记下它现在的位置，再在上面改
  keyOf(k) { const m = this.ked.k[keyOri()] = this.ked.k[keyOri()] || {}; if (!m[k]) { const r = keyEl(k).getBoundingClientRect(); m[k] = [(r.left + r.width / 2) / VW, (r.top + r.height / 2) / VH, 1]; } return m[k]; },
  keyDrag(e) {
    const K = this.ked; if (!K) return; e.stopPropagation(); e.preventDefault(); const t = e.type, D = K.drag;
    if (t === 'pointerdown') { const b = e.target.closest('#pad,.ab'); if (!b || D) return; const k = PADS.find(q => keyEl(q) === b), r = b.getBoundingClientRect(); K.sel = k; K.drag = { id: e.pointerId, k, dx: r.left + r.width / 2 - e.clientX, dy: r.top + r.height / 2 - e.clientY, x: e.clientX, y: e.clientY, on: 0 }; try { b.setPointerCapture(e.pointerId); } catch (_) { } Snd.play('tap'); this.keyPanel(); return; }
    if (!D || D.id !== e.pointerId) return;
    if (t === 'pointermove') { if (!D.on && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 5) return; D.on = 1; $('ked').classList.add('dim'); const o = this.keyOf(D.k), c = keyClamp(D.k, e.clientX + D.dx, e.clientY + D.dy); o[0] = c[0] / VW; o[1] = c[1] / VH; applyKeys(); this.keyPanel(); return; }
    K.drag = null; $('ked').classList.remove('dim');
  },
  keyAct(v) {
    const K = this.ked; if (!K) return;
    if (v === '-' || v === '+') { const o = this.keyOf(K.sel); o[2] = clamp(Math.round((o[2] + (v === '+' ? .1 : -.1)) * 10) / 10, ...KSIZE); applyKeys(); const r = keyEl(K.sel).getBoundingClientRect(), c = keyClamp(K.sel, r.left + r.width / 2, r.top + r.height / 2); o[0] = c[0] / VW; o[1] = c[1] / VH; applyKeys(); this.keyPanel(); return; }
    if (v === 'reset') { delete K.k[keyOri()]; applyKeys(); this.keyPanel(); return; }
    if (v === 'save') { Save.d.keys = K.k; Save.save(); }
    this.ked = null; $('hud').classList.remove('edit'); $('ked').hidden = true; $('ked').classList.remove('dim'); for (const k of PADS) keyEl(k).classList.remove('ksel', 'khit'); this.lead = undefined;
    if (K.from === 'home') this.home(); else { applyKeys(); this.syncLead(); W.paused = 0; this.pause(); }
  },
  tip(t) { $('tip').textContent = t; $('tip').hidden = !t; },
  // 新手关教学：每段只教一件事，做到了才进入下一步；对应按钮会发光
  tutStep() {
    const T = W.tut, k = Input.kb, h = W.heroes[W.lead]; if (!T || !h || W.state !== 'play') { if (!T && this.hint) this.mark(null); return; }
    const say = (t, b) => { if (W.auto) t = '', b = null; this.tip(t); this.mark(b); }, go = s => { T.s = s; T.t = 0; T.hold = 0; T.a = null; }; T.t += .08;
    const live = W.foes.some(f => !f.spawn || f.spawn <= 0), S = W.seg;
    if (T.s < 6 && S === 3) go(6); else if (T.s < 3 && S === 1) go(3); else if (T.s < 4 && S === 2) go(4);
    if (T.s === 0) { say(k ? '按 D 键往右走' : '按住左下角的右箭头往右走', '#pad'); if (S >= 0) go(1); }
    else if (T.s === 1) { say(k ? '按住 J 或鼠标左键，打出一整套连招' : '按住“攻”，打出一整套连招', '#atk'); T.hold = T.t < 15; if (W.maxCombo >= 4) go(2); }
    else if (T.s === 2) { if (T.t < 2.5) say('很好，解决剩下的敌人', null); else say('', null); }
    else if (T.s === 3) {
      if (T.a === null) T.a = W.dashes || 0; T.hold = T.t < 25; const tl = W.foes.some(f => f.act && f.act.d.tele && f.act.t < f.act.d.tele);
      say(k ? '敌人头上出现红色感叹号时，按 L 或鼠标右键闪开' : '敌人头上出现红色感叹号时，点“闪”躲开', '#dash'); if (tl && !W.slowT) { W.slowT = .1; W.slow = .45; }
      if ((W.dashes || 0) > T.a) { go(3.5); }
    }
    else if (T.s === 3.5) { if (T.t < 3) say('闪避时不会受伤，闪得越准，技能好得越快', null); else say('', null); }
    else if (T.s === 4) { T.hold = T.t < 25; if (!T.a) { T.a = 1; for (const q of W.heroes) q.cds = [0, 0, 0, 0]; } say(k ? '按 U 放技能，挑飞或打退一群敌人' : '点发光的技能按钮，打退一群敌人', '.sk[data-i="0"]'); if (live && h.act && h.act.sk) go(h.act.d.ult ? 5.5 : 5); }
    else if (T.s === 5) { T.hold = T.t < 25; if (!T.a) { T.a = 1; for (const q of W.heroes) q.cds[3] = 0; } say(k ? '大招准备好了，按 P 清场' : '大招准备好了，点最亮的按钮清场', '.sk[data-i="3"]'); if (h.act && h.act.d.ult) go(5.5); }
    else if (T.s === 5.5) say('', null);
    else if (T.s === 6) { if (!T.a) { T.a = 1; for (const q of W.heroes) { q.cds = [0, 0, 0, 0]; if (!q.dead) q.hp = q.mhp; } } const B = W.boss; say(T.t < 1.2 ? '' : T.t < 7 ? '地面出现红圈就闪开，趁它收招时反击' : T.t < 13 ? '黄条打空后 Boss 会倒地，这时放大招最疼' : T.t < 19 ? (k ? '按 1 2 换另一名英雄上场' : '点左上角头像，换另一名英雄上场') : '', T.t >= 13 && T.t < 19 ? '.mem[data-m="1"]' : null); if (!B && T.t > 4) say('', null); }
  },
  mark(q) { if (this.hint === q) return; document.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); this.hint = q; if (q) { const e = document.querySelector(q); if (e) e.classList.add('hint'); } },
  // 存档导出和导入：整份进度变成一段文字，换设备时粘贴回来
  saveBox(msg = '', bad) {
    $('modal').hidden = false; this.pend = null;
    $('box').innerHTML = `<h2>存档</h2><p>进度只存在这台设备的浏览器里。复制下面的存档码保存好，换手机或电脑时粘贴进来就能接着玩。钻石、碎片、皮肤、抽奖和兑换记录不在存档码里，只留在这台设备。</p><textarea id="sv" spellcheck="false" autocomplete="off" aria-label="存档码">${Save.pack()}</textarea><p id="svm" class="${bad ? 'bad' : ''}">${esc(msg)}</p><div class="row"><button class="btn" data-v="close">关闭</button><button class="btn" data-v="clear">粘贴新码</button><button class="btn hot" data-v="copy">复制存档码</button></div>`;
  },
  saveAct(v) {
    const t = $('sv'), m = $('svm'), say = (s, bad) => { m.textContent = s; m.className = bad ? 'bad' : ''; }, hot = (a, s) => { const b = $('box').querySelector('.hot'); b.dataset.v = a; b.textContent = s; };
    if (v === 'close') { $('modal').hidden = true; UI.home(); }
    if (v === 'copy') { const ok = () => say('已复制，粘贴到备忘录或聊天里保存。'), old = () => { t.focus(); t.select(); try { t.setSelectionRange(0, 99999); } catch (_) { } let r = 0; try { r = document.execCommand('copy'); } catch (_) { } r ? ok() : say('没能自动复制，请长按上面的文字手动复制。', 1); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, old); else old(); }
    if (v === 'clear') { t.value = ''; t.placeholder = '把存档码粘贴到这里'; t.focus(); say(''); hot('read', '读取'); }
    if (v === 'read') { const d = Save.unpack(t.value); if (!d) return say('存档码不完整或不正确，当前进度没有改动。', 1); this.pend = d; const n = Object.keys(d.stars).length; say(`读到：队伍 ${d.lv} 级，已通 ${n} 关，金币 ${d.coins}。导入会覆盖当前进度。`); hot('apply', '确认导入'); }
    if (v === 'apply' && this.pend) { Wal.tx(w => Wal.mark(w)); this.pend.skin = Save.d.skin; Save.d = this.pend; Save.save(); this.ch = Math.min(CHAP.length - 1, nextStage() >> 2); this.saveBox('导入成功。'); }
  },
  buildTeam() { $('team').innerHTML = W.heroes.map((h, i) => `<button class="mem" data-m="${i}" style="--c:${h.look.col}" aria-label="${W.net ? i === W.lead ? '我' : '队友' : '切换到' + h.D.n}"><canvas width="100" height="100"></canvas><span><small>${W.net ? (i === W.lead ? '我　' : '队友　') + nick(h.h) : h.D.n}</small><div class="bar"><i></i></div></span></button>`).join(''); [...$('team').children].forEach((b, i) => face(b.querySelector('canvas'), W.heroes[i].h, W.heroes[i].skinK)); },
  syncLead() {
    this.lead = W.lead; const h = W.heroes[W.lead]; if (!h) return; $('btns').style.setProperty('--c', h.look.col); $('pad').style.setProperty('--c', h.look.col);
    document.querySelectorAll('.sk').forEach((b, i) => { b.innerHTML = `<img src="${iconURL(h.h, i)}" alt="" draggable="false"><em></em>`; b.title = h.D.sk[i].n + '：' + h.D.sk[i].d; b.setAttribute('aria-label', h.D.sk[i].n); b.v = null; });
  },
  hud(dt) {
    if ($('hud').hidden || this.ked) return; if (this.lead !== W.lead) this.syncLead(); const h = W.heroes[W.lead]; if (!h) return;
    document.querySelectorAll('.sk').forEach((b, i) => { const r = Math.max(0, h.cds[i]), v = Math.ceil(r * 15); if (b.v !== v) { b.v = v; b.style.setProperty('--p', Math.min(1, r / h.D.sk[i].cd / (1 - h.tal.cdr))); b.lastChild.textContent = r > 0 ? Math.ceil(r) : ''; b.classList.toggle('rdy', r <= 0); b.classList.toggle('cd', r > 0); } });
    if ((this.hudT -= dt) > 0) return; this.hudT = .08;
    [...$('team').children].forEach((b, i) => { const f = W.heroes[i]; b.className = 'mem' + (i === W.lead ? ' on' : '') + (f.dead ? ' dead' : ''); b.querySelector('i').style.width = Math.max(0, f.hp / f.mhp * 100) + '%'; });
    $('coin').textContent = '金币 ' + W.coins; $('boss').hidden = !W.boss; if (W.boss) { const B = W.boss; $('bossn').textContent = B.D.n; $('bosst').textContent = W.tr ? `${short(B.hp)} / ${short(B.mhp)}` : ''; $('bossh').style.width = Math.max(0, B.hp / B.mhp * 100) + '%'; $('bossp').style.width = (B.stunT > 0 ? 0 : 100 - B.poise / B.pmax * 100) + '%'; }
    if (W.tr) { const R = W.tr, sec = trainSec(R, 1), q = (n, v) => `<span>${n}<b>${v}</b></span>`; $('prog').innerHTML = `<div class="ts">${q('累计伤害', short(R.sum))}${q('每秒伤害', short(Math.round(R.sum / Math.max(1, trainSec(R)))))}${q('战斗计时', sec.toFixed(1) + '秒')}</div><small>命中 ${R.hits} 次　单次最高 ${short(R.max)}</small>`; } else $('prog').textContent = W.boss ? '' : W.mode === 'endless' ? `第 ${W.wave} 波` : `${W.stage / 4 + 1 | 0}-${W.stage % 4 + 1}　第 ${Math.max(1, W.seg + 1)} / ${W.total} 段${W.net ? `　${Math.round(Net.lag)} 毫秒` : ''}`;
    $('combo').hidden = W.combo < 3; if (this.cb !== W.combo) { const e = $('combo').firstChild; e.textContent = W.combo; if (W.combo > (this.cb || 0) && W.combo > 2 && e.animate && RM === 1) e.animate([{ transform: `scale(${W.combo % 10 ? 1.35 : 1.8})` }, { transform: 'scale(1)' }], { duration: W.combo % 10 ? 150 : 300, easing: 'ease-out' }); this.cb = W.combo; } $('go').hidden = !(W.go && W.seg >= 0); $('auto').classList.toggle('on', W.auto);
    this.tutStep();
  },
  result(win) {
    if (W.ended || W.tr) return; W.ended = 1; const D = Save.d, i = W.stage, end = W.mode === 'endless', list = []; let st = 0, done = false;
    let coins = Math.round(W.coins * (1 + Gear.af('gold'))), xp = end ? W.wave * 26 : win ? xpWin(i) : i < 12 ? 20 + i * 8 : Math.round(xpWin(i) * .25);
    if (win && i === 0) D.tut = 2;
    if (win) { st = 1 + (W.downs === 0 ? 1 : 0) + (W.time < 120 + (i % 4 === 3 ? 30 : 0) ? 1 : 0); done = D.stars[i] > 0; if (!done) coins += 100 + i * 40; const before = HORDER.filter(unlocked); D.stars[i] = Math.max(D.stars[i] || 0, st); for (const h of HORDER) if (unlocked(h) && !before.includes(h)) { list.push(`<li style="color:${HERO[h].look.col}">新英雄加入：${HERO[h].n}（${HERO[h].role}）</li>`); if (D.team.length < 3) D.team.push(h); } }
    if (end) D.endless = Math.max(D.endless, W.wave - 1);
    D.coins += coins; D.xp += xp; let up = 0; while (D.xp >= xpNeed(D.lv) && D.lv < LVMAX) { D.xp -= xpNeed(D.lv); D.lv++; up++; }
    if (up) { list.push(`<li>队伍升到 ${D.lv} 级，攻击和生命提升</li>`); const p = talPts(D.lv) - talPts(D.lv - up); if (p) list.push(`<li style="color:#ffd34a">每个英雄获得 ${p} 个天赋点，去英雄页加点</li>`); Snd.play('up'); }
    for (const g of W.loot) list.push(Gear.take(g));
    Save.save(); const G = win && !end ? Wal.win(i, done) : null; $('modal').hidden = false; $('hud').hidden = true; Snd.fight = false;
    this.t0 = performance.now();
    // 每次通关都弹一张奖励通知，奖品一个个落下来
    const gain = G ? [['<i class="dia"></i>', '钻石', G.v], ['<i class="cn"></i>', '金币', coins], ['<i class="xp">经</i>', '经验', xp], ...(W.loot.length ? [['<i class="xp eq">装</i>', '装备', W.loot.length]] : [])] : [];
    if (G) gain.forEach((_, k) => setTimeout(() => Snd.play('coin'), 180 + k * 140));
    $('box').innerHTML = `${G ? `<div class="gain" role="status"><b>获得奖励</b><em class="${G.again ? '' : 'y'}"><b>${G.again ? '重复奖励' : '全新奖励'}</b>${G.again ? '重复通关奖励（50%）' : '首次通关奖励'}</em><div>${gain.map(([ic, n, v], k) => `<span style="animation-delay:${.15 + k * .14}s">${ic}<strong>${n === '装备' ? '×' : '+'}${short(v)}</strong><small>${n}</small></span>`).join('')}</div></div>` : ''}<h2 style="color:${win ? '#ffd34a' : '#ff6b5e'}">${win ? '胜利' : end ? '第 ' + W.wave + ' 波' : '败北'}</h2>${win ? stars(st) : ''}<p>击败 ${W.kills}　最高 ${W.maxCombo} 连击　用时 ${Math.round(W.time)} 秒</p>${G ? '' : `<p>金币 +${coins}　经验 +${xp}</p>`}${win && st < 3 ? '<p>三星条件：无人倒下，并在限时内通关</p>' : ''}${!win && !end ? '<p>去升级技能或强化装备，会轻松很多。</p>' : ''}<ul>${list.join('')}</ul><div class="row">${W.net ? '<button class="btn" data-n="leave">离开房间</button><button class="btn hot" data-n="room">回房间</button>' : `<button class="btn" data-a="home">回主页</button><button class="btn" data-a="hero">升级</button>${win && i < STAGE.length - 1 ? '<button class="btn hot" data-a="next">下一关</button>' : '<button class="btn hot" data-a="again">再来</button>'}`}</div>`;
  },
  pause() { if (W.state !== 'play' || $('hud').hidden || this.ked) return; if (W.net) { if (!document.hidden) Net.menu(); return; } if (W.tr) return this.trainMenu(); W.paused = 1; $('modal').hidden = false; $('box').innerHTML = `<h2>暂停</h2><p>${Input.kb ? 'A D 移动　J / 左键 攻击　K / 空格 跳<br>L / 右键 闪避　U I O 技能　P 大招<br>1 2 3 换人　T 自动　Esc 继续' : '箭头移动，按住“攻”连招，点头像换人。空中可以再跳一次。'}</p><div class="row"><button class="btn" data-a="home">退出</button>${W.tut ? '<button class="btn" data-a="skip">跳过教学</button>' : ''}${Input.kb ? '' : '<button class="btn" data-a="keys">按键</button>'}<button class="btn" data-a="snd">${Snd.on ? '音效开' : '音效关'}</button><button class="btn hot" data-a="resume">继续</button></div>`; },
  hv: 'sk', tn: 0,
  heroes(h = this.hero, to) {
    TRY = null; if (to) this.hv = to === '#hGear' ? 'gear' : to === '.tree' ? 'tal' : 'sk'; if (this.hv !== 'sk') to = ''; Gear.arm = Gear.msg = '';
    this.hero = h; this.show('heroes'); const H = HERO[h], ok = unlocked(h), D = Save.d, land = VW > VH;
    newWorld('show', HORDER.indexOf(h) % 3); W.cam.z = land ? 1.15 : 1.25; W.cam.x = land ? 265 : 262; W.x1 = 620; W.heroes = [makeHero(h, 200)]; W.heroes[0].cds = [0, 0, 0, 0]; const e = spawn('g', 325); e.spawn = 0; e.home = 325; e.mhp = e.hp = 1e9;
    this.heroInfo(); const p = $('heroes').querySelector('.panel'), q = to && $('hInfo').querySelector(to); p.scrollTop = 0; if (q) p.scrollTop = q.getBoundingClientRect().top - p.getBoundingClientRect().top - ($('hTabs').offsetHeight || 0) - 8; else if (this.hv !== 'sk') this.segTop();
  },
  heroInfo() {
    const h = this.hero, H = HERO[h], ok = unlocked(h), D = Save.d, S = heroStat(h), inT = D.team.includes(h), sc = $('heroes').querySelector('.panel'), top = sc.scrollTop;
    $('hTabs').innerHTML = HORDER.map(k => `<button data-h="${k}" class="${k === h ? 'on' : ''}${unlocked(k) ? '' : ' off'}" style="--c:${HERO[k].look.col}"><canvas width="100" height="100"></canvas>${nick(k)}</button>`).join(''); $('hTabs').querySelectorAll('canvas').forEach((c, i) => face(c, HORDER[i]));
    const U = H.unlock - 1;
    $('hInfo').style.setProperty('--c', H.look.col);
    $('hInfo').innerHTML = `<h2>${H.n}</h2><span>${H.role}</span>${this.hv === 'sk' ? `<p>${H.desc}</p>` : ''}<div class="stat"><span>攻击 <b>${Math.round(S.atk)}</b></span><span>生命 <b>${S.hp}</b></span><span>暴击 <b>${Math.round(S.crit * 100)}%</b></span><span>金币 <b>${short(D.coins)}</b></span></div>
${this.hv !== 'sk' ? '' : `<div class="row" style="margin:6px 0 10px">${ok ? `<button class="btn ${inT ? '' : 'hot'}" data-t="1" ${inT && D.team.length === 1 ? 'disabled' : ''}>${inT ? '已上阵，点此下阵' : D.team.length >= 3 ? '上阵（替换末位）' : '上阵'}</button>${inT && D.team[0] !== h ? '<button class="btn" data-t="2">设为队长</button>' : ''}` : `<button class="btn" disabled>通关 ${(U / 4 | 0) + 1}-${U % 4 + 1} 后加入</button>`}</div>`}<div class="seg" role="tablist">${[['sk', '技能'], ['tal', '天赋'], ['gear', '装备']].map(([k, n]) => `<button role="tab" data-hv="${k}" aria-selected="${this.hv === k}" class="${this.hv === k ? 'on' : ''}">${n}${k === 'tal' && ok && Tal.free(h) ? `<i>${Tal.free(h)}</i>` : ''}</button>`).join('')}</div>${this.hv === 'tal' ? this.talHtml(h, ok) : this.hv === 'gear' ? Gear.html() : this.skHtml(h, ok)}`;
    $('hInfo').querySelectorAll('.skins button').forEach(b => full(b.firstChild, h, b.dataset.skin)); sc.scrollTop = top;
  },
  skHtml(h, ok) {
    const skNum = (h, i, l) => { const w = HERO[h].sk[i].heal ? '回复' : '伤害', v = n => HERO[h].sk[i].heal ? healOf(heroStat(h).hp, n) : skDmg(h, i, n), u = l > 1 ? `<small>1 级时 ${v(1)}，已提升 ${Math.round(skMul(l) * 100 - 100)}%</small>` : ''; return (l < SKMAX ? `<span>${w} ${v(l)}</span> <span>→ <b>${v(l + 1)}</b><em>+${skUp(l + 1)}%</em></span>` : `${w} <b>${v(l)}</b><em>已满级</em>`) + u; };
    const H = HERO[h], D = Save.d; return `${SKIN[h] ? `<h3 id="hSkin">皮肤</h3><div class="skins">${['', ...Object.keys(SKIN[h])].map(k => `<button data-skin="${k}" class="${k === skinOf(h) ? 'on' : ''}" aria-pressed="${k === skinOf(h)}"><canvas width="200" height="260"></canvas><b>${k ? SKIN[h][k].n : '原本造型'}</b><small>${k === skinOf(h) ? '使用中' : Wal.has(h, k) ? '点击换上' : '去抽奖获得'}</small></button>`).join('')}</div><h3>技能</h3>` : ''}
${H.sk.map((s, i) => { const l = Save.sk(h, i), c = skCost(l); return `<div class="skr"><button class="ic" data-p="${i}" aria-label="演示${s.n}"><img src="${iconURL(h, i)}" alt="" draggable="false"></button><div><b>${s.n}<small>${l} 级　冷却 ${s.cd} 秒</small></b><p>${s.d}</p><p class="dm">${skNum(h, i, l)}</p></div><button class="up" data-u="${i}" ${!ok || l >= SKMAX || D.coins < c ? 'disabled' : ''}>${l >= SKMAX ? '满级' : '升级<br>' + c}</button></div>`; }).join('')}
<p class="dmn">伤害按打中一个敌人的全部段数计算，不含暴击。${H.sk.some(s => s.heal) ? '回复是整招回满的总量。' : ''}</p>`;
  },
  // 切到天赋或装备时，把分页条滚到顶上，内容一屏看得全
  segTop() { const p = $('heroes').querySelector('.panel'), q = $('hInfo').querySelector('.seg'); p.scrollTop += q.getBoundingClientRect().top - p.getBoundingClientRect().top - 4; },
  talHtml(h, ok) {
    const a = Tal.get(h), fr = Tal.free(h), i = this.tn || 0, t = talDef(h, i), r = a[i], nd = Tal.need(a, i), lv = Save.d.lv, nx = 3 - lv % 3;
    return `<div class="tlh"><p>可用天赋点 <b>${ok ? fr : 0}</b><small>每升 3 级得 1 点${lv + nx <= LVMAX ? `，还差 ${nx} 级` : ''}</small></p><button class="btn" data-tl="reset" ${Tal.used(a) ? '' : 'disabled'}>免费重置</button></div>
<div class="tree">${TALB.map((B, b) => `<div class="br ${B.k}"><h4>${B.n}<small>${Tal.branch(a, b)} 点</small></h4>${[0, 1, 2, 3].map(j => { const n = b * 4 + j, q = talDef(h, n), lk = Tal.need(a, n); return `<button data-tn="${n}" class="${n === i ? 'sel ' : ''}${a[n] ? 'has ' : ''}${a[n] >= q.max ? 'max ' : ''}${lk ? 'lk' : ''}${j === 3 ? ' cap' : ''}" aria-pressed="${n === i}"><b>${q.n}</b><small>${lk ? `差 ${lk} 点` : `${a[n]}/${q.max}`}</small></button>`; }).join('')}</div>`).join('')}</div>
<div class="tld"><div><b>${t.n}</b><p>${r ? `现在：${t.d(r)}` : ''}${r && r < t.max ? '<br>' : ''}${r < t.max ? `${r ? '下一级' : '点了以后'}：${t.d(r + 1)}` : ''}</p>${nd ? `<p class="lkt">这条路线再投 ${nd} 点解锁</p>` : ''}</div><button class="up" data-tl="add" ${ok && Tal.can(h, i) ? '' : 'disabled'}>${r >= t.max ? '已满' : '加点'}</button></div>`;
  },
  // 天赋或装备变了，让预览里的英雄马上用上新属性
  fresh() { const f = W.heroes[0]; if (!f || W.mode !== 'show') return; const s = heroStat(f.h); Object.assign(f, { tal: Tal.val(f.h), atk: s.atk, crit: s.crit, cdm: s.cdm, mhp: s.hp, hp: s.hp });
  }
};
const short = n => n >= 1e5 ? Math.floor(n / 1e3) / 10 + '万' : '' + n;
const WPN = { gsword: '重剑', bow: '长弓', fist: '拳套', dagger: '双刃', jian: '长剑' }, skinKeys = h => ['', ...Object.keys(SKIN[h] || {})], skinName = h => { const k = skinOf(h); return k ? SKIN[h][k].n : '默认外观'; };
// 敌人头像：同一套骨骼模型，裁到肩膀
function bust(c, k) {
  const g = c.getContext('2d'), D = FOE[k], w = c.width; g.fillStyle = D.boss ? '#b5452c' : D.elite ? '#c98a2f' : '#cdb083'; g.fillRect(0, 0, w, w); g.fillStyle = paper(g); g.fillRect(0, 0, w, w); g.save(); g.scale(w / 100, w / 100);
  if (D.fly) { g.translate(46, 112); g.scale(1.75, 1.75); drawCrow(g, { at: .05, look: D.look, flash: 0 }); } else { const p = sample(C.idle_mob, 0, {}); p.to = .15; p.w = 2.9; const L = { ...D.look, wp: ['hammer', 'halberd', 'fblade'].includes(D.look.wp) ? 'claw' : D.look.wp }, j = solve(p, WEAPON[L.wp].len, {}, boneOf(L)), q = D.boss ? 1.75 : 2.3; g.translate(50 - j.head.x * q, (D.boss ? 50 : 46) - j.head.y * q); g.scale(q, q); drawBody(g, j, p, L); }
  g.restore();
}
// 皮肤预览：全身站姿
function full(c, h, k) { const g = c.getContext('2d'), L = lookOf(h, k), f = makeHero(h, 0); f.look = L; f.cl = null; f.dir = 1; for (let i = 0; i < 90; i++) { f.at += 1 / 60; anim(f, 1 / 60); } g.translate(112, 244); g.scale(2.25, 2.25); drawCloth(g, f); g.save(); g.scale(f.s, f.s); drawBody(g, f.j, f.cur, L); g.restore(); }
function face(c, h, k) { const g = c.getContext('2d'), H = HERO[h], p = sample(C[{ yue: 'idle_gsword', yu: 'idle_bow', quan: 'idle_fist', ye: 'idle_dagger', chen: 'idle_jian' }[h]], 0, {}); p.w = .2; p.aF = .2; p.eF = .3; const L = lookOf(h, k), j = solve(p, 20, {}, boneOf(L)); g.translate(50 - j.head.x * 2.7, 52 - j.head.y * 2.7); g.scale(2.7, 2.7); drawBody(g, j, p, L); }

// ---------- 事件 ----------
// 手机按键的位置和大小。按键编辑时用还没保存的那一份
const keyEl = k => k[0] === 's' ? document.querySelector(`.sk[data-i="${k[1]}"]`) : $(k), keyOri = () => VW > VH ? 'l' : 'p';
const keyClamp = (k, x, y) => { // 上边留给头像、暂停键和设置面板，免得按键盖住它们或者再也拖不出来
  const e = keyEl(k), w = e.offsetWidth / 2 + 4, h = e.offsetHeight / 2 + 4; x = clamp(x, w + SAFE.l, Math.max(w + SAFE.l, VW - w - SAFE.r)); let t = 56; const u = Math.max(1, parseFloat(document.documentElement.style.getPropertyValue('--u')) || 1); if (x - w < 120 * u) t = 138 * u;
  if (UI.ked) { const r = $('ked').getBoundingClientRect(); if (x + w > r.left && x - w < r.right) t = Math.max(t, r.bottom); } return [x, clamp(y, Math.min(h + t, VH - h), Math.max(h, VH - h - SAFE.b * .5))];
};
function applyKeys() {
  const S = (UI.ked ? UI.ked.k : Save.d && Save.d.keys || {})[keyOri()] || {}, u = parseFloat(document.documentElement.style.getPropertyValue('--u')) || 1, vis = !$('hud').hidden;
  for (const k of PADS) { const e = keyEl(k), o = S[k], st = e.style; e.classList.toggle('cus', !!o); if (!o) { for (const q of ['--u', '--cx', '--cy']) st.removeProperty(q); continue; } st.setProperty('--u', u * o[2]); const c = vis && e.offsetWidth ? keyClamp(k, o[0] * VW, o[1] * VH) : [o[0] * VW, o[1] * VH]; st.setProperty('--cx', c[0] + 'px'); st.setProperty('--cy', c[1] + 'px'); }
  if (UI.ked && vis) UI.keyPanel();
}
function bindInput() {
  $('box').addEventListener('input', e => { if (e.target.closest('.at')) { $('atMsg').textContent = ''; UI.attrChk(); } });
  $('modf').addEventListener('pointerup', () => { if (W.tr) UI.attrBox(); });
  $('mapBg').addEventListener('click', () => UI.mapShow(false));
  $('lob').querySelectorAll('button').forEach(b => { const on = v => () => { UI.hov = v && !b.disabled ? b.dataset.l : null; }; for (const t of ['pointerenter', 'focus', 'pointerdown']) b.addEventListener(t, on(1)); for (const t of ['pointerleave', 'blur', 'pointercancel']) b.addEventListener(t, on(0)); });
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) $('hud').addEventListener(t, e => UI.keyDrag(e), true);
  const pad = $('pad'); let pid = null; const mv = e => { const r = pad.getBoundingClientRect(), d = e.clientX - (r.left + r.width / 2); Input.mx = Math.abs(d) < r.width * .07 ? 0 : Math.sign(d); pad.children[0].className = 'l' + (Input.mx < 0 ? ' on' : ''); pad.children[1].className = 'r' + (Input.mx > 0 ? ' on' : ''); };
  const grab = e => { e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch (_) { } mv(e); }; pad.addEventListener('pointerdown', grab);
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); });
  const end = e => { if (e.pointerId === pid) { pid = null; Input.mx = 0; pad.children[0].className = 'l'; pad.children[1].className = 'r'; } }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, end);
  const near = [], hold = (el, k) => { const go = e => { e.preventDefault(); Snd.init(); el.classList.add('press'); try { el.setPointerCapture(e.pointerId); } catch (_) { } Input.press(k); }; near.push([el, go]); el.addEventListener('pointerdown', go); const up = () => { el.classList.remove('press'); if (k === 'atk') Input.atk = 0; }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up); };
  hold($('atk'), 'atk'); hold($('jump'), 'jump'); hold($('dash'), 'dash'); document.querySelectorAll('.sk').forEach((b, i) => hold(b, 's' + i));
  // 手指没按准也算：落在按键旁边 12 像素内就当按了最近的那个；左下角一整片都能控制左右移动
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || $('hud').hidden || W.paused || UI.ked || !$('modal').hidden) return; let b = null, m = 12;
    for (const [el, go] of near) { const q = el.getBoundingClientRect(); if (!q.width) continue; const d = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) - q.width / 2; if (d < m) { m = d; b = go; } }
    if (b) return b(e); const q = pad.getBoundingClientRect(); if (pid === null && q.width && e.clientX > q.left - 70 && e.clientX < q.right + 46 && e.clientY > q.top - 60 && e.clientY < q.bottom + 60) grab(e);
  });
  $('team').addEventListener('pointerdown', e => { const b = e.target.closest('.mem'); if (!b) return; if (W.tr) UI.trainPick(HORDER[(HORDER.indexOf(TR.hero) + 1) % HORDER.length]); else switchTo(+b.dataset.m); });
  const toggleAuto = () => { W.auto = !W.auto; Save.d.auto = W.auto; Save.save(); UI.hudT = 0; };
  const KM = { KeyJ: 'atk', KeyK: 'jump', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyL: 'dash', ShiftLeft: 'dash', KeyU: 's0', KeyI: 's1', KeyO: 's2', KeyP: 's3' }, K = Input.keys;
  const ax = () => { Input.mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); };
  addEventListener('keydown', e => {
    if (UI.ked) { if (e.code === 'Escape') UI.keyAct('cancel'); return; } if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; Input.mode(true); if (e.target.tagName === 'TEXTAREA' || e.target.id === 'cd') return; if (e.target.id === 'nCode') { if (e.code === 'Enter') Net.act('join'); return; }
    if (!$('modal').hidden) { const q = s => $('box').querySelector(s); if (q('#gBox')) { if (e.code === 'Escape' || e.code === 'Enter') { e.preventDefault(); Gacha.act('close'); } return; } if (q('#attrBox')) { if (e.code === 'Escape') UI.attrAct('back'); else if (e.code === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); UI.attrAct('apply'); } return; } if (e.code === 'Escape' && q('[data-a="resume"]')) q('[data-a="resume"]').click(); else if (e.code === 'Enter' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); q('.hot').click(); } return; }
    if (!$('home').hidden && !$('map').hidden) { if (e.code === 'Escape') UI.mapShow(false); return; }
    if (!$('gacha').hidden) { if (e.code === 'Escape') Gacha.back(); return; }
    if (!$('room').hidden) { if (e.code === 'Escape') Net.exit(); return; }
    if (!$('pre').hidden) { if (e.code === 'Escape') UI.home(); else if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') UI.train(); return; }
    if (!$('heroes').hidden && e.code === 'Escape') { $('hBack').click(); return; }
    if ($('hud').hidden) return; if (W.tr) { const q = { KeyR: 'all', KeyF: 'heal', KeyC: 'zero' }[e.code]; if (q) UI.trainDo(q); } if (e.code === 'KeyT') W.tr ? UI.trainSlow() : toggleAuto(); Snd.init(); K[e.code] = 1; ax(); if (KM[e.code]) { e.preventDefault(); Input.press(KM[e.code]); } if (W.tr && /^Digit[12345]$/.test(e.code)) UI.trainPick(HORDER[+e.code[5] - 1]); else if (/^Digit[123]$/.test(e.code)) switchTo(+e.code[5] - 1); if (e.code === 'Escape') UI.pause(); });
  addEventListener('keyup', e => { K[e.code] = 0; ax(); if (e.code === 'KeyJ') Input.atk = 0; });
  addEventListener('blur', () => { for (const k in K) K[k] = 0; Input.mx = Input.atk = 0; });
  addEventListener('pointerdown', () => Snd.init(), true); addEventListener('touchend', () => Snd.init(), true);
  document.addEventListener('visibilitychange', () => { if (Net.on && Net.pt) { Net.send({ k: 'hb', t: Math.round(performance.now()), a: document.hidden ? 1 : 0 }); if (!document.hidden) { Net.seen = performance.now(); Link.last = 0; Link.beat(); } } if (document.hidden) { UI.pause(); if (Snd.ac) Snd.ac.suspend(); Bgm.hush(); } });
  for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, e => { if (!/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) e.preventDefault(); });
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); $('hud').addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  // iOS 上阻止默认触摸后不会再产生 click，所以 HUD 按钮用 pointerup
  $('pause').addEventListener('pointerup', () => UI.pause()); $('auto').addEventListener('pointerup', toggleAuto); $('slow').addEventListener('pointerup', () => UI.trainSlow()); for (const k of ['heal', 'zero']) $(k).addEventListener('pointerup', () => UI.trainDo(k));
  // 鼠标：左键攻击，右键闪避
  cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || $('hud').hidden) return; if (e.button === 0) Input.press('atk'); if (e.button === 2) Input.press('dash'); });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0 && !K.KeyJ) Input.atk = 0; });
  addEventListener('pointerdown', e => Input.mode(e.pointerType === 'mouse'), true);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) Input.mode(true); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || b.closest('#hud')) return; /* 战斗按键自己处理按下，不走这里：它们的 data-k 是键位，以前会被当成皮肤名 */ const d = b.dataset, D = Save.d; Snd.play('tap');
    if (d.n) return Net.act(d.n); if (d.nh) return Net.pick(d.nh); if (b.id === 'bNet') { Net.msg = ''; return Net.show(); } if (b.id === 'nBack') return Net.exit();
    if (d.c) { UI.ch = +d.c; UI.home(true); } else if (d.pg) { UI.cp += +d.pg; UI.chapTabs(); const q = $('chaps').querySelector(`[data-pg="${d.pg}"]`); if (!q.disabled) q.focus(); } else if (b.id === 'bMap') UI.mapShow(true); else if (b.id === 'mapX') UI.mapShow(false); else if (b.id === 'bSkin' || b.id === 'gOpen') Gacha.hub(); else if (b.id === 'gBack') Gacha.back(); else if (d.x) Gacha.act(d.x); else if (b.id === 'bSkill') UI.heroes(D.team[0], '.skr'); else if (b.id === 'bGear') UI.heroes(D.team[0], '#hGear'); else if (b.id === 'bgmB') UI.bgmBox(); else if (d.s) UI.pickStage(+d.s); else if (b.id === 'bGo') UI.begin(UI.sel); else if (d.hero) UI.heroes(d.hero);
    else if (b.id === 'bHero') { UI.hv = 'sk'; UI.heroes(D.team[0]); } else if (d.hv) { UI.hv = d.hv; Gear.arm = Gear.msg = ''; UI.heroInfo(); UI.segTop(); } else if (d.tn) { UI.tn = +d.tn; UI.heroInfo(); } else if (d.tl) { const h = UI.hero; if (d.tl === 'reset') Tal.reset(h); else if (unlocked(h) && Tal.add(h, UI.tn)) Snd.play('up'); UI.fresh(); UI.heroInfo(); } else if (d.j) Gear.act(d.j); else if (b.id === 'bEnd') UI.begin(-1); else if (b.id === 'bTrain') UI.preTrain(); else if (b.id === 'pGo') UI.train(); else if (b.id === 'pBack') UI.home(); else if (d.y) UI.preOn(d.y); else if (d.z !== undefined) { if (W.tr) { UI.trainSkin(d.z); UI.trainMenu(); } else { Snd.play('dash'); UI.preSkin(d.z); } } else if (d.b) UI.attrAct(d.b); else if (d.o) UI.trainSet(d.o, d.w); else if (d.r) { $('modal').hidden = true; W.paused = 0; UI.trainDo(d.r); } else if (b.id === 'bSnd') { Snd.toggle(); UI.sndIcon(); }
    else if (b.id === 'bgmO') UI.bgmBox(); else if (b.id === 'bgmX') UI.bgmAct('next'); else if (d.m) UI.bgmAct(d.m);
    else if (b.id === 'bCode') Code.open(); else if (d.code) Code.act(d.code); else if (b.id === 'bSave') UI.saveBox(); else if (b.id === 'bKeys') UI.keyEdit('home'); else if (d.e) UI.keyAct(d.e); else if (d.v) UI.saveAct(d.v);
    else if (b.id === 'hBack') UI.home(); else if (b.id === 'hBone') { showBones = !showBones; b.textContent = showBones ? '看剪影' : '看骨骼'; }
    else if (d.h) UI.heroes(d.h); else if (d.skin !== undefined && skinKeys(UI.hero).includes(d.skin)) { const h = UI.hero; if (!Wal.has(h, d.skin)) { Gacha.sel = h + '.' + d.skin; return Gacha.open(); } (D.skin = D.skin || {})[h] = d.skin; Save.save(); $('pick').innerHTML = ''; const f = W.heroes[0]; if (f && f.h === h) { f.cl = null; smoke(f.x, 26); } Snd.play('dash'); UI.heroInfo(); } else if (d.p) { const f = W.heroes[0]; if (!f.act) { f.x = 200; f.dir = 1; } trySkill(f, +d.p); }
    else if (d.u) { const h = UI.hero, i = +d.u, l = Save.sk(h, i), c = skCost(l); if (D.coins >= c && l < SKMAX) { D.coins -= c; (D.sk[h] = D.sk[h] || [1, 1, 1, 1])[i]++; Save.save(); Snd.play('up'); UI.heroInfo(); trySkill(W.heroes[0], i); } }
    else if (d.g) { const g = D.gear[d.g], c = gCost(g.e); if (D.coins >= c && g.e < EMAX) { D.coins -= c; g.e++; Save.save(); Snd.play('up'); Gear.arm = Gear.msg = ''; UI.fresh(); UI.heroInfo(); } }
    else if (d.t) { const h = UI.hero, k = D.team.indexOf(h); if (d.t === '2') { D.team.splice(k, 1); D.team.unshift(h); } else if (k >= 0) { if (D.team.length > 1) D.team.splice(k, 1); } else { if (D.team.length >= 3) D.team.pop(); D.team.push(h); } Save.save(); UI.heroInfo(); }
    else if (d.a) { if (performance.now() - UI.t0 < 500) return; /* 结算刚弹出时，连按攻击的手指可能正好落在按钮上 */ $('modal').hidden = true; const i = W.stage; if (d.a === 'home') { if (i >= 0 && !W.tr) UI.ch = Math.min(CHAP.length - 1, W.state === 'win' && i % 4 === 3 ? (i >> 2) + 1 : i >> 2); UI.home(); } if (d.a === 'hero') UI.heroes(D.team[0]); if (d.a === 'next') UI.begin(i + 1); if (d.a === 'again') UI.begin(i); if (d.a === 'keys') UI.keyEdit('play'); if (d.a === 'resume') W.paused = 0; if (d.a === 'skip') { W.tut = null; Save.d.tut = 2; Save.save(); UI.tip(''); W.paused = 0; } if (d.a === 'snd') { Snd.toggle(); W.paused = 0; UI.pause(); } }
  });
}

// ---------- 主循环：固定步长 60Hz ----------
let lastT = 0, acc = 0, sized = false, slowN = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (sized) { sized = false; resize(); }
  // 连续偏慢就降一档清晰度，优先保证流畅
  if (!$('hud').hidden && !W.paused && dt < .09) { slowN = dt > .024 ? slowN + 1 : Math.max(0, slowN - 2); if (slowN > 80 && quality > .6) { quality *= .8; slowN = 0; resize(); } }
  if (!W.paused) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; stepWorld(1 / 60); } if (n > 4) acc = 0; }
  Net.tick(dt); if (W.mode === 'home' && !UI.ked) UI.place(); render(); UI.hud(dt); { const lobby = W.mode === 'home' || W.mode === 'show'; Bgm.step(lobby && Snd.on && !document.hidden, dt); if (!W.paused && (!lobby || Bgm.synth())) Snd.music(); }
}
cv = $('cv'); cx = cv.getContext('2d', { alpha: false }); Save.load(); Wal.load(); Input.mode(matchMedia('(hover:hover) and (pointer:fine)').matches); resize(); new ResizeObserver(() => { sized = true; }).observe(cv); UI.ch = Math.min(CHAP.length - 1, nextStage() >> 2); bindInput(); UI.home(); Bgm.load(); try { document.fonts.load('40px "Ma Shan Zheng"', HORDER.flatMap(h => HERO[h].sk.map(s => s.n)).join('')).catch(() => 0); } catch (e) { } /* 大招的字画在画布上，先把字体取来 */ requestAnimationFrame(frame);
if (Net.ready()) { const q = new URLSearchParams(location.search).get('room'); if (/^\d{5}$/.test(q || '')) { try { history.replaceState(null, '', location.pathname); } catch (e) { } Net.join(q); } } // 点邀请链接进来，直接进房间
