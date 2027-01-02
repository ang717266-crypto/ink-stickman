// 基础工具：数学、音效、存档
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const $ = id => document.getElementById(id);

// ---------- 音效：全部用 WebAudio 实时合成 ----------
const Snd = {
  ac: null, on: true, noise: null, last: {}, beat: 0, next: 0, mood: 0, fight: false,
  init() {
    Bgm.tap(); if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      const ac = this.ac = new C();
      this.out = ac.createGain(); this.out.gain.value = this.on ? .5 : 0;
      const comp = ac.createDynamicsCompressor(); this.out.connect(comp); comp.connect(ac.destination);
      this.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ac = null; }
  },
  toggle() { this.on = !this.on; if (this.ac) this.out.gain.value = this.on ? .5 : 0; return this.on; },
  n(dur, f0, f1, vol, q = 1, type = 'bandpass', at = 0) {
    const ac = this.ac, t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0 * this.pt, t); f.frequency.exponentialRampToValueAtTime(f1 * this.pt, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * .5); s.stop(t + dur);
  },
  o(dur, f0, f1, vol, type = 'sine', at = 0) {
    const ac = this.ac, t = ac.currentTime + at, s = ac.createOscillator(), g = ac.createGain();
    s.type = type; s.frequency.setValueAtTime(f0 * this.pt, t); s.frequency.exponentialRampToValueAtTime(f1 * this.pt, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur);
  },
  pt: 1,
  play(k, pitch = 1) {
    if (!this.ac || !this.on) return;
    const now = this.ac.currentTime; if (now - (this.last[k] || 0) < .045) return; this.last[k] = now; this.pt = pitch * (.95 + Math.random() * .1);
    switch (k) {
      case 'slash': this.n(.16, 2600, 700, .35, 1.2); break;
      case 'heavy': this.n(.28, 1500, 260, .5, .9); break;
      case 'hit': this.n(.09, 1800, 300, .6, .7); this.o(.12, 190, 55, .6); break;
      case 'bighit': this.n(.2, 900, 120, .8, .6); this.o(.28, 130, 34, .95); break;
      // 命中声按武器分：刀是脆的割裂声，拳是闷响，箭是短促的扎入声；都垫一层低频
      case 'cut': this.n(.05, 5200, 2600, .5, 1.6); this.n(.14, 2400, 420, .5, .8, 'bandpass', .012); this.o(.1, 170, 60, .55); break;
      case 'cutbig': this.n(.07, 6000, 2200, .6, 1.2); this.n(.3, 1700, 150, .85, .6, 'bandpass', .015); this.o(.34, 125, 32, 1); this.o(.2, 1900, 1300, .07, 'triangle'); break;
      case 'thud': this.n(.06, 1300, 260, .8, .7); this.o(.13, 230, 52, .85); break;
      case 'thudbig': this.n(.16, 1000, 90, 1, .5); this.o(.32, 165, 30, 1); this.n(.05, 3400, 1500, .35, 1); break;
      case 'stick': this.n(.035, 3600, 1800, .55, 2); this.o(.09, 320, 90, .5); break;
      case 'slam': this.n(.3, 420, 50, .9, .5, 'lowpass'); this.o(.3, 100, 28, .9); break;
      case 'boom': this.n(.55, 700, 60, 1, .5, 'lowpass'); this.o(.6, 90, 26, 1); break;
      case 'arrow': this.n(.12, 4200, 1500, .3, 3); this.o(.07, 700, 260, .12, 'triangle'); break;
      case 'jump': this.n(.12, 500, 1100, .16, 1); break;
      case 'dash': this.n(.2, 900, 3200, .28, 1); break;
      case 'coin': this.o(.09, 1320, 1320, .12, 'square'); this.o(.16, 1980, 1980, .1, 'square', .06); break;
      case 'heal': this.o(.3, 520, 1040, .2); break;
      case 'block': this.o(.16, 1700, 1150, .22, 'triangle'); this.n(.05, 5000, 3000, .3, 4); break;
      case 'ult': this.o(.7, 70, 420, .4, 'sawtooth'); this.n(.7, 300, 5000, .35, 1.2); break;
      case 'ice': this.o(.3, 2400, 900, .14, 'triangle'); this.n(.25, 6000, 2400, .2, 5); break;
      case 'hurt': this.o(.16, 260, 90, .35, 'sawtooth'); break;
      case 'warn': this.o(.3, 440, 440, .22, 'sawtooth'); this.o(.3, 466, 466, .22, 'sawtooth'); break;
      case 'up': [523, 659, 784, 1046].forEach((f, i) => this.o(.25, f, f, .16, 'triangle', i * .07)); break;
      case 'lose': [392, 330, 262].forEach((f, i) => this.o(.5, f, f * .97, .2, 'triangle', i * .22)); break;
      case 'tap': this.n(.04, 1500, 900, .2, 2); break;
    }
    this.pt = 1;
  },
  // 五声音阶鼓点配乐，战斗时更密
  music() {
    if (!this.ac || !this.on || this.ac.state !== 'running') return;
    const t = this.ac.currentTime; if (this.next < t - .5) this.next = t + .05;
    while (this.next < t + .15) {
      const b = this.beat++ % 32, at = this.next - t, root = [110, 98, 82.4][this.mood % 3];
      const sc = [1, 1.2, 1.335, 1.5, 1.78, 2, 2.4, 2.67];
      if (this.fight) {
        if ([0, 3, 6, 8, 11, 14].includes(b % 16)) this.o(.22, 120, 42, .5, 'sine', at);
        if (b % 8 === 4) this.n(.13, 900, 300, .22, .8, 'bandpass', at);
        if (b % 2) this.n(.03, 7000, 6000, .05, 2, 'bandpass', at);
      } else if (b % 16 === 0) this.o(.5, 90, 40, .3, 'sine', at);
      if (b % 8 === 0) this.o(.7, root / 2, root / 2, .3, 'triangle', at);
      const mel = [0, , 3, , 4, , 3, 2, , 1, , 2, 0, , , , 5, , 4, , 3, , 4, , 2, , 1, , 0, , , ,][b];
      if (mel !== undefined && (this.fight || b % 4 === 0)) { const f = root * 2 * sc[mel]; this.o(.34, f, f, .09, 'triangle', at); this.o(.1, f * 2, f * 2, .035, 'square', at); }
      this.next += this.fight ? .125 : .2;
    }
  }
};

