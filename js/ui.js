// 输入、界面、主循环
const Input = {
  mx: 0, atk: 0, buf: null, bt: 0, keys: {}, kb: false,
  // 自动识别设备：碰屏幕用触屏布局，动鼠标或按键盘用电脑布局
  mode(kb) { if (this.kb === kb && document.body.dataset.in) return; this.kb = kb; document.body.dataset.in = kb ? 'kb' : 'touch'; this.mx = this.atk = 0; },
  press(k) { this.buf = k; this.bt = .28; if (k === 'atk') this.atk = 1; },
  apply(f) {
    if (this.bt > 0) this.bt -= 1 / 60; else this.buf = null;
    const b = this.buf; let done = 0;
    if (b === 'jump') { const j = f.jumps; tryJump(f); done = f.jumps !== j; }
    else if (b === 'dash') { tryDash(f); done = f.dashT > 0; }
    else if (b && b[0] === 's') { done = trySkill(f, +b[1]); if (done && Save.d.tut === false) UI.tut('skill'); }
    else if (b === 'atk') { const a = f.act; tryAttack(f); done = f.act !== a; }
    if (done) this.buf = null; if (this.atk && !this.buf) tryAttack(f);
  }
};
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const SLOT = { wp: ['武器', '攻击'], ar: ['护甲', '生命'], ch: ['护符', '暴击'] };
const stars = n => '<span class="stars">' + [1, 2, 3].map(i => i <= n ? '★' : '<s>★</s>').join('') + '</span>';
const unlocked = h => HERO[h].unlock === 0 || Save.d.stars[HERO[h].unlock - 1 + 0] > 0;
const nextStage = () => { let i = 0; while (i < 12 && Save.d.stars[i]) i++; return i; };
const xpNeed = l => Math.round(90 * Math.pow(1.28, l - 1));
const skCost = l => Math.round(80 * Math.pow(1.42, l - 1)), gCost = e => Math.round(70 * Math.pow(1.5, e));

