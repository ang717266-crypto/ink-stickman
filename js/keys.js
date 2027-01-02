// 电脑键位：每个动作最多三个键，键盘和鼠标都能设。改了立刻生效，存进存档
const KBA = [ // 动作、名字、默认键
  ['l', '左移', ['KeyA', 'ArrowLeft', '']], ['r', '右移', ['KeyD', 'ArrowRight', '']], ['jump', '跳跃', ['KeyK', 'Space', 'KeyW']], ['atk', '普攻', ['KeyJ', 'Mouse0', '']], ['dash', '闪避', ['KeyL', 'Mouse2', 'ShiftLeft']],
  ['s0', '技能一', ['KeyU', 'KeyQ', '']], ['s1', '技能二', ['KeyI', 'KeyE', '']], ['s2', '技能三', ['KeyO', 'KeyR', '']], ['s3', '大招', ['KeyP', 'KeyF', '']],
  ['w0', '换第一人', ['Digit1', '', '']], ['w1', '换第二人', ['Digit2', '', '']], ['w2', '换第三人', ['Digit3', '', '']], ['auto', '自动 / 慢放', ['KeyT', '', '']],
  ['th', '训练：满血', ['KeyH', '', '']], ['tz', '训练：清零', ['KeyC', '', '']], ['tr', '训练：重置', ['KeyB', '', '']]];