// ---------- 大厅音乐 ----------
// 歌单：加新歌就把 mp3 放进 audio/ 再加一行；没有 src 的是游戏原来的实时合成配乐
const SONGS = [{ n: '月下墨影', src: 'audio/yuexia.mp3' }, { n: '竹影清风', src: 'audio/zhuying.mp3' }, { n: '末日星域', src: 'audio/lobby.mp3' }, { n: '墨影鼓韵' }]; // 前两首和战斗曲由 tools/music.py 写谱合成
const BGM_MODE = { all: '列表循环', rand: '随机播放', one: '单曲循环' };
const Bgm = {
  i: 0, mode: 'all', bag: [], el: null, cur: -1, want: false, v: 0, wait: 0, t: 0, ok: false, arm: false, bad: {},
  load() {
    try { const q = JSON.parse(localStorage.getItem('ink-stickman-bgm') || '{}'); const k = SONGS.findIndex(s => s.n === q.n); if (k >= 0) this.i = k; /* 按歌名记，歌单改了也不会对错号 */ this.mode = BGM_MODE[q.mode] ? q.mode : q.one ? 'one' : 'all'; } catch (e) { }
    const a = this.el = new Audio(); a.preload = 'auto';
    a.addEventListener('ended', () => this.next(true));
    a.addEventListener('error', () => { if (this.cur < 0 || !a.getAttribute('src')) return; this.bad[this.cur] = true; const k = this.cur; this.cur = -1; if (k === this.i) { const L = this.list(); this.i = L.find(n => n > k) ?? L[0]; this.cue(); } UI.bgmBar(); });
    this.cue();
  },
  synth() { return !SONGS[this.i].src; },
  list() { return SONGS.map((s, n) => n).filter(n => !this.bad[n]); },
  // 先整首取回再播，循环不依赖服务器；直接双击打开网页时取不了，就改为直接引用
  cue() {
    const k = this.i, s = SONGS[k], a = this.el; this.t = 0; if (!s.src || this.bad[k]) return; if (this.cur === k) { a.currentTime = 0; return; }
    const use = u => { s.url = u; if (this.i !== k) return; this.cur = k; a.src = u; this.v = 0; this.wait = 0; };
    if (s.url) use(s.url); else if (location.protocol === 'file:') use(s.src); else fetch(s.src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => use(URL.createObjectURL(b))).catch(() => use(s.src));
  },
  pick(k) { if (this.bad[k] || !SONGS[k]) return; this.i = k; this.cue(); this.keep(); this.tap(); UI.bgmBar(); },
  // 自己放完时按循环方式走；玩家点“下一首”时，单曲循环也照样换歌
  next(auto) { const L = this.list(); this.pick(auto && this.mode === 'one' ? this.i : this.mode === 'rand' ? this.draw(L) : L[(L.indexOf(this.i) + 1) % L.length]); },
  // 随机：像洗牌一样，一轮里每首只放一次，也不会连着放同一首
  draw(L) {
    this.bag = this.bag.filter(k => k !== this.i && L.includes(k)); if (!this.bag.length) { this.bag = L.filter(k => k !== this.i); for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } }
    return this.bag.length ? this.bag.pop() : this.i;
  },
  setMode(m) { this.mode = m; this.bag = []; this.keep(); UI.bgmBar(); },
  keep() { try { localStorage.setItem('ink-stickman-bgm', JSON.stringify({ n: SONGS[this.i].n, mode: this.mode })); } catch (e) { } },
  // 浏览器只让点击触发出声：第一次点击时先静音放一下，之后自动换歌才不会被拦
  tap() {
    this.wait = 0; const a = this.el; if (!a || this.cur < 0 || this.arm || !a.paused) return; const go = this.want && !this.synth(); if (this.ok && !go) return;
    this.arm = true; a.muted = !go; const done = ok => { this.arm = false; this.ok = this.ok || ok; if (!(this.want && !this.synth())) a.pause(); a.muted = false; };
    const p = a.play(); if (p) p.then(() => done(true), () => done(false)); else done(true);
  },
  step(on, dt) {
    this.want = on; const a = this.el; if (!a) return;
    if (this.synth()) { if (on && Snd.ac && Snd.ac.state === 'running' && (this.t += dt) > 64) this.next(true); on = false; }
    if (this.arm) return; if (this.cur !== this.i) on = false;
    this.v = clamp(this.v + (on ? dt / 1.2 : -dt / .5), 0, 1);
    if (on && a.paused && (this.wait -= dt) <= 0) { this.wait = 2; const p = a.play(); if (p) p.catch(() => { }); }
    if (a.paused) this.v = 0; a.volume = this.v; if (!on && !a.paused && (this.v <= 0 || Math.abs(a.volume - this.v) > .01)) a.pause(); // iPhone 不让网页调音量，直接停
  },
  hush() { if (this.el) this.el.pause(); this.v = 0; this.wait = 0; }
};