const UI = {
  ch: 0, hero: 'yue', hudT: 0, tutStep: 0,
  show(id) { for (const s of ['home', 'heroes', 'modal', 'hud']) $(s).hidden = s !== id; },
  home() {
    this.show('home'); Snd.fight = false; const n = nextStage(); this.ch = this.ch ?? 0;
    newWorld('home', this.ch); Snd.mood = this.ch; const t = HORDER.filter(unlocked); W.cam.z = VW > VH ? 1.05 : 1.45; W.cam.x = VW > VH ? 330 : 200;
    W.x0 = -200; W.heroes = t.map((h, i) => { const f = makeHero(h, 200 + (i - (t.length - 1) / 2) * 62); f.dir = i < t.length / 2 ? 1 : -1; return f; }); W.lead = -1; W.heroes[-1] = undefined;
    $('power').textContent = `队伍 ${Save.d.lv} 级　金币 ${Save.d.coins}`;
    $('chaps').innerHTML = CHAP.map((c, i) => `<button data-c="${i}" class="${i === this.ch ? 'on' : ''}" ${i * 4 > n ? 'disabled' : ''}>${c.n}</button>`).join('');
    $('stages').innerHTML = STAGE.slice(this.ch * 4, this.ch * 4 + 4).map((s, k) => { const i = this.ch * 4 + k; return `<button data-s="${i}" class="${i === n ? 'next' : ''} ${k === 3 ? 'bs' : ''}" ${i > n ? 'disabled' : ''}><b>${this.ch + 1}-${k + 1}</b><span>${s.n}</span>${stars(Save.d.stars[i] || 0)}</button>`; }).join('');
    const e = $('bEnd'); e.disabled = n < 4; e.innerHTML = n < 4 ? '无尽试炼<br>过 1-4 解锁' : `无尽试炼<br>最高 ${Save.d.endless} 波`;
    $('bSnd').textContent = Snd.on ? '音效开' : '音效关';
  },
  begin(i) {
    const team = Save.d.team.filter(unlocked); startStage(i, team.length ? team : ['yue']); this.show('hud'); Snd.fight = true; Snd.mood = W.theme; this.buildTeam(); this.syncLead(true); $('tip').hidden = true;
    this.tutStep = Save.d.tut ? 9 : 0; if (!Save.d.tut) this.tip(Input.kb ? '按 A D 移动，按住 J 或鼠标左键自动连招' : '按住左下方的箭头移动，按住“攻”会自动连招');
  },
  tip(t) { $('tip').textContent = t; $('tip').hidden = !t; },
  tut(k) { if (k === 'skill' && this.tutStep === 2) { this.tutStep = 3; this.tip(Input.kb ? '敌人头上亮红光就是要出手，按 L 或鼠标右键闪避' : '敌人头上亮红光就是要出手，点“闪”可以无敌穿过'); setTimeout(() => this.tutStep === 3 && this.tip(Input.kb ? '按 1 2 3 可以随时换人操作' : '点左上角头像，可以随时换人操作'), 6500); setTimeout(() => { if (this.tutStep === 3) { this.tutStep = 9; this.tip(''); Save.d.tut = true; Save.save(); } }, 12000); } },
  buildTeam() { $('team').innerHTML = W.heroes.map((h, i) => `<button class="mem" data-m="${i}" style="--c:${h.look.col}" aria-label="切换到${h.D.n}"><canvas width="100" height="100"></canvas><span><small>${h.D.n}</small><div class="bar"><i></i></div></span></button>`).join(''); [...$('team').children].forEach((b, i) => face(b.querySelector('canvas'), W.heroes[i].h)); },
  syncLead() {
    this.lead = W.lead; const h = W.heroes[W.lead]; if (!h) return; $('btns').style.setProperty('--c', h.look.col); $('pad').style.setProperty('--c', h.look.col);
    document.querySelectorAll('.sk').forEach((b, i) => { b.innerHTML = h.D.sk[i].g + '<em></em>'; b.title = h.D.sk[i].n + '：' + h.D.sk[i].d; b.setAttribute('aria-label', h.D.sk[i].n); b.v = null; });
  },
  hud(dt) {
    if ($('hud').hidden) return; if (this.lead !== W.lead) this.syncLead(); const h = W.heroes[W.lead]; if (!h) return;
    document.querySelectorAll('.sk').forEach((b, i) => { const r = Math.max(0, h.cds[i]), v = Math.ceil(r * 15); if (b.v !== v) { b.v = v; b.style.setProperty('--p', r / h.D.sk[i].cd); b.lastChild.textContent = r > 0 ? Math.ceil(r) : ''; b.classList.toggle('rdy', r <= 0); b.classList.toggle('cd', r > 0); } });
    if ((this.hudT -= dt) > 0) return; this.hudT = .08;
    [...$('team').children].forEach((b, i) => { const f = W.heroes[i]; b.className = 'mem' + (i === W.lead ? ' on' : '') + (f.dead ? ' dead' : ''); b.querySelector('i').style.width = Math.max(0, f.hp / f.mhp * 100) + '%'; });
    $('coin').textContent = '金币 ' + W.coins; $('boss').hidden = !W.boss; if (W.boss) { const B = W.boss; $('bossn').textContent = B.D.n; $('bossh').style.width = Math.max(0, B.hp / B.mhp * 100) + '%'; $('bossp').style.width = (B.stunT > 0 ? 0 : 100 - B.poise / B.pmax * 100) + '%'; }
    $('prog').textContent = W.boss ? '' : W.mode === 'endless' ? `第 ${W.wave} 波` : `${W.stage / 4 + 1 | 0}-${W.stage % 4 + 1}　第 ${Math.max(1, W.seg + 1)} / ${W.total} 段`;
    $('combo').hidden = W.combo < 3; $('combo').firstChild.textContent = W.combo; $('go').hidden = !(W.go && W.seg >= 0); $('auto').classList.toggle('on', W.auto);
    if (this.tutStep === 0 && W.seg >= 0) { this.tutStep = 1; this.tip(Input.kb ? '按住 J 或鼠标左键打出连击' : '按住“攻”打出四连击'); }
    if (this.tutStep === 1 && W.maxCombo >= 5) { this.tutStep = 2; this.tip(Input.kb ? '按 U I O 放技能，P 是大招' : '试试周围带字的技能按钮，最上面的是大招'); }
  },
  result(win) {
    if (W.ended) return; W.ended = 1; const D = Save.d, i = W.stage, end = W.mode === 'endless', list = []; let st = 0;
    let coins = W.coins, xp = end ? W.wave * 26 : win ? 70 + i * 34 : 20 + i * 8;
    if (win) { st = 1 + (W.downs === 0 ? 1 : 0) + (W.time < 120 + (i % 4 === 3 ? 30 : 0) ? 1 : 0); if (!D.stars[i]) coins += 100 + i * 40; const before = HORDER.filter(unlocked); D.stars[i] = Math.max(D.stars[i] || 0, st); for (const h of HORDER) if (unlocked(h) && !before.includes(h)) { list.push(`<li style="color:${HERO[h].look.col}">新英雄加入：${HERO[h].n}（${HERO[h].role}）</li>`); if (D.team.length < 3) D.team.push(h); } }
    if (end) D.endless = Math.max(D.endless, W.wave - 1);
    D.coins += coins; D.xp += xp; let up = 0; while (D.xp >= xpNeed(D.lv) && D.lv < 40) { D.xp -= xpNeed(D.lv); D.lv++; up++; }
    if (up) { list.push(`<li>队伍升到 ${D.lv} 级，攻击和生命提升</li>`); Snd.play('up'); }
    for (const g of W.loot) { const o = D.gear[g.s], val = q => q ? q.b * (1 + q.e * .12) : 0, nm = `<span style="color:${RAR[g.r][1]}">${RAR[g.r][0]}${SLOT[g.s][0]}</span>（${SLOT[g.s][1]} +${g.b}%）`; if (val(g) > val(o)) { D.gear[g.s] = g; list.push(`<li>装备 ${nm}</li>`); } else { const c = 15 + g.b * 3; D.coins += c; list.push(`<li>分解 ${nm}，得 ${c} 金币</li>`); } }
    Save.save(); $('modal').hidden = false; $('hud').hidden = true; Snd.fight = false;
    $('box').innerHTML = `<h2 style="color:${win ? '#ffd34a' : '#ff6b5e'}">${win ? '胜利' : end ? '第 ' + W.wave + ' 波' : '败北'}</h2>${win ? stars(st) : ''}<p>击败 ${W.kills}　最高 ${W.maxCombo} 连击　用时 ${Math.round(W.time)} 秒</p><p>金币 +${coins}　经验 +${xp}</p>${win && st < 3 ? '<p>三星条件：无人倒下，并在限时内通关</p>' : ''}${!win && !end ? '<p>去升级技能或强化装备，会轻松很多。</p>' : ''}<ul>${list.join('')}</ul><div class="row"><button class="btn" data-a="home">回主页</button><button class="btn" data-a="hero">升级</button>${win && i < 11 ? '<button class="btn hot" data-a="next">下一关</button>' : '<button class="btn hot" data-a="again">再来</button>'}</div>`;
  },
  pause() { if (W.state !== 'play' || $('hud').hidden) return; W.paused = 1; $('modal').hidden = false; $('box').innerHTML = `<h2>暂停</h2><p>${Input.kb ? 'A D 移动　J / 左键 攻击　K / 空格 跳<br>L / 右键 闪避　U I O 技能　P 大招<br>1 2 3 换人　T 自动　Esc 继续' : '箭头移动，按住“攻”连招，点头像换人。空中可以再跳一次。'}</p><div class="row"><button class="btn" data-a="home">退出</button><button class="btn" data-a="snd">${Snd.on ? '音效开' : '音效关'}</button><button class="btn hot" data-a="resume">继续</button></div>`; },
  heroes(h = this.hero) {
    this.hero = h; this.show('heroes'); const H = HERO[h], ok = unlocked(h), D = Save.d, land = VW > VH;
    newWorld('show', HORDER.indexOf(h) % 3); W.cam.z = land ? 1.15 : 1.25; W.cam.x = land ? 265 : 262; W.x1 = 620; W.heroes = [makeHero(h, 200)]; W.heroes[0].cds = [0, 0, 0, 0]; const e = spawn('g', 325); e.spawn = 0; e.home = 325; e.mhp = e.hp = 1e9;
    this.heroInfo();
  },
  heroInfo() {
    const h = this.hero, H = HERO[h], ok = unlocked(h), D = Save.d, S = heroStat(h), inT = D.team.includes(h), sc = $('heroes').querySelector('.panel'), top = sc.scrollTop;
    $('hTabs').innerHTML = HORDER.map(k => `<button data-h="${k}" class="${k === h ? 'on' : ''}">${HERO[k].n}</button>`).join('');
    const U = H.unlock - 1;
    $('hInfo').style.setProperty('--c', H.look.col);
    $('hInfo').innerHTML = `<h2>${H.n}</h2><span>${H.role}</span><p>${H.desc}</p><div class="stat"><span>攻击 <b>${Math.round(S.atk)}</b></span><span>生命 <b>${S.hp}</b></span><span>暴击 <b>${Math.round(S.crit * 100)}%</b></span><span>金币 <b>${D.coins}</b></span></div>
<div class="row" style="margin:6px 0 10px">${ok ? `<button class="btn ${inT ? '' : 'hot'}" data-t="1" ${inT && D.team.length === 1 ? 'disabled' : ''}>${inT ? '已上阵，点此下阵' : D.team.length >= 3 ? '上阵（替换末位）' : '上阵'}</button>${inT && D.team[0] !== h ? '<button class="btn" data-t="2">设为队长</button>' : ''}` : `<button class="btn" disabled>通关 ${(U / 4 | 0) + 1}-${U % 4 + 1} 后加入</button>`}</div>
${H.sk.map((s, i) => { const l = Save.sk(h, i), c = skCost(l); return `<div class="skr"><button class="ic" data-p="${i}" aria-label="演示${s.n}">${s.g}</button><div><b>${s.n}<small>${l} 级　冷却 ${s.cd} 秒</small></b><p>${s.d}</p></div><button class="up" data-u="${i}" ${!ok || l >= 10 || D.coins < c ? 'disabled' : ''}>${l >= 10 ? '满级' : '升级<br>' + c}</button></div>`; }).join('')}
<h3>全队装备</h3>${Object.keys(SLOT).map(k => { const g = D.gear[k]; if (!g) return `<div class="skr"><button class="ic" disabled>${SLOT[k][0][0]}</button><div><b>${SLOT[k][0]}</b><p>还没有，击败巨影和 Boss 容易掉落</p></div><span></span></div>`; const c = gCost(g.e); return `<div class="skr" style="--c:${RAR[g.r][1]}"><button class="ic" disabled>${SLOT[k][0][0]}</button><div><b style="color:${RAR[g.r][1]}">${RAR[g.r][0]}${SLOT[k][0]}${g.e ? ' +' + g.e : ''}</b><p>${SLOT[k][1]} +${Math.round(g.b * (1 + g.e * .12) * (k === 'ch' ? .5 : 1))}%</p></div><button class="up" data-g="${k}" ${g.e >= 10 || D.coins < c ? 'disabled' : ''}>${g.e >= 10 ? '满级' : '强化<br>' + c}</button></div>`; }).join('')}`;
    sc.scrollTop = top;
  }
};
function face(c, h) { const g = c.getContext('2d'), H = HERO[h], p = sample(C[{ yue: 'idle_gsword', yu: 'idle_bow', quan: 'idle_fist', ye: 'idle_dagger' }[h]], 0, {}); p.w = .2; p.aF = .2; p.eF = .3; const j = solve(p, 20, {}); g.translate(50 - j.head.x * 2.7, 52 - j.head.y * 2.7); g.scale(2.7, 2.7); drawBody(g, j, p, H.look); }

