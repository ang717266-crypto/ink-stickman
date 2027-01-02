// 账号和云存档。没登录就是游客，进度只在本机；登录后每个账号在本机有自己的一份，再和云端对版本号
// 注册走 supabase/functions/register，登录和存档直接用 Supabase 的接口。这里只有公开密钥，每个账号只能读写自己那一行
const ACC_T = {
  zh: { html: 'zh-CN', login: '账号登录', reg: '注册账号', name: '用户名', pw: '密码', pw2: '确认密码', nameP: '请输入用户名', namePR: '2 到 12 个字', pwP: '请输入密码', pwPR: '至少 8 位', pw2P: '再输入一次密码', go: '登录', goR: '注册并进入', toReg: '注册账号', back: '返回登录', guest: '游客试玩', note: '游客进度仅保存在本设备', carry: '把本机现有的进度带进这个账号', forget: '没有绑定邮箱，密码忘了找不回来，请记好。', show: '显示密码', hide: '隐藏密码', snd: '声音', lang: '语言', busy: '请稍等…', sync: '正在同步进度…',
    e_name: '用户名要 2 到 12 个字，只能用中文、字母、数字和下划线。', e_pw: '密码至少 8 位。', e_long: '密码太长了，请短一点。', e_pw2: '两次输入的密码不一样。', e_wrong: '用户名或密码不对。', e_taken: '这个用户名已经有人用了，换一个试试。', e_slow: '操作太频繁了，过一会儿再试。', e_net: '连不上账号服务器，检查网络后再试，也可以先用游客玩。', e_err: '服务器出了点问题，稍后再试。', e_old: '登录已过期，请重新登录。没同步的进度还在这台设备里。', e_here: '这个页面连不上账号服务器，请到正式网址登录，这里可以用游客玩。' },
  en: { html: 'en', login: 'Sign In', reg: 'Create Account', name: 'Username', pw: 'Password', pw2: 'Confirm password', nameP: 'Enter username', namePR: '2–12 characters', pwP: 'Enter password', pwPR: '8+ characters', pw2P: 'Enter it again', go: 'Sign In', goR: 'Create & Play', toReg: 'Create Account', back: 'Back to sign in', guest: 'Play as Guest', note: 'Guest progress is saved on this device only', carry: 'Bring this device\'s progress into the account', forget: 'No email is linked, so a lost password can\'t be recovered.', show: 'Show password', hide: 'Hide password', snd: 'Sound', lang: 'Language', busy: 'Please wait…', sync: 'Syncing progress…',
    e_name: 'Use 2–12 letters, digits, underscores or Chinese characters.', e_pw: 'Password needs at least 8 characters.', e_long: 'That password is too long.', e_pw2: 'The two passwords don\'t match.', e_wrong: 'Wrong username or password.', e_taken: 'That username is taken. Try another.', e_slow: 'Too many attempts. Try again later.', e_net: 'Can\'t reach the account server. Check your connection, or play as a guest.', e_err: 'Server error. Try again later.', e_old: 'Your session expired. Sign in again; unsynced progress is still on this device.', e_here: 'Accounts don\'t work on this page. Use the official site, or play as a guest here.' }
};
const Acc = {
  K0: KEY, W0: WKEY, s: null, open: 0, mode: 'login', lang: 'zh', bad: 0, tm: 0, late: 0, st: '', after: null,
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, put(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } },
  obj(k) { try { const o = JSON.parse(this.get(k)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } },
  t(k) { return ACC_T[this.lang][k]; },
  // 每个账号一份本机存档，游客用原来的名字，老玩家的进度原地不动
  slot(u) { KEY = this.K0 + (u ? ':' + u : ''); WKEY = this.W0 + (u ? ':' + u : ''); }, mk(u = this.s.id) { return 'ink-stickman-sync:' + u; }, meta() { return { rev: 0, n: 0, ...this.obj(this.mk()) }; }, setMeta(m) { this.put(this.mk(), JSON.stringify(m)); },
  keep() { this.put('ink-stickman-account', this.s && JSON.stringify(this.s)); },
  boot() { this.lang = this.get('ink-stickman-lang') === 'en' ? 'en' : 'zh'; const s = this.obj('ink-stickman-account'); if (s && typeof s.id === 'string' && /^[0-9a-f-]{36}$/.test(s.id) && s.rt && Net.ready()) { this.s = s; this.slot(s.id); } },
  // ---------- 网络 ----------
  async api(m, p, body, tok, o = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), o.ms || 12000);
    try { const r = await fetch(NET_URL + p, { method: m, signal: c.signal, keepalive: !!o.last, headers: { apikey: NET_KEY, 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}), ...(o.rep ? { prefer: 'return=representation' } : {}) }, body: body ? JSON.stringify(body) : undefined }); let d = null; try { d = await r.json(); } catch (e) { } return { st: r.status, d }; } catch (e) { return { st: 0, d: null }; } finally { clearTimeout(t); }
  },
  norm: n => String(n).normalize('NFKC').trim(),
  // 和注册函数里的算法必须一致：用户名变成一个不能收信的内部地址
  async mail(n) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ink-stickman-user:' + n.toLowerCase())); return [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('').slice(0, 40) + '@players.ink-stickman.example'; },
  hold(d, name) { this.s = { id: d.user.id, name: String(name || d.user.user_metadata && d.user.user_metadata.name || '').slice(0, 12), at: d.access_token, rt: d.refresh_token, ex: Date.now() + (d.expires_in || 3600) * 1000 }; this.bad = 0; this.keep(); },
  // 拿一个没过期的凭证。别的标签页可能刚换过，先读最新的
  async token() {
    if (!this.s || this.bad) return ''; const q = this.obj('ink-stickman-account'); if (q && q.id === this.s.id && q.ex > this.s.ex) this.s = q; if (this.s.ex - Date.now() > 60000) return this.s.at;
    return this.tk = this.tk || (async () => { const s = this.s, r = await this.api('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: s.rt }); this.tk = null; if (this.s !== s) return ''; if (r.st === 200 && r.d && r.d.user) { this.hold(r.d, s.name); return this.s.at; } if (r.st >= 400 && r.st < 500 && r.st !== 429) { this.bad = 1; this.st = 'old'; } return ''; })();
  },
  // ---------- 同步 ----------
  data() { return { save: this.obj(KEY) || {}, wallet: this.obj(WKEY) || {} }; },
  touch() { if (!this.s) return; const m = this.meta(); m.n++; this.setMeta(m); this.st = this.bad ? 'old' : 'wait'; clearTimeout(this.tm); this.tm = setTimeout(() => this.sync(), 3000); },
  home() { if (this.late && this.s) { this.late = 0; this.sync(); } },
  sync() { clearTimeout(this.tm); return this.run = this.run || this.sync1().catch(() => 'net').then(r => { this.run = null; this.st = r; if (r === 'net' && this.s) this.tm = setTimeout(() => this.sync(), 30000); else if (r === 'ok' && this.s && this.meta().n) this.tm = setTimeout(() => this.sync(), 3000); return r; }); },
  async sync1() {
    const s = this.s; if (!s) return ''; const tok = await this.token(); if (!tok) return this.bad ? 'old' : 'net'; const same = () => this.s && this.s.id === s.id, P = '/rest/v1/saves?user_id=eq.' + s.id;
    let m = this.meta(); if (m.rev && m.n && !this.look) { const n = m.n, r = await this.api('PATCH', P + '&rev=eq.' + m.rev, this.data(), tok, { rep: 1 }); if (!same()) return ''; if (r.st === 200 && r.d && r.d[0]) return this.done(r.d[0].rev, n); if (r.st !== 200) return this.err(r); }
    const r = await this.api('GET', P + '&select=save,wallet,rev,updated_at', null, tok); if (!same()) return ''; if (r.st !== 200 || !Array.isArray(r.d)) return this.err(r); const row = r.d[0]; m = this.meta();
    if (!row) { const n = m.n, q = await this.api('POST', '/rest/v1/saves', { user_id: s.id, ...this.data() }, tok, { rep: 1 }); if (!same()) return ''; return q.st === 201 && q.d && q.d[0] ? this.done(q.d[0].rev, n) : this.err(q); }
    if (row.rev === m.rev) { this.look = 0; return m.n ? 'wait' : 'ok'; }
    if (!this.open && $('home').hidden) { this.late = 1; return 'wait'; } // 打到一半不换存档，回大厅再处理
    if (!m.n || !this.get(KEY)) { this.take(row); return 'ok'; }
    return this.clash(row);
  },
  err(r) { if (r.st === 401) this.s.ex = 0; return 'net'; },
  done(rev, n) { const m = this.meta(); this.setMeta({ rev, n: Math.max(0, m.n - n) }); this.look = 0; return 'ok'; },
  take(row) { this.put(KEY, JSON.stringify(row.save)); this.put(WKEY, JSON.stringify(row.wallet)); this.setMeta({ rev: row.rev, n: 0 }); this.look = 0; this.fresh(); },
  // 换了一份存档：重新读进来，大厅重画
  fresh() { TRY = null; Save.load(); Wal.d = null; Wal.load(); UI.ch = Math.min(CHAP.length - 1, nextStage() >> 2); UI.sel = undefined; $('pick').innerHTML = ''; UI.home(); },
  // 两台设备各自玩过：让玩家选，没选中的那份在本机留底
  clash(row) {
    const sum = (q, w) => `队伍 ${+q.lv || 1} 级，已通 ${Object.keys(q.stars || {}).length} 关<br>钻石 ${short(+w.dia || 0)}，金币 ${short(+q.coins || 0)}`, L = this.data(); this.show(false); clearTimeout(this.tm); return new Promise(ok => { this.pickD = v => { const m = this.meta(); this.pickD = null; $('modal').hidden = true; if (v === 'cloud') { this.put(KEY + ':bak', JSON.stringify(L)); this.take(row); ok('ok'); } else { this.put(KEY + ':bak', JSON.stringify({ save: row.save, wallet: row.wallet })); this.setMeta({ rev: row.rev, n: m.n }); ok('wait'); setTimeout(() => this.sync(), 0); } UI.home(); this.enter(); };
      $('modal').hidden = false; $('box').innerHTML = `<h2>选一份进度</h2><p>这个账号在别的设备上也玩过，两边的进度不一样。选中的会留下来，另一份会被盖掉。</p><div class="pk2"><button class="btn" data-acc="cloud"><b>用云端的</b><small>${sum(row.save, row.wallet)}<br>${new Date(row.updated_at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 存的</small></button><button class="btn" data-acc="local"><b>用这台设备的</b><small>${sum(L.save, L.wallet)}</small></button></div>`; });
  },
  // 切到后台或关页面前，把没传的赶紧传掉
  flush() { if (!this.s || this.bad || this.run || this.s.ex < Date.now()) return; const m = this.meta(), d = this.data(); if (!m.n || !m.rev || JSON.stringify(d).length > 50000) return; const s = this.s, n = m.n; clearTimeout(this.tm); this.run = this.api('PATCH', `/rest/v1/saves?user_id=eq.${s.id}&rev=eq.${m.rev}`, d, s.at, { rep: 1, last: 1 }).then(r => { this.run = null; if (this.s && this.s.id === s.id && r.st === 200 && r.d && r.d[0]) this.st = this.done(r.d[0].rev, n); else this.tm = setTimeout(() => this.sync(), 1000); }); },
  // ---------- 登录页 ----------
  played() { const q = this.obj(this.K0), w = this.obj(this.W0); return !!(q && (Object.keys(q.stars || {}).length || q.coins || q.lv > 1) || w && (w.dia || (w.own || []).length)); },
  canCarry() { return this.played() && !this.get('ink-stickman-bound'); },
  // 开游戏：登录过就先同步再进大厅；游客每次都从登录页进。点联机邀请进来的老游客直接进房间
  async start(room) {
    this.after = room || null; if (this.s) { this.show(true, 'sync'); this.look = 1; const r = await Promise.race([this.sync(), new Promise(k => setTimeout(k, 6000, 'net'))]); if (this.pickD) return; if (r === 'old') return this.relog(); return this.enter(); }
    if (location.hash === '#guest' || room && this.get('ink-stickman-guest')) return this.enter(); this.show(true, 'login');
  },
  relog() { const n = this.s ? this.s.name : ''; this.s = null; this.keep(); this.slot(''); this.show(true, 'login'); $('lgN').value = n; this.say('e_old', 1); },
  enter() { this.show(false); const f = this.after; this.after = null; if (f) f(); },
  show(on, mode) { this.open = on ? 1 : 0; $('login').hidden = !on; if (on) { this.mode = mode || 'login'; this.draw(); } },
  say(k, bad) { const m = $('lgM'); m.textContent = k ? this.t(k) : ''; m.className = bad ? 'bad' : ''; },
  draw() {
    const r = this.mode === 'reg', y = this.mode === 'sync', T = k => this.t(k), set = (id, v) => { $(id).textContent = v; }; $('login').className = 'scr ' + this.mode + ' ' + this.lang; $('login').lang = T('html');
    set('lgT', r ? T('reg') : T('login')); set('lgNL', T('name')); set('lgPL', T('pw')); set('lgQL', T('pw2')); $('lgN').placeholder = T(r ? 'namePR' : 'nameP'); $('lgP').placeholder = T(r ? 'pwPR' : 'pwP'); $('lgQ').placeholder = T('pw2P'); $('lgP').autocomplete = r ? 'new-password' : 'current-password'; $('lgQr').hidden = !r; $('lgCr').hidden = !r || !this.canCarry(); set('lgCT', T('carry')); $('lgF').hidden = !r; set('lgF', T('forget')); set('lgGo', r ? T('goR') : T('go')); set('lgR', r ? T('back') : T('toReg')); set('lgG', T('guest')); set('lgI', T('note')); $('lgL').value = this.lang; $('lgL').setAttribute('aria-label', T('lang')); this.eye(); this.snd(); $('lgForm').inert = y; this.say(y ? 'sync' : '');
  },
  eye() { const h = $('lgP').type === 'password', b = $('lgE'); b.classList.toggle('on', !h); b.setAttribute('aria-label', this.t(h ? 'show' : 'hide')); b.setAttribute('aria-pressed', !h); }, snd() { const b = $('lgS'); b.classList.toggle('mute', !Snd.on); b.setAttribute('aria-label', this.t('snd')); b.setAttribute('aria-pressed', Snd.on); },
  act(v) {
    if (v === 'cloud' || v === 'local') return this.pickD && this.pickD(v); if (v === 'out') return this.out(); if (v === 'in') { $('modal').hidden = true; return this.show(true, 'login'); } if (v === 'now') { this.look = 1; return this.sync().then(() => { if (!$('modal').hidden && $('accS')) $('accS').textContent = this.state(); }); }
    if (v === 'snd') { Snd.toggle(); UI.sndIcon(); return this.snd(); } if (v === 'eye') { const t = $('lgP').type === 'password' ? 'text' : 'password'; $('lgP').type = $('lgQ').type = t; return this.eye(); } if (this.wait) return;
    if (v === 'swap') { this.mode = this.mode === 'reg' ? 'login' : 'reg'; $('lgP').value = $('lgQ').value = ''; $('lgP').type = $('lgQ').type = 'password'; this.draw(); if (Input.kb) $('lgN').focus(); } if (v === 'guest') { if (this.s) return; this.put('ink-stickman-guest', '1'); this.slot(''); this.fresh(); this.enter(); }
  },
  async submit() {
    if (this.wait || this.mode === 'sync') return; const r = this.mode === 'reg', name = this.norm($('lgN').value), pw = $('lgP').value; if (!Net.ready()) return this.say('e_here', 1);
    if (!/^[\p{Script=Han}A-Za-z0-9_]{2,12}$/u.test(name)) { this.say('e_name', 1); return $('lgN').focus(); } if (pw.length < 8) { this.say('e_pw', 1); return $('lgP').focus(); } if (new TextEncoder().encode(pw).length > 72) return this.say('e_long', 1); if (r && pw !== $('lgQ').value) { this.say('e_pw2', 1); return $('lgQ').focus(); }
    this.wait = 1; $('lgGo').disabled = true; this.say('busy'); let e = 'e_err'; try { e = await this.sign(r, name, pw); } catch (_) { } this.wait = 0; $('lgGo').disabled = false; if (e) return this.say(e, 1); $('lgP').value = $('lgQ').value = ''; if (document.activeElement) document.activeElement.blur(); if (!this.pickD) this.enter();
  },
  async sign(reg, name, pw) {
    const mail = await this.mail(name); if (reg) { const carry = this.canCarry() && $('lgC').checked, q = await this.api('POST', '/functions/v1/register', { name, password: pw }); if (q.st !== 200) return { 0: 'e_net', 409: 'e_taken', 429: 'e_slow', 400: q.d && q.d.r === 'name' ? 'e_name' : 'e_pw' }[q.st] || 'e_err'; if (carry) this.put('ink-stickman-carry', mail); }
    const r = await this.api('POST', '/auth/v1/token?grant_type=password', { email: mail, password: pw }); if (r.st !== 200 || !r.d || !r.d.user) return { 0: 'e_net', 400: 'e_wrong', 429: 'e_slow' }[r.st] || 'e_err';
    this.hold(r.d); const id = this.s.id; this.slot(id); this.st = ''; if (this.get('ink-stickman-carry') === mail) { if (!this.get(KEY) && !this.get('ink-stickman-bound')) { for (const [a, b] of [[this.K0, KEY], [this.W0, WKEY]]) if (this.get(a)) this.put(b, this.get(a)); this.put('ink-stickman-bound', id); } this.put('ink-stickman-carry', null); } // 本机进度只带一次，游客那份原样留着
    const local = !!this.get(KEY); this.look = 1; this.say('sync'); const s = await this.sync(); if (s === 'net' && !local) { this.s = null; this.keep(); this.slot(''); return 'e_net'; } /* 没拿到云端进度就不能让人从零开始玩 */ if (!this.pickD) this.fresh(); return '';
  },
  state() { return { ok: '进度已同步到云端', wait: '正在同步…', net: '暂时连不上服务器，进度先存在本机，连上后自动同步', old: '登录已过期，退出后重新登录就能接着同步' }[this.st] || '正在同步…'; },
  // 存档面板最上面那一条
  bar() { return !Net.ready() ? '' : this.s ? `<div class="accb"><span><b>${esc(this.s.name)}</b><small id="accS">${this.state()}</small></span><button class="btn" data-acc="now">同步</button><button class="btn" data-acc="out">退出登录</button></div>` : `<div class="accb"><span><b>游客</b><small>进度只在这台设备，登录后可以换设备接着玩</small></span><button class="btn hot" data-acc="in">登录 / 注册</button></div>`; },
  async out() {
    if (this.leaving || !this.s) return; this.leaving = 1; const e = $('accS'); if (e) e.textContent = '正在退出…'; const s = this.s; await Promise.race([this.sync(), new Promise(k => setTimeout(k, 5000))]); this.leaving = 0; if (this.pickD || this.s !== s && (!this.s || this.s.id !== s.id)) return;
    const m = this.meta(), tok = this.s.at; if (!m.n && m.rev) for (const k of [KEY, WKEY, KEY + ':bak', this.mk()]) this.put(k, null); /* 全传上去了才清本机这份；没传完的留着，下次登录再传 */ if (!this.bad) this.api('POST', '/auth/v1/logout?scope=local', {}, tok); clearTimeout(this.tm); this.s = null; this.bad = 0; this.st = ''; this.keep(); this.slot(''); $('modal').hidden = true; this.fresh(); this.show(true, 'login');
  },
  bind() {
    $('lgForm').addEventListener('submit', e => { e.preventDefault(); this.submit(); }); $('lgL').addEventListener('change', e => { this.lang = e.target.value === 'en' ? 'en' : 'zh'; this.put('ink-stickman-lang', this.lang); this.draw(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); else if (this.s && W.mode === 'home' && !this.open && $('modal').hidden) { this.look = 1; this.sync(); } }); addEventListener('online', () => this.sync());
  }
};
