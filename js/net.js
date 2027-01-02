// 联机闯关：两个人、一间房。房主跑敌人和关卡，每个人只管自己的英雄。
// 谁挨打谁算：打到敌人由房主算，打到英雄由那位玩家自己算，所以自己的操作没有延迟。
// 两边只交换外观和战斗数值。存档、钻石、碎片、抽奖和兑换记录从不发出去，奖励各自在本机结算。
const NETV = 4, NET_URL = 'https://zaywifdclwlgnjpctcud.supabase.co', NET_KEY = 'sb_publishable_wES3sdXK7GdFmIVDKezznw_2w7iqKD8', WEB = 'https://ang717266-crypto.github.io/ink-stickman/'; // Supabase 项目网址和公开密钥（本来就是放在网页里的，不是密码）。项目里没有任何数据表，只用它转发房间消息。留空就不显示联机入口
const nv = (v, a, b, d = a) => Number.isFinite(v) ? clamp(v, a, b) : d, n1 = v => Math.round((v || 0) * 10) / 10, n2 = v => Math.round(Math.max(0, v || 0) * 100) / 100;

// 连接：先走服务器转发，两台设备能直接互连就换成直连
const Link = {
  url: NET_URL, key: NET_KEY, ws: null, ch: '', ref: 0, ok: 0, pc: null, dc: null, on: null, want: 0, last: 0, ask: 0, dl: 0,
  open(ch, on) { this.close(); this.ch = 'realtime:ink-' + ch; this.on = on; this.want = 1; this.dial(); },
  raw(ev, p, topic) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify([this.jr || null, '' + ++this.ref, topic || this.ch, ev, p])); },
  dial() {
    if (!this.want) return; this.drop(); this.ok = 0; let w; try { w = new WebSocket(this.url.replace(/^http/, 'ws').replace(/\/$/, '') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(this.key) + '&vsn=2.0.0'); } catch (e) { return this.fail(); }
    this.ws = w; this.last = performance.now(); this.ask = 0;
    w.onopen = () => { if (this.ws !== w) return; this.jr = '' + ++this.ref; this.raw('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [], private: false } }); this.rj = '' + this.ref; };
    w.onmessage = e => {
      if (this.ws !== w) return; this.last = performance.now(); this.ask = 0; let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (!Array.isArray(m)) return; const [, ref, topic, ev, p] = m;
      if (ev === 'phx_reply' && topic === this.ch && ref === this.rj) { if (p && p.status === 'ok') { this.ok = 1; this.bad = 0; this.on({ k: '+' }); } else this.fail(); }
      else if (ev === 'broadcast' && topic === this.ch && p && p.payload) this.on(p.payload, 0);
      else if ((ev === 'phx_error' || ev === 'phx_close') && topic === this.ch) this.fail();
    };
    w.onclose = w.onerror = () => { if (this.ws === w) this.fail(); };
  },
  fail() { this.drop(); this.ok = 0; if (!this.want) return; this.bad = (this.bad || 0) + 1; this.on({ k: '-', n: this.bad }); clearTimeout(this.tm); this.tm = setTimeout(() => this.dial(), Math.min(6000, 700 * this.bad)); },
  drop() { const w = this.ws; this.ws = null; if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { } } },
  // 每秒叫一次：长时间没有回音就当断了，重新连
  beat() { const t = performance.now(); if (!this.want || !this.ws || this.ws.readyState !== 1) return; if (this.ask && t - this.ask > 6000) return this.fail(); if (!this.ask && t - this.last > 9000) { this.ask = t; this.raw('heartbeat', {}, 'phoenix'); } },
  send(o) { const d = this.dc; if (d && d.readyState === 'open') { try { d.send(JSON.stringify(o)); return; } catch (e) { } } this.relay(o); },
  relay(o) { if (this.ok) this.raw('broadcast', { type: 'broadcast', event: 'm', payload: o }); },
  p2p() { return !!this.dc && this.dc.readyState === 'open'; },
  hang() { const p = this.pc; this.pc = this.dc = null; if (p) { p.onicecandidate = p.ondatachannel = null; try { p.close(); } catch (e) { } } },
  // 直连。房主出价，对方应答；连不成就一直走转发
  rtc(host, sig) {
    if (typeof RTCPeerConnection === 'undefined') return; this.hang(); let p; try { p = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); } catch (e) { return; }
    this.pc = p; this.cq = []; const use = d => { d.onopen = () => { if (this.pc === p) { this.dc = d; this.dl = performance.now(); } }; d.onmessage = e => { if (this.pc !== p) return; this.dl = performance.now(); let o; try { o = JSON.parse(e.data); } catch (_) { return; } this.on(o, 1); }; d.onclose = () => { if (this.dc === d) this.dc = null; }; };
    p.onicecandidate = e => { if (e.candidate) sig({ c: e.candidate.toJSON() }); }; p.ondatachannel = e => use(e.channel); this.sig = sig;
    if (host) { use(p.createDataChannel('g')); p.createOffer().then(o => p.setLocalDescription(o)).then(() => sig({ s: p.localDescription })).catch(() => 0); }
  },
  async rtcOn(d) {
    const p = this.pc; if (!p || !d) return; try {
      if (d.s && (d.s.type === 'offer' || d.s.type === 'answer')) { await p.setRemoteDescription(d.s); for (const c of this.cq.splice(0)) await p.addIceCandidate(c); if (d.s.type === 'offer') { await p.setLocalDescription(await p.createAnswer()); this.sig({ s: p.localDescription }); } }
      else if (d.c) { if (p.remoteDescription) await p.addIceCandidate(d.c); else this.cq.push(d.c); }
    } catch (e) { }
  },
  close() { this.want = 0; clearTimeout(this.tm); this.hang(); this.drop(); this.ok = this.bad = 0; this.ch = ''; }
};