// ---------- 战斗音乐 ----------
// 普通战斗按章节轮换两首，Boss 出场换成专用的一首。曲子首尾各多录了 0.1 秒，循环点避开 mp3 的空白，听不出接缝
// 取不到文件（比如直接双击打开网页）时，退回 Snd.music 的实时合成配乐
const FSONG = { pozhen: 32 * 240 / 138, zhuiying: 32 * 240 / 148, yingwang: 32 * 240 / 156 };
const Fm = {
  raw: {}, buf: {}, bad: {}, cur: '', node: null, g: null, v: 0,
  name: () => W.boss && !W.boss.dead ? 'yingwang' : ['pozhen', 'zhuiying'][(W.mode === 'endless' ? W.wave / 5 | 0 : Math.max(0, W.stage) >> 2) % 2],
  async load(k, dec) {
    if (this.bad[k] || this.buf[k] && this.buf[k] !== 1 || this.buf[k] === 1 && dec) return;
    try { if (!this.raw[k]) this.raw[k] = fetch(`audio/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); const a = await this.raw[k]; if (!dec || this.buf[k]) return; this.buf[k] = 1; this.buf[k] = await new Promise((ok, no) => { const p = Snd.ac.decodeAudioData(a.slice(0), ok, no); if (p && p.catch) p.catch(no); }); } catch (e) { this.bad[k] = 1; delete this.buf[k]; delete this.raw[k]; }
  },
  stop(d = .5) { if (!this.node) return; const t = Snd.ac.currentTime, g = this.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(this.v, t); g.linearRampToValueAtTime(0, t + d); this.node.stop(t + d + .05); this.node = null; this.cur = ''; this.v = 0; },
  // 每帧调用。on 是不是在战斗画面，low 是暂停或结算时小声放。返回 true 表示要用实时合成顶上
  step(on, low, dt) {
    const ac = Snd.ac; if (!ac || ac.state !== 'running') return false; if (!on || !Snd.on || document.hidden) { this.stop(on ? .08 : .6); return false; }
    const k = this.name(); if (this.bad[k]) { this.stop(); return true; }
    if (this.cur !== k) { const b = this.buf[k]; if (!b) this.load(k, 1); else if (b !== 1) { this.stop(.35); const s = this.node = ac.createBufferSource(), g = this.g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + FSONG[k]; g.gain.value = 0; s.connect(g); g.connect(ac.destination); s.start(0, .1); this.cur = k; for (const q in this.buf) if (q !== k && q !== 'yingwang' && this.buf[q] !== 1) delete this.buf[q]; /* 解开的曲子占内存，只留正在用的和 Boss 的 */ if (k !== 'yingwang') this.load('yingwang', 1); } }
    if (this.node) { const to = low ? .12 : .38; this.v += clamp(to - this.v, -dt * .8, dt * .5); this.g.gain.setTargetAtTime(this.v, ac.currentTime, .02); } return false;
  }
};

// ---------- 存档（只存在这台设备的浏览器里） ----------
let KEY = 'ink-stickman-save-v1'; // 登录后换成账号自己的那份，见 account.js
const PADS = ['pad', 'atk', 'jump', 'dash', 's0', 's1', 's2', 's3'], KSIZE = [.6, 1.8]; // 手机按键：位置按屏幕比例存，横竖屏各一份
// 技能每升一级，伤害在上一级的基础上再加：2~4 级各 3%，5~7 级各 4%，8~10 级各 5%，满级合计约 42%
const SKMAX = 10, skUp = l => l < 2 ? 0 : l < 5 ? 3 : l < 8 ? 4 : 5, skMul = l => { let m = 1; for (let i = 2; i <= l; i++) m *= 1 + skUp(i) / 100; return m; };
const Save = {
  d: null,
  fresh: () => ({ stars: {}, coins: 0, lv: 1, xp: 0, sk: {}, team: ['yue', 'yu'], gear: { wp: null, ar: null, ch: null }, endless: 0, tut: false, skin: {}, tal: {}, bag: [], keys: {} }),
  load() { const f = this.fresh(); try { this.d = Object.assign(f, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { this.d = f; } try { Gear.fix(this.d); } catch (e) { } const s = this.d.skin; if (s && (s.chen === 'xuan' || s.chen === 'jin')) { if (!s.sheng) s.sheng = s.chen; delete s.chen; } /* 这两款移给凌霄了，穿着的跟过去 */ },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } Acc.touch(); },
  // 存档码：INK1.内容.校验。钻石、碎片、保底、抽奖记录和皮肤在 Wal 里，不进存档码
  sum: s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); },
  pack() { const s = btoa(unescape(encodeURIComponent(JSON.stringify({ ...this.d, skin: undefined })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'INK1.' + s + '.' + this.sum(s); },
  // 只接受认识的字段和合理的数值，坏码不会弄坏游戏
  unpack(t) {
    const m = String(t).replace(/\s+/g, '').match(/INK1\.([\w-]+)\.(\w+)/); if (!m || this.sum(m[1]) !== m[2]) return null; let q; try { q = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } if (!q || typeof q !== 'object') return null;
    const d = this.fresh(), n = (v, a, b) => Number.isFinite(v) ? clamp(Math.round(v), a, b) : a, H = HORDER;
    for (let i = 0; i < STAGE.length; i++) { const v = n((q.stars || {})[i], 0, 3); if (v) d.stars[i] = v; } d.coins = n(q.coins, 0, BIG); d.lv = n(q.lv, 1, LVMAX); d.xp = n(q.xp, 0, 9999999); d.endless = n(q.endless, 0, 9999); d.tut = q.tut === 2 ? 2 : !!q.tut; d.auto = !!q.auto;
    for (const h of H) if (Array.isArray((q.sk || {})[h])) d.sk[h] = [0, 1, 2, 3].map(i => n(q.sk[h][i], 1, 10));
    for (const h of H) { const a = Tal.clean(h, (q.tal || {})[h], d.lv); if (a) d.tal[h] = a; }
    if (Array.isArray(q.team)) { const t = [...new Set(q.team.filter(h => H.includes(h)))].slice(0, 3); if (t.length) d.team = t; }
    { const a = KB.clean(q.kb); if (a) d.kb = a; }
    for (const o of ['p', 'l']) for (const k of PADS) { const v = ((q.keys || {})[o] || {})[k]; if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) (d.keys[o] = d.keys[o] || {})[k] = [clamp(v[0], 0, 1), clamp(v[1], 0, 1), clamp(v[2], ...KSIZE)]; }
    { const x = Gear.fix({ gear: { ...q.gear }, bag: Array.isArray(q.bag) ? q.bag.slice(0, 36) : [], coins: 0 }); d.coins += x.coins; } // 六部位那一版的存档码
    for (const s in SLOT) { const g = (q.gear || {})[s]; if (g) d.gear[s] = Gear.clean(g, s); }
    if (Array.isArray(q.bag)) d.bag = q.bag.slice(0, 36).map(g => g && Gear.clean({ ...g, e: 0 }, g.s)).filter(Boolean);
    return d;
  },
  sk(h, i) { return (this.d.sk[h] || [1, 1, 1, 1])[i]; }
};