// ---------- 事件 ----------
function bindInput() {
  const pad = $('pad'); let pid = null; const mv = e => { const r = pad.getBoundingClientRect(), d = e.clientX - (r.left + r.width / 2); Input.mx = Math.abs(d) < r.width * .07 ? 0 : Math.sign(d); pad.children[0].className = 'l' + (Input.mx < 0 ? ' on' : ''); pad.children[1].className = 'r' + (Input.mx > 0 ? ' on' : ''); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch (_) { } mv(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); });
  const end = e => { if (e.pointerId === pid) { pid = null; Input.mx = 0; pad.children[0].className = 'l'; pad.children[1].className = 'r'; } }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, end);
  const hold = (el, k) => { el.addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); el.classList.add('press'); try { el.setPointerCapture(e.pointerId); } catch (_) { } Input.press(k); }); const up = () => { el.classList.remove('press'); if (k === 'atk') Input.atk = 0; }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up); };
  hold($('atk'), 'atk'); hold($('jump'), 'jump'); hold($('dash'), 'dash'); document.querySelectorAll('.sk').forEach((b, i) => hold(b, 's' + i));
  $('team').addEventListener('pointerdown', e => { const b = e.target.closest('.mem'); if (b) switchTo(+b.dataset.m); });
  const toggleAuto = () => { W.auto = !W.auto; Save.d.auto = W.auto; Save.save(); UI.hudT = 0; };
  const KM = { KeyJ: 'atk', KeyK: 'jump', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyL: 'dash', ShiftLeft: 'dash', KeyU: 's0', KeyI: 's1', KeyO: 's2', KeyP: 's3' }, K = Input.keys;
  const ax = () => { Input.mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); };
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; Input.mode(true);
    if (!$('modal').hidden) { const q = s => $('box').querySelector(s); if (e.code === 'Escape' && q('[data-a="resume"]')) q('[data-a="resume"]').click(); else if (e.code === 'Enter' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); q('.hot').click(); } return; }
    if (!$('heroes').hidden && e.code === 'Escape') { $('hBack').click(); return; }
    if ($('hud').hidden) return; if (e.code === 'KeyT') toggleAuto(); Snd.init(); K[e.code] = 1; ax(); if (KM[e.code]) { e.preventDefault(); Input.press(KM[e.code]); } if (/^Digit[123]$/.test(e.code)) switchTo(+e.code[5] - 1); if (e.code === 'Escape') UI.pause(); });
  addEventListener('keyup', e => { K[e.code] = 0; ax(); if (e.code === 'KeyJ') Input.atk = 0; });
  addEventListener('blur', () => { for (const k in K) K[k] = 0; Input.mx = Input.atk = 0; });
  addEventListener('pointerdown', () => Snd.init(), true); addEventListener('touchend', () => Snd.init(), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pause(); if (Snd.ac) Snd.ac.suspend(); } });
  for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); $('hud').addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  // iOS 上阻止默认触摸后不会再产生 click，所以 HUD 按钮用 pointerup
  $('pause').addEventListener('pointerup', () => UI.pause()); $('auto').addEventListener('pointerup', toggleAuto);
  // 鼠标：左键攻击，右键闪避
  cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || $('hud').hidden) return; if (e.button === 0) Input.press('atk'); if (e.button === 2) Input.press('dash'); });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0 && !K.KeyJ) Input.atk = 0; });
  addEventListener('pointerdown', e => Input.mode(e.pointerType === 'mouse'), true);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) Input.mode(true); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, D = Save.d; if (!b.closest('#hud')) Snd.play('tap');
    if (d.c) { UI.ch = +d.c; UI.home(); } else if (d.s) UI.begin(+d.s);
    else if (b.id === 'bHero') UI.heroes(D.team[0]); else if (b.id === 'bEnd') UI.begin(-1); else if (b.id === 'bSnd') { Snd.toggle(); b.textContent = Snd.on ? '音效开' : '音效关'; }
    else if (b.id === 'hBack') UI.home(); else if (b.id === 'hBone') { showBones = !showBones; b.textContent = showBones ? '看剪影' : '看骨骼'; }
    else if (d.h) UI.heroes(d.h); else if (d.p) { const f = W.heroes[0]; if (!f.act) { f.x = 200; f.dir = 1; } trySkill(f, +d.p); }
    else if (d.u) { const h = UI.hero, i = +d.u, l = Save.sk(h, i), c = skCost(l); if (D.coins >= c && l < 10) { D.coins -= c; (D.sk[h] = D.sk[h] || [1, 1, 1, 1])[i]++; Save.save(); Snd.play('up'); UI.heroInfo(); trySkill(W.heroes[0], i); } }
    else if (d.g) { const g = D.gear[d.g], c = gCost(g.e); if (D.coins >= c && g.e < 10) { D.coins -= c; g.e++; Save.save(); Snd.play('up'); UI.heroInfo(); } }
    else if (d.t) { const h = UI.hero, k = D.team.indexOf(h); if (d.t === '2') { D.team.splice(k, 1); D.team.unshift(h); } else if (k >= 0) { if (D.team.length > 1) D.team.splice(k, 1); } else { if (D.team.length >= 3) D.team.pop(); D.team.push(h); } Save.save(); UI.heroInfo(); }
    else if (d.a) { $('modal').hidden = true; const i = W.stage; if (d.a === 'home') { if (i >= 0) UI.ch = Math.min(2, W.state === 'win' && i % 4 === 3 && i < 11 ? (i >> 2) + 1 : i >> 2); UI.home(); } if (d.a === 'hero') UI.heroes(D.team[0]); if (d.a === 'next') UI.begin(i + 1); if (d.a === 'again') UI.begin(i); if (d.a === 'resume') W.paused = 0; if (d.a === 'snd') { Snd.toggle(); W.paused = 0; UI.pause(); } }
  });
}

// ---------- 主循环：固定步长 60Hz ----------
let lastT = 0, acc = 0, sized = false, slowN = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (sized) { sized = false; resize(); }
  // 连续偏慢就降一档清晰度，优先保证流畅
  if (!$('hud').hidden && !W.paused && dt < .09) { slowN = dt > .024 ? slowN + 1 : Math.max(0, slowN - 2); if (slowN > 80 && quality > .6) { quality *= .8; slowN = 0; resize(); } }
  if (!W.paused) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; stepWorld(1 / 60); } if (n > 4) acc = 0; }
  render(); UI.hud(dt); if (!W.paused) Snd.music();
}
cv = $('cv'); cx = cv.getContext('2d', { alpha: false }); Save.load(); Input.mode(matchMedia('(hover:hover) and (pointer:fine)').matches); resize(); new ResizeObserver(() => { sized = true; }).observe(cv); UI.ch = Math.min(2, nextStage() >> 2); bindInput(); UI.home(); requestAnimationFrame(frame);