const ACT = { // 招式和短名互换，网络上只传短名
  key(f) { const d = f.act.d, D = f.D; let i; if (!f.team) { if (d === D.air) return 'r'; if (d === D.dbl) return 'x'; for (const [k, L] of [['s', D.sk], ['c', D.combo], ['k', D.combo2 || []]]) if ((i = L.indexOf(d)) >= 0) return k + i; return ''; } return Object.keys(D.acts).find(k => D.acts[k] === d) || ''; },
  get(f, k) { const D = f.D; if (typeof k !== 'string') return null; if (f.team) return Object.hasOwn(D.acts, k) ? D.acts[k] : null; if (k === 'r') return D.air; if (k === 'x') return D.dbl || null; const L = { s: D.sk, c: D.combo, k: D.combo2 }[k[0]]; return L && L[+k.slice(1)] || null; }
};

const Net = {
  on: 0, host: false, st: '', code: '', tk: '', pt: '', me: null, pal: null, rd: 0, prd: 0, stage: 0, msg: '', rx: 0, hold: '', lag: 0, out: [], dead: null,
  ready: () => !!(Link.url && Link.key),
  // ---------- 房间 ----------
  profile() {
    TRY = null; const D = Save.d, h = this.hero && unlocked(this.hero) ? this.hero : D.team.find(unlocked) || 'yue', s = heroStat(h), T = Tal.val(h); this.hero = h;
    return { h, skin: skinOf(h), lv: D.lv, prog: Math.min(nextStage(), STAGE.length - 1), hp: s.hp, atk: +s.atk.toFixed(2), crit: +s.crit.toFixed(4), cdm: +s.cdm.toFixed(3), tal: T };
  },
  // 对方发来的资料一律按本机认识的英雄和合理范围收，不认识的丢掉
  clean(q) {
    if (!q || typeof q !== 'object' || !HORDER.includes(q.h)) return null; const H = HERO[q.h], t = q.tal || {}, T = {}, lv = Math.round(nv(q.lv, 1, LVMAX)), k = lvK(lv) * 12;
    for (const n of Object.keys(Tal.val(q.h))) T[n] = n === 'u' ? (t.u === q.h ? q.h : '') : nv(t[n], 0, 3);
    return { h: q.h, skin: typeof q.skin === 'string' && SKIN[q.h] && Object.hasOwn(SKIN[q.h], q.skin) ? q.skin : '', lv, prog: Math.round(nv(q.prog, 0, STAGE.length - 1)), hp: Math.round(nv(q.hp, 1, H.hp * k)), atk: nv(q.atk, 1, H.atk * k), crit: nv(q.crit, 0, 1), cdm: nv(q.cdm, 1, 9), tal: T };
  },
  rid: () => Array.from(crypto.getRandomValues(new Uint8Array(8)), v => v.toString(36)).join(''),
  start(host, code) {
    this.leave(1); this.on = 1; this.host = host; this.code = code; this.tk = this.rid(); this.pt = ''; this.pal = null; this.rd = this.prd = 0; this.st = 'link'; this.stage = Math.min(nextStage(), STAGE.length - 1); this.t0 = performance.now(); this.hold = ''; this.try = this.try || 0;
    this.msg = host ? '正在开房间…' : '正在找房间…'; Link.open(code, (m, d) => this.recv(m, d)); clearInterval(this.iv); this.iv = setInterval(() => this.beat(), 1000); this.show();
  },
  create() { this.try = 0; this.start(true, '' + (10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000)); },
  join(c) { c = String(c).normalize('NFKC').replace(/\D/g, ''); if (c.length !== 5) { this.msg = '房间号是 5 位数字。'; return this.show(); } this.start(false, c); },
  send(o) { o.f = this.tk; Link.send(o); }, relay(o) { o.f = this.tk; Link.relay(o); },
  leave(quiet) { if (this.on && this.pt && !quiet) { this.send({ k: 'bye' }); this.relay({ k: 'bye' }); } const was = this.on; this.on = 0; this.st = ''; clearInterval(this.iv); if (was) { const ch = Link.ch; quiet ? Link.close() : (Link.want = 0, setTimeout(() => { if (!Net.on && Link.ch === ch) Link.close(); }, 250)); } this.hold = ''; this.holdUI(); this.out = []; },
  exit() { this.leave(); W.net = 0; this.msg = ''; UI.home(); },
  quit(msg) { this.leave(); this.msg = msg; this.show(); },
  beat() {
    Link.beat(); const t = performance.now();
    if (this.st === 'link') {
      if (Link.ok) { if (this.host) { if (t - this.okT > 1500) { this.st = 'room'; this.msg = ''; this.show(); } } else { this.relay({ k: 'hi', v: NETV, me: this.me = this.profile() }); if (t - this.okT > 9000) this.quit('没找到这个房间。检查一下房间号，或者让对方重新开一间。'); } }
      else if (t - this.t0 > 15000) this.quit('连不上联机服务器，检查一下网络再试。' + this.webTip()); return;
    }
    if (!this.pt) return; this.send({ k: 'hb', t: Math.round(t), a: document.hidden ? 1 : 0 });
    if (Link.p2p() && t - Link.dl > 3500) Link.hang(); // 直连没动静了，退回转发
    if (this.st === 'room' && t - this.seen > (this.away ? 60000 : 9000)) this.gone('队友掉线了。');
  },
  webTip: () => /github\.io$|^(localhost|127\.0\.0\.1)?$/.test(location.hostname) ? '' : '这个页面可能不让联机，请用网址版打开：ang717266-crypto.github.io/ink-stickman',
  gone(s) { this.pt = ''; this.pal = null; this.prd = 0; Link.hang(); if (this.host) { this.msg = s + '房间还在，可以等新的队友。'; this.show(); } else this.quit(s); },
  sig(o) { Net.relay({ k: 'rtc', d: o }); },
  recv(m, direct) {
    if (!this.on || !m) return; const now = performance.now();
    if (m.k === '+') { if (this.st === 'link') { this.okT = now; if (this.host) this.relay({ k: 'who' }); else this.relay({ k: 'hi', v: NETV, me: this.me = this.profile() }); } return; }
    if (m.k === '-') return; const from = m.f; if (typeof from !== 'string' || from === this.tk) return; if (m.to && m.to !== this.tk) return;
    if (this.host) {
      if (m.k === 'who') { if (this.st !== 'link') this.relay({ k: 'taken', to: from }); return; }
      if (m.k === 'taken' && this.st === 'link') { if (++this.try > 5) return this.quit('房间没开成，再试一次。'); return this.start(true, '' + (10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000)); }
      if (m.k === 'hi') {
        if (m.v !== NETV) return this.relay({ k: 'no', to: from, why: 'ver' }); if (this.st === 'link') return; if (this.st !== 'room' || this.pt && this.pt !== from) return this.relay({ k: 'no', to: from, why: 'full' });
        const q = this.clean(m.me); if (!q) return; const fresh = this.pt !== from; this.pt = from; this.pal = q; this.seen = now; this.away = 0; this.me = this.profile(); this.relay({ k: 'ok', to: from, me: this.me, i: this.stage }); if (fresh) { this.prd = 0; this.msg = ''; Snd.play('up'); Link.rtc(true, this.sig); this.capStage(); this.show(); } return;
      }
    } else {
      if (m.k === 'no' && this.st === 'link') return this.quit(m.why === 'ver' ? '两边的游戏版本不一样，都刷新一下页面再进。' : '这个房间已经满了，或者正在打。');
      if (m.k === 'ok' && this.st === 'link') { const q = this.clean(m.me); if (!q) return; this.pt = from; this.pal = q; this.stage = this.okStage(m.i); this.seen = now; this.away = 0; this.st = 'room'; this.msg = ''; Link.rtc(false, this.sig); Snd.play('up'); return this.show(); }
    }
    if (from !== this.pt) return; this.seen = now;
    if (m.k === 'rtc') { if (!direct) Link.rtcOn(m.d); }
    else if (m.k === 'hb') { this.away = m.a ? 1 : 0; if (Number.isFinite(m.t)) this.send({ k: 'ho', t: m.t }); }
    else if (m.k === 'ho') { const d = now - m.t; if (d >= 0 && d < 20000) { this.lag = this.lag ? this.lag * .6 + d * .4 : d; if (this.st === 'room') { const e = $('nLag'); if (e) e.textContent = this.lagTxt(); } } }
    else if (m.k === 'me') { const q = this.clean(m.me); if (q) { this.pal = q; this.prd = m.rd ? 1 : 0; if (this.st === 'room') { this.capStage(); this.show(); } } }
    else if (m.k === 'st' && !this.host) { this.stage = this.okStage(m.i); if (this.st === 'room') this.show(); }
    else if (m.k === 'go' && !this.host && this.st === 'room' && this.rd) { this.stage = this.okStage(m.i); this.play(m.g); }
    else if (m.k === 'f') this.frame(m);
    else if (m.k === 'bye') { if (this.st === 'play' && W.net && !W.ended) { this.left = 1; this.setHold('left'); } else if (this.st === 'play') { this.left = 1; } else this.gone('队友离开了。'); }
  },
  okStage(i) { return Math.round(nv(i, 0, this.cap())); },
  cap() { return Math.min(nextStage(), STAGE.length - 1, this.pal ? this.pal.prog : 99); }, // 两个人都解锁了的关才能选
  capStage() { const c = this.cap(); if (this.stage > c) this.stage = c; if (this.host && this.pt) this.send({ k: 'st', i: this.stage }); },
  lagTxt() { return this.pt ? `${this.lag ? `延迟 ${Math.round(this.lag)} 毫秒` : '测延迟中'}　${Link.p2p() ? '直连' : '服务器转发'}` : ''; },
  // ---------- 房间界面 ----------
  show() {
    if (this.st === 'play') return; UI.show('room'); Snd.fight = false; const old = $('nCode') ? $('nCode').value : '', typing = document.activeElement && document.activeElement.id === 'nCode'; this.scene(); const P = $('nInfo'), E = s => esc(s), in2 = this.on && this.st !== 'link', me = in2 ? this.me = this.profile() : this.profile(), pal = in2 ? this.pal : null;
    Wal.load(); $('nCoin').innerHTML = UI.coin(Save.d.coins) + UI.gem(Wal.d.dia); $('room').classList.toggle('in', !!in2);
    const seat = (q, t, s, ok, no) => `<div class="nc${ok ? ' ok' : ''}${q ? '' : ' no'}"><u>${t}</u><b>${q ? nick(q.h) : no[0]}</b><small>${q ? `Lv.${q.lv}${s ? `<em>${s}</em>` : ''}` : no[1]}</small></div>`;
    $('nSeat').innerHTML = seat(me, '我', !in2 ? '' : this.host ? '房主' : this.rd ? '已准备' : '未准备', in2 && (this.host || this.rd)) + seat(pal, '队友', this.host ? this.prd ? '已准备' : '未准备' : '房主', pal && (!this.host || this.prd), ['空位', in2 ? '把房间号发给朋友' : '开房间或加入房间']);
    const msg = bad => `<p id="nMsg" role="status" class="${bad ? 'bad' : ''}">${E(this.msg || '')}</p>`;
    if (!in2) {
      P.innerHTML = this.st === 'link' ? `<div class="n-w"><i></i>${msg(0)}<button class="obt" data-n="stop">取消</button></div>` : `<button class="n-new" data-n="new"><span><b>创建房间</b><small>开好以后把房间号发给朋友</small></span></button><div class="h-d">加入房间</div><div class="nj"><input id="nCode" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="输入 5 位房间号" aria-label="房间号" value="${E(old)}"><button class="gbt" data-n="join">加入</button></div>${msg(this.msg)}<p class="nt">两个人一起打关卡，每人带一个英雄，用自己的等级、装备和皮肤，奖励各拿各的。</p>`; Lobby.R = null; if (typing && $('nCode')) $('nCode').focus(); return;
    }
    const i = this.stage, n = this.cap();
    P.innerHTML = `<div class="nr"><span>房间号<b>${this.code}</b><small id="nLag">${this.lagTxt()}</small></span><button class="obt" data-n="copy">复制邀请</button></div>
<div class="h-d">我的英雄</div><div id="nTabs">${HORDER.map(h => `<button data-nh="${h}" class="${h === me.h ? 'on' : ''}${unlocked(h) ? '' : ' off'}" aria-pressed="${h === me.h}" aria-label="${HERO[h].n}${unlocked(h) ? '' : '，未解锁'}" ${unlocked(h) && !this.rd ? '' : 'disabled'}><canvas width="200" height="200"></canvas><b>${nick(h)}</b></button>`).join('')}</div>
<div class="h-d">关卡</div><div class="nst"><button data-n="-" aria-label="上一关" ${this.host && i > 0 ? '' : 'disabled'}><i></i></button><span><b>${stageNo(i)}　${STAGE[i].n}</b><small>推荐 ${recLv(i)} 级${this.host ? i >= n ? '，两人都解锁到这里' : '' : '，由房主选关'}</small></span><button data-n="+" aria-label="下一关" ${this.host && i < n ? '' : 'disabled'}><i></i></button></div>
<div class="n-go">${msg(this.msg)}${this.host ? `<button class="gbt" data-n="go" ${this.prd ? '' : 'disabled'}>${!pal ? '等队友加入' : this.prd ? '开始闯关' : '等队友准备'}</button>` : `<button class="${this.rd ? 'obt' : 'gbt'}" data-n="rd">${this.rd ? '取消准备' : '准备'}</button>`}</div>`;
    P.querySelectorAll('#nTabs canvas').forEach((c, k) => { const h = HORDER[k], z = h + '.' + skinOf(h); let q = this.pics[z]; if (!q) { q = this.pics[z] = document.createElement('canvas'); q.width = q.height = 200; half(q, h); } c.getContext('2d').drawImage(q, 0, 0); }); Lobby.R = null; // 竖屏时面板高矮会变，站位跟着重算
  },
  pics: {}, // 头像画一次就留着，队友每动一下不用重画六张
  // 石台上站着两个人
  scene() {
    const a = this.profile(), b = this.pal, key = [a.h, a.skin, b && b.h, b && b.skin].join(); if (this.sc === key && W.mode === 'show' && W.room) return; this.sc = key;
    newWorld('show', CHAP[this.stage >> 2].t); W.room = 1; W.x1 = 620; W.heroes = [makeHero(a.h, 205)]; if (b) { W.heroes.push(this.puppet(b, 319)); W.heroes[1].dir = -1; } for (const f of W.heroes) f.cds = [0, 0, 0, 0];
  },
  cam() { if (!W.room || W.mode !== 'show' || $('room').hidden) return; const L = Lobby.layR(); W.cam.z = L.z / SC; W.cam.x = 262; W.heroes.forEach((f, i) => { f.x = 262 + (i ? L.d : -L.d); }); },
  // 空着的位子：地上一圈虚线
  seat(c) { if (W.heroes.length > 1) return; const t = W.rt || 0, x = 262 + Lobby.layR().d; c.save(); c.strokeStyle = '#e8c67e'; c.globalAlpha = .6 + .25 * Math.sin(t * 2.4); c.lineWidth = 1.3; c.setLineDash([5, 4]); c.lineDashOffset = -t * 5; c.beginPath(); c.ellipse(x, 1, 24, 4.6, 0, 0, TAU); c.stroke(); c.globalAlpha *= .22; c.fillStyle = '#e8c67e'; c.fill(); c.restore(); },
  puppet(q, x) { const f = makeHero(q.h, x); f.look = lookOf(q.h, q.skin); return Object.assign(f, { hp: q.hp, mhp: q.hp, atk: q.atk, crit: q.crit, cdm: q.cdm, tal: q.tal, skinK: q.skin, pup: 1 }); },
  act(k) {
    if (k === 'new') this.create(); else if (k === 'join') this.join($('nCode').value); else if (k === 'stop') { this.leave(); this.msg = ''; this.show(); }
    else if (k === 'copy') { const u = WEB + '?room=' + this.code, ok = () => { const e = $('nMsg'); if (e) { e.className = ''; e.textContent = '已复制，发给朋友点开就能进房间。'; } }, no = () => { const e = $('nMsg'); if (e) e.textContent = '没能自动复制，把房间号告诉朋友就行。'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(`来《墨影火柴人》一起闯关，房间号 ${this.code}　${u}`).then(ok, no); else no(); }
    else if (k === '-' || k === '+') { if (!this.host) return; this.stage = this.okStage(this.stage + (k === '+' ? 1 : -1)); if (this.pt) this.send({ k: 'st', i: this.stage }); this.show(); }
    else if (k === 'rd') { this.rd = this.rd ? 0 : 1; this.msg = ''; this.tell(); this.show(); }
    else if (k === 'go') { if (!this.host || !this.pt || !this.prd || this.st !== 'room') return; const g = this.g = (this.g || 0) + 1; this.send({ k: 'go', i: this.stage, g }); this.play(g); }
    else if (k === 'room') this.back(); else if (k === 'leave') this.exit(); else if (k === 'solo') this.solo(); else if (k === 'close') $('modal').hidden = true;
  },
  pick(h) { if (!unlocked(h) || this.rd) return; this.hero = h; this.tell(); this.show(); },
  tell() { if (this.pt) this.send({ k: 'me', me: this.me = this.profile(), rd: this.rd }); },
  back() { $('modal').hidden = true; W.net = 0; if (this.left) { this.left = 0; this.st = 'room'; return this.gone('队友离开了。'); } this.st = 'room'; this.rd = 0; this.stage = this.okStage(this.stage); this.sc = ''; this.tell(); this.show(); },
  // ---------- 开打 ----------
  play(g) {
    this.g = g; this.st = 'play'; this.prd = this.rd = 0; this.left = 0; this.out = []; this.dead = new Set(); this.acc = 0; this.ns = 0; this.hold = ''; this.psf = 0; this.sent = 0; this.seen = performance.now(); UI.begin(this.stage, this.me = this.profile());
  },
  world(i) {
    const a = this.me, b = this.pal; startStage(i, [a.h]); W.tut = null; W.total = W.segs.length; W.net = 1; W.auto = false; W.lead = this.host ? 0 : 1; const m = W.heroes[0], p = this.puppet(b, 0); m.skinK = a.skin; W.heroes = this.host ? [m, p] : [p, m]; W.heroes.forEach((f, k) => { f.x = 150 - k * 46; });
  },
  mine: s => { const m = W.heroes[W.lead]; return !!m && s.id === m.id; }, pup: () => W.heroes[1 - W.lead],
  eye() { const m = W.heroes[W.lead], p = this.pup(); return m.dead && !p.dead ? p : m; },
  front() { const a = alive(W.heroes); return a.length ? a.reduce((p, q) => q.x > p.x ? q : p) : W.heroes[W.lead]; },
  ev(...a) { if (!this.rx) this.out.push(a); },
  // 每个逻辑帧开头：联机时不做全局慢动作，顿帧也压短，两边的时间才对得上
  pre(dt) {
    if (W.state === 'play') W.slowT = 0; W.stop = Math.min(W.stop, .05); if (W.state !== 'play') return;
    for (const f of W.heroes) { // 救队友：站到倒下的人身边 3 秒
      if (!f.dead) { f.resc = 0; continue; } const o = W.heroes.find(q => q !== f); f.resc = !o.dead && Math.abs(o.x - f.x) < 62 && o.y < 30 ? (f.resc || 0) + dt : Math.max(0, (f.resc || 0) - dt * .7);
      if (f.resc >= 3 && this.mine(f)) { f.resc = 0; regroup(f, f.x + 30); }
    }
  },
  // 敌人和关卡相关的随机数：两边用同一个种子，落石和火柱就落在同一处
  seeded(A, fn, f) { const o = Math.random; let s = A.sd = A.sd * 16807 % 2147483647; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { fn(f); } finally { Math.random = o; } },
  onStart(f) {
    if (this.rx) return; if (f.team) { if (!this.host) return; const t = nearest(f), A = f.act; A.sd = 1 + (Math.random() * 2e9 | 0); const tx = t ? clamp(t.x, W.x0 + 50, W.x1 - 50) : f.x; if (A.d.leap) A.tx = tx; this.out.push(['A', f.id, ACT.key(f), f.dir, n1(f.x), A.sd, n1(tx)]); }
    else if (this.mine(f)) this.out.push(['a', ACT.key(f), +(f.act.sk || 0).toFixed(3), f.dir, n1(f.x), n1(f.y)]);
  },
  onMove(f, k) { if (!this.rx && this.mine(f)) this.out.push([k, f.dir, n1(f.x), n1(f.y), f.jumps]); },
  onSpawn(f) { if (this.host) this.out.push(['s', f.id, f.k, n1(f.x), n1(f.y), f.dir]); },
  onKill(t, dir, o) { if (this.rx) return; if (!t.team) { if (this.mine(t)) this.out.push(['K', dir]); } else if (this.host) this.out.push(['k', t.id, dir, n1(o && o.up), n1(o && o.kb), this.kb]); },
  // 返回 undefined 就照常结算；否则就是这一下的结果
  hit(src, t, o, dir, px, mid) {
    if (!t.team) return t.pup ? !!(o.src && !t.inv) : undefined; if (this.host) return undefined;
    const big = (o.m >= 1.8 || o.stop >= .09) && !o.light; t.hpShow = 2.5; if (!t.D.boss) t.flash = .1; else if (W.t - (t.lf || 0) > .2) { t.flash = .055; t.lf = W.t; } hitFx(src, t, o, dir, big, px, mid); return true;
  },
  onHit(src, t, d, crit, heavy, dir, nor) {
    if (!t.team) { if (this.mine(t)) this.out.push(['H', d, dir]); return; } if (!this.host) return;
    const s = src.team ? -1 : this.mine(src) ? 0 : 1; this.kb = s; this.out.push(['h', t.id, d, crit ? 1 : 0, heavy ? 1 : 0, s, dir, nor ? 1 : 0]);
  },
  // ---------- 收发 ----------
  tick(dt) {
    if (!this.on || this.st !== 'play' || !W.net) return; const now = performance.now(), quiet = now - this.seen; if (W.ended) { if (this.hold) this.setHold(''); return; }
    this.setHold(W.state !== 'play' ? '' : this.left ? 'left' : this.away && quiet < 60000 ? 'away' : quiet > 3500 ? 'lost' : ''); W.paused = this.hold ? 1 : 0;
    this.acc += dt; const fast = Link.p2p(), a = this.acc; if (a >= (fast ? .05 : .1) || this.out.length && a >= (fast ? .03 : .07)) { this.acc = 0; this.flush(); }
  },
  row(f) { return [n1(f.x), n1(f.y), Math.round(f.vx), Math.round(f.vy), f.dir, +(f.ctl.mx || 0).toFixed(2), Math.round(f.hp), n2(f.hurtT), n2(f.stunT), n2(f.downT), f.air ? 1 : 0, f.hv ? 1 : 0, f.act ? 1 : 0]; },
  flush() {
    const m = W.heroes[W.lead], o = { k: 'f', g: this.g, n: ++this.ns, e: this.out, h: [...this.row(m), m.dead ? 1 : 0, n2(m.inv), m.dashT > 0 ? 1 : 0] }; this.out = [];
    if (this.host) { o.w = [W.seg, n1(W.x0), n1(W.x1), W.go ? 1 : 0, W.segs[W.seg] ? W.segs[W.seg].q.length : 0]; o.s = W.foes.filter(f => !f.dead).map(f => [f.id, f.k, ...this.row(f), f.ctl.back ? 1 : 0, n2(f.slowT), Math.round(f.poise || 0)]); } this.send(o);
  },
  frame(m) {
    if (this.st !== 'play' || !W.net || m.g !== this.g || W.ended && !Array.isArray(m.e)) return; this.rx = 1; try {
      if (Array.isArray(m.e)) for (const e of m.e.slice(0, 200)) if (Array.isArray(e)) this.apply(e);
      if (!(m.n > this.psf)) return; this.psf = m.n; const t = performance.now(), p = this.pup();
      if (Array.isArray(m.h)) { this.take(p, m.h, t); const dead = !!m.h[13]; if (p.dead && !dead) { p.dead = 0; p.act = null; p.y = nv(m.h[1], 0, 900, 0); p.x = nv(m.h[0], -50, 9999, p.x); p.vx = p.vy = 0; p.hurtT = p.stunT = p.downT = 0; text(p.x, 110, p.D.n + ' 归队', '#6bf08e', 18); Snd.play('up'); } else if (dead && !p.dead) this.fall(p, 1); p.inv = nv(m.h[14], 0, 3, 0); }
      if (!this.host && W.state === 'play') { if (Array.isArray(m.w)) { const w = m.w, seg = Math.round(nv(w[0], -1, W.segs.length - 1, W.seg)); W.seg = seg; W.x0 = nv(w[1], 0, 1e5, W.x0); W.x1 = nv(w[2], W.x0 + 200, 1e5, W.x1); W.go = w[3] ? 1 : 0; const S = W.segs[seg]; if (S) { const q = nv(w[4], 0, 99, 0); while (S.q.length > q) S.q.shift(); } } if (Array.isArray(m.s)) this.foes(m.s, t); }
    } finally { this.rx = 0; }
  },
  take(f, r, t) {
    const o = f.ns; f.ns = { x: nv(r[0], -200, 1e5, f.x), y: nv(r[1], 0, 2000, 0), vx: nv(r[2], -3000, 3000, 0), vy: nv(r[3], -3000, 3000, 0), dir: r[4] < 0 ? -1 : 1, mx: nv(r[5], -1, 1, 0), act: r[12] ? 1 : 0, back: 0, t }; f.hp = nv(r[6], 0, f.mhp, f.hp); f.dir = f.ns.dir; const hu = nv(r[7], 0, 9, 0), air = r[10] ? 1 : 0;
    if (hu > 0 || air) { f.hv = r[11] ? 1 : 0; if (air || hu > f.hurtT) { f.vx = f.ns.vx; f.vy = f.ns.vy; } if (air && !f.air) f.y = Math.max(f.y, 1); } f.hurtT = hu; f.air = air; f.stunT = nv(r[8], 0, 9, 0); f.downT = nv(r[9], 0, 9, 0);
    if (f.act && !f.ns.act && (hu || air || f.stunT || f.downT || f.act.d.dur - f.act.t > .18)) f.act = null; return o;
  },
  foes(L, t) {
    const seen = new Set(); for (const r of L.slice(0, 40)) {
      if (!Array.isArray(r) || !Number.isInteger(r[0]) || this.dead.has(r[0])) continue; seen.add(r[0]); let f = W.foes.find(q => q.nid === r[0]); if (!f) f = this.born(r[0], r[1], r[2], r[3], r[6]); if (!f) continue; const was = f.stunT, v = r.slice(2); this.take(f, v, t); f.ns.back = v[13] ? 1 : 0; f.slowT = nv(v[14], 0, 9, 0); f.poise = nv(v[15], 0, 1e9, 0); if (f.D.boss && f.stunT > 2.4 && !(was > 0)) { text(f.x, f.y + 106 * f.s, '破防！', '#ffd34a', 24, 1); Snd.play('boom'); shake(12); }
    } for (const f of W.foes) if (!seen.has(f.nid) && !f.dead) { f.dead = 1; if (W.boss === f) W.boss = null; }
  },
  born(id, k, x, y, dir) { if (typeof k !== 'string' || !Object.hasOwn(FOE, k) || k === 'w' || W.foes.length > 40) return null; const f = spawn(k, nv(x, -200, 1e5, 0)); f.nid = id; f.x = nv(x, -200, 1e5, f.x); f.y = f.D.fly ? f.fy = nv(y, 0, 400, f.y) : 0; f.dir = dir < 0 ? -1 : 1; return f; },
  fall(p, dir) { kill(p, dir, {}); },
  apply(e) {
    const p = this.pup(), k = e[0], foe = id => W.foes.find(f => f.nid === id && !f.dead);
    if (k === 'a') { const d = ACT.get(p, e[1]); if (!d || p.dead) return; this.put(p, e[3], e[4], e[5]); p.dashT = p.hurtT = p.stunT = p.downT = p.air = 0; p.flip = 0; start(p, d, nv(e[2], 0, 6, 0)); if (e[1][0] === 's' && p.tal.u === 'yue') p.mom = W.t + 4; }
    else if (k === 'd' || k === 'j') { if (p.dead) return; this.put(p, e[1], e[2], e[3]); p.act = null; p.hurtT = p.stunT = p.downT = 0; p.ctl = { mx: 0 }; if (k === 'd') { p.dashCd = 0; tryDash(p); } else { p.jumps = Math.max(0, Math.round(nv(e[4], 1, 2)) - 1); tryJump(p); } }
    else if (k === 'K') { if (!p.dead) this.fall(p, e[1] < 0 ? -1 : 1); }
    else if (k === 'H') { if (!p.dead) { hitText(p, Math.round(nv(e[1], 0, 1e9, 0)), 0, 0); ink(p.x, p.y + 46, 4, 180, e[2] < 0 ? -1 : 1); p.jit = .12; } }
    else if (this.host) return;
    else if (k === 's') { if (Number.isInteger(e[1]) && !foe(e[1]) && !this.dead.has(e[1])) this.born(e[1], e[2], e[3], e[4], e[5]); }
    else if (k === 'A') { const f = foe(e[1]); if (!f) return; const a = ACT.get(f, e[2]); if (!a) return; f.dir = e[3] < 0 ? -1 : 1; f.x = nv(e[4], -200, 1e5, f.x); f.hurtT = 0; start(f, a); f.act.sd = nv(e[5], 1, 2147483646, 1); const tx = nv(e[6], W.x0, W.x1, f.x); if (a.leap) f.act.tx = tx; if (a.warn) W.zones.push({ x: f.x + f.dir * a.warn / 2, w: a.warn / 2, t: .55, team: 1, kind: 'warn', src: f }); if (a.leap && f.D.boss) W.zones.push({ x: tx, w: 120, t: 1.27, team: 1, kind: 'warn', src: f }); }
    else if (k === 'w') { const f = foe(e[1]); if (f && f.D.fly) { f.sw = { t: 0, a: nv(e[2], -200, 1e5, f.x), b: nv(e[3], -200, 1e5, f.x) }; f.flash = .15; Snd.play('arrow'); } }
    else if (k === 'h') {
      const f = foe(e[1]); if (!f) return; const me = W.heroes[W.lead], d = Math.round(nv(e[2], 0, 1e9, 0)); f.hpShow = 2.5; hitText(f, d, e[3] ? 1 : 0, e[4] ? 1 : 0);
      if (e[5] === 1) { W.combo++; W.comboT = 2.2; W.maxCombo = Math.max(W.maxCombo, W.combo); if (e[7] && me.tal.flow) for (let i = 0; i < 4; i++) me.cds[i] = Math.max(0, me.cds[i] - me.tal.flow); }
    }
    else if (k === 'k') { const f = foe(e[1]); this.dead.add(e[1]); if (!f) return; const me = W.heroes[W.lead]; if (e[5] === 1 && me.tal.leech && !me.dead) me.hp = Math.min(me.mhp, me.hp + me.mhp * me.tal.leech); kill(f, e[2] < 0 ? -1 : 1, { up: nv(e[3], 0, 900, 0), kb: nv(e[4], -900, 900, 0) }); }
    else if (k === 'g') { const p = this.front(); regroup(W.heroes[W.lead], p.x); }
    else if (k === 'v' && W.state === 'play') { W.state = 'win'; W.auto = false; W.time = nv(e[1], 0, 1e5, W.time); W.downs = nv(e[2], 0, 999, W.downs); Snd.play('up'); banner('胜利', '#ffd34a'); after(2.2, () => UI.result(true)); }
    else if (k === 'l' && W.state === 'play') { W.state = 'lose'; after(1.3, () => UI.result(false)); }
  },
  put(p, dir, x, y) { p.dir = dir < 0 ? -1 : 1; p.x = nv(x, -200, 1e5, p.x); p.y = nv(y, 0, 2000, p.y); if (p.y < 1) p.y = 0; },
  // 跟着对方发来的位置走：自己照样演算动作，再慢慢贴过去
  pull(f, dt) {
    const s = f.ns; if (!s) return; const age = Math.min(.18, (performance.now() - s.t) / 1000), tx = s.x + s.vx * age, dx = tx - f.x; if (Math.abs(dx) > 170) f.x = tx; else f.x += dx * (1 - Math.exp(-dt * 11)); const dy = s.y - f.y;
    if (f.D.fly && !f.air) { if (!f.sw) f.y += dy * Math.min(1, dt * 8); } else if (Math.abs(dy) > 90) { f.y = s.y; f.vy = s.vy; } else if (s.y > 1 && f.y > 1) f.y += dy * Math.min(1, dt * 5);
  },
  follow(f, dt) { f.ctl = { mx: f.ns ? f.ns.mx : 0 }; if (f.ns) this.pull(f, dt); },
  foe(f, dt) {
    const s = f.ns; f.ctl = { mx: 0 }; if (f.D.fly && f.sw) { const q = f.sw; if (f.air || f.hurtT > 0 || f.stunT > 0) { f.sw = null; return; } q.t += dt; const u = q.t / .95; f.x = lerp(q.a, q.b, u); f.y = f.fy - Math.sin(Math.min(1, u) * Math.PI) * (f.fy - 26); f.vx = 0; f.dir = Math.sign(q.b - q.a) || 1; if (!q.h && strike(f, B4(26, 50, -26), { m: 1, kb: 110 })) q.h = 1; if (u >= 1) f.sw = null; return; }
    if (f.D.boss && f.hp < f.mhp * .5 && !f.p2) { f.p2 = 1; banner('狂暴', f.look.col); Snd.play('warn'); shake(12); flash(f.look.col, .4); } if (!s) return; if (!(f.act && f.act.d.leap)) this.pull(f, dt); if (!f.act) f.ctl = { mx: s.mx, back: s.back };
  },
  // ---------- 等人、退出、自己打完 ----------
  setHold(h) { if (this.hold === h) return; this.hold = h; this.holdUI(); },
  holdUI() {
    const e = $('nWait'), h = this.hold; e.hidden = !h; if (!h) return; const t = { lost: ['连接断了', '正在等队友连回来…'], away: ['队友切出去了', '等队友回到游戏，战斗先停着。'], left: ['队友离开了', '这一关还可以自己打完。'] }[h];
    e.innerHTML = `<div class="pn"><h2>${t[0]}</h2><p>${t[1]}</p><div class="row"><button class="btn" data-n="leave">退出</button><button class="btn hot" data-n="solo">自己打完</button></div></div>`;
  },
  solo() {
    if (!W.net) return; const m = W.heroes[W.lead]; this.leave(); W.net = 0; W.paused = 0; W.heroes = [m]; W.lead = 0; UI.lead = -1; for (const f of W.foes) { f.ns = null; f.cdT = Math.max(f.cdT || 0, .6); } if (m.dead) regroup(m, clamp(m.x, W.x0 + 60, W.x1 - 60) + 30); UI.buildTeam(); UI.syncLead();
  },
  menu() { if (this.hold) return; $('modal').hidden = false; $('box').innerHTML = `<h2 id="nMenu">联机中</h2><p>联机时战斗不会暂停。<br>队友倒下后，站到身边 3 秒可以救起来。</p><div class="row"><button class="btn" data-n="leave">退出房间</button><button class="btn" data-a="snd">${Snd.on ? '音效开' : '音效关'}</button>${Input.kb ? '<button class="btn" data-kb="open">键位</button>' : ''}<button class="btn hot" data-n="close">继续</button></div>`; },
  // ---------- 画面 ----------
  draw(c) {
    const m = W.heroes[W.lead], p = this.pup(), w = W.cam.vw / 2; c.textAlign = 'center';
    for (const f of [m, p]) if (f.dead) {
      const u = clamp((f.resc || 0) / 3, 0, 1), y = -34; c.save(); c.translate(f.x, 0); c.fillStyle = 'rgba(10,6,10,.78)'; c.beginPath(); c.arc(0, y, 19, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(0, y, 19, 0, TAU); c.stroke(); c.strokeStyle = '#6bf08e'; c.beginPath(); c.arc(0, y, 19, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke(); c.fillStyle = '#fff'; c.font = '20px "Ma Shan Zheng","Kaiti SC",serif'; c.textBaseline = 'middle'; c.fillText('救', 0, y + 1); c.textBaseline = 'alphabetic'; c.font = '700 11px sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; const s = f === m ? '等队友来救' : '站过来救队友'; c.strokeText(s, 0, y - 28); c.fillText(s, 0, y - 28); c.restore();
    }
    if (!p.dead && Math.abs(p.x - W.cam.x) < w - 10) { const y = -p.y - 104 * (p.look.h || 1) * p.s; c.font = '700 10px sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText('队友', p.x, y); c.fillStyle = '#fff'; c.fillText('队友', p.x, y); }
    else if (Math.abs(p.x - W.cam.x) >= w - 10) { const d = Math.sign(p.x - W.cam.x), x = W.cam.x + d * (w - 16 - (d > 0 ? SAFE.r : SAFE.l) / SC), y = -72; c.fillStyle = p.look.col; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + d * 9, y); c.lineTo(x - d * 5, y - 9); c.lineTo(x - d * 5, y + 9); c.closePath(); c.stroke(); c.fill(); c.font = '700 10px sans-serif'; c.fillStyle = '#fff'; c.lineWidth = 3; c.strokeText('队友', x - d * 6, y - 14); c.fillText('队友', x - d * 6, y - 14); }
  }
};