const KBOK = /^(Key[A-Z]|Digit\d|Numpad\w+|Arrow(Left|Right|Up|Down)|Shift(Left|Right)|Mouse[0-4]|Space|Enter|CapsLock|Semicolon|Quote|Comma|Period|Slash|Backslash|IntlBackslash|BracketLeft|BracketRight|Minus|Equal|Backquote|Insert|Home|End|PageUp|PageDown)$/;
const KBN = { Space: '空格', Enter: '回车', CapsLock: '大写锁定', ShiftLeft: '左 Shift', ShiftRight: '右 Shift', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Mouse0: '鼠标左键', Mouse1: '鼠标中键', Mouse2: '鼠标右键', Mouse3: '鼠标侧键 1', Mouse4: '鼠标侧键 2', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', IntlBackslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', NumpadAdd: '小键盘 +', NumpadSubtract: '小键盘 -', NumpadMultiply: '小键盘 *', NumpadDivide: '小键盘 /', NumpadDecimal: '小键盘 .', NumpadEnter: '小键盘回车' };
const keyName = c => KBN[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, '小键盘 ');
const KB = {
  col: 0, wait: null, msg: '', from: '', src: 0,
  fresh: () => Object.fromEntries(KBA.map(([k, , d]) => [k, d.slice()])),
  // 存档里的键位：不认识的键、重复的键都去掉；一个动作全空了就补回还没被占用的默认键
  clean(q) {
    if (!q || typeof q !== 'object') return null; const d = {}, seen = new Set(); for (const [k] of KBA) d[k] = [0, 1, 2].map(i => { const c = Array.isArray(q[k]) ? q[k][i] : ''; return typeof c === 'string' && KBOK.test(c) && !seen.has(c) ? (seen.add(c), c) : ''; });
    for (const [k, , D] of KBA) if (!d[k].some(Boolean)) D.forEach((c, i) => { if (c && !seen.has(c)) { d[k][i] = c; seen.add(c); } }); return d;
  },
  get() { if (this.src !== Save.d.kb || !this.cur) { this.src = Save.d.kb; this.cur = this.clean(this.src) || this.fresh(); this.map = {}; for (const [k] of KBA) this.cur[k].forEach((c, i) => { if (c) this.map[c] = [k, i]; }); } return this.cur; },
  of(code) { this.get(); const m = this.map[code]; return m ? m[0] : code === 'ArrowUp' ? 'jump' : ''; },
  any(k) { return this.get()[k].some(c => c && Input.keys[c]); },
  // 提示里用的键名：跟着玩家刚用过的那一套显示
  name(k) { const a = this.get()[k], c = a[this.col] || a.find(Boolean); return c ? keyName(c) : '未设置'; },
  all: k => { const a = KB.get()[k].filter(Boolean); return a.length ? a.map(keyName).join(' / ') : '未设置'; },
  label() { for (const [q, k] of [['#atk', 'atk'], ['#jump', 'jump'], ['#dash', 'dash'], ...[0, 1, 2, 3].map(i => [`.sk[data-i="${i}"]`, 's' + i])]) { const e = document.querySelector(q), n = this.name(k).replace('鼠标', ''); if (e.dataset.k !== n) e.dataset.k = n; } },
  help() { const a = KB.all; return `<span class="khp">${[['移动', a('l') + '　' + a('r')], ['普攻', a('atk')], ['跳跃', a('jump')], ['闪避', a('dash')], ...[0, 1, 2].map(i => ['技能' + '一二三'[i], a('s' + i)]), ['大招', a('s3')], ['换人', ['w0', 'w1', 'w2'].map(k => KB.name(k)).join('　')], [W.tr ? '慢放' : '自动', a('auto')]].map(([n, v]) => `<i>${n}</i><b>${v}</b>`).join('')}</span>`; },
  // 左右同时按住时，听后按下的那个
  axis(k) { if (k === 'l' || k === 'r') this.last = k; const l = this.any('l'), r = this.any('r'); Input.mx = l && r ? (this.last === 'l' ? -1 : 1) : r ? 1 : l ? -1 : 0; },
  down(code) {
    const k = this.of(code); Input.keys[code] = 1; if (!k) { if (W.tr && /^Digit[1-9]$/.test(code)) UI.trainPick(HORDER[+code[5] - 1]); return false; }
    const i = (this.map[code] || [0, 0])[1]; if (/^(s\d|atk|dash|jump)$/.test(k) && i < 2 && i !== this.col) { this.col = i; this.label(); }
    if (k === 'l' || k === 'r') this.axis(k); else if (k[0] === 'w') { if (W.tr) UI.trainPick(HORDER[+k[1]]); else switchTo(+k[1]); } else if (k === 'auto') W.tr ? UI.trainSlow() : UI.toggleAuto(); else if (k[0] === 't') { if (W.tr) UI.trainDo({ th: 'heal', tz: 'zero', tr: 'all' }[k]); } else Input.press(k); return true;
  },
  up(code) { Input.keys[code] = 0; const k = this.of(code); if (k === 'l' || k === 'r') this.axis(); if (k === 'atk' && !this.any('atk')) Input.atk = 0; },
  // ---------- 设置面板 ----------
  open(from) { this.from = from; this.wait = null; this.msg = ''; if (from === 'play') W.paused = 1; $('modal').hidden = false; $('box').scrollTop = 0; this.draw(); },
  draw() {
    const d = this.get(), w = this.wait, top = $('kbL') ? $('kbL').scrollTop : 0;
    $('box').innerHTML = `<div id="kbBox"><h2>键位设置</h2><p class="atip">点一个格子，再按你想用的键，鼠标按键也可以。改了马上生效。</p><div id="kbL">${KBA.map(([k, n]) => `<div class="kr${d[k].some(Boolean) ? '' : ' no'}"><span>${n}</span>${d[k].map((c, i) => `<button data-kb="${k}:${i}" class="${w && w[0] === k && w[1] === i ? 'wt' : c ? '' : 'nil'}" aria-label="${n}，第 ${i + 1} 个键，${c ? keyName(c) : '空'}">${w && w[0] === k && w[1] === i ? '请按键' : c ? keyName(c) : '＋'}</button>`).join('')}</div>`).join('')}</div>
<p id="kbM" role="status">${this.msg || (w ? '按 Esc 取消，按 Delete 清空这一格' : 'Esc 固定是暂停。连按 5 次 Shift 会弹出 Windows 的粘滞键提示，介意的话把闪避换成别的键')}</p><div class="row"><button class="btn" data-kb="reset">恢复默认</button><button class="btn hot" data-kb="done">完成</button></div></div>`; $('kbL').scrollTop = top;
  },
  act(v) {
    if (v === 'open') return this.open(W.net ? 'net' : W.mode === 'home' ? 'home' : 'play'); if (v === 'reset') { this.wait = null; delete Save.d.kb; Save.save(); this.msg = '已恢复默认键位'; this.label(); return this.draw(); }
    if (v === 'done') return this.close(); if (this.skip) { this.skip = 0; return; } const [k, i] = v.split(':'); this.wait = [k, +i]; this.msg = ''; this.draw();
  },
  close() { this.wait = null; $('modal').hidden = true; if (this.from === 'play') { UI.pause(); } },
  // 新键如果已经用在别处，就和那一格对调，不会有两个动作抢同一个键
  set(code) {
    const [k, i] = this.wait, d = this.clean(this.get()), old = d[k][i], nm = a => KBA.find(q => q[0] === a)[1]; this.msg = '';
    if (code === 'Delete' || code === 'Backspace') { if (d[k].filter(Boolean).length < 2 && old) { this.msg = `${nm(k)}至少要留一个键`; this.wait = null; return this.draw(); } d[k][i] = ''; }
    else if (!KBOK.test(code)) { this.msg = '这个键不能用，换一个试试'; return this.draw(); }
    else if (code !== old) { for (const [a] of KBA) { const j = d[a].indexOf(code); if (j < 0) continue; if (a === k) { d[k][j] = old; this.msg = ''; } else if (old || d[a].filter(Boolean).length > 1) { d[a][j] = old; this.msg = old ? `${keyName(code)} 原来是${nm(a)}，已和 ${keyName(old)} 对调` : `${keyName(code)} 原来是${nm(a)}，已改给${nm(k)}`; } else { this.msg = `${keyName(code)} 是${nm(a)}唯一的键，先给它换一个`; this.wait = null; return this.draw(); } } d[k][i] = code; }
    this.wait = null; Save.d.kb = d; Save.save(); for (const c in Input.keys) Input.keys[c] = 0; Input.mx = Input.atk = 0; Snd.play('tap'); this.label(); this.draw();
  },
  bind() {
    addEventListener('keydown', e => { if (!this.wait || $('modal').hidden || !$('kbBox')) { this.wait = null; return; } e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') { this.wait = null; this.msg = ''; return this.draw(); } this.set(e.code); }, true);
    addEventListener('mousedown', e => { this.skip = 0; if (!this.wait || $('modal').hidden || !$('kbBox')) return; const b = e.target.closest('button'); if (e.button === 0 && b && !b.classList.contains('wt')) { this.wait = null; return; } e.preventDefault(); e.stopImmediatePropagation(); this.skip = e.button === 0 && b ? 1 : 0; this.set('Mouse' + e.button); }, true);
    for (const t of ['mousedown', 'mouseup', 'auxclick']) addEventListener(t, e => { if (e.button > 2 && (!$('hud').hidden || $('kbBox'))) e.preventDefault(); }, true); // 侧键别触发浏览器的后退
    cv.addEventListener('mousedown', e => { if ($('hud').hidden || !Input.kb || W.paused) return; if (e.button === 1) e.preventDefault(); this.down('Mouse' + e.button); }); addEventListener('mouseup', e => this.up('Mouse' + e.button));
  }
};
