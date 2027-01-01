// 兑换码。这里只放加盐后的哈希，看代码看不出码是什么；加新码用 tools/code.js 算一行贴进 CODES
// 没有服务器，所以只能保证“每台设备的每份数据限领一次”，做不到全服限量。以后联机时，验证和发奖必须搬到服务器
const SALT = 'ink-stickman:';
// id：哈希前 16 位；dia 钻石、coins 金币、frag 外观碎片；end：最后有效日，按玩家设备当地时间，不写就长期有效
const CODES = [
  { id: 'c8e519707f15f64b', dia: 200, coins: 2000 },
  { id: 'aff18f3212d44291', dia: 100, frag: 20 },
  { id: '88376268f29f6f28', frag: 50 },
  { id: 'e193540758b7b2ba', dia: 999900000, coins: 999900000 } // 开发者码，只给测试版用，正式版必须删掉（见 正式版清单.md）
];
const PRIZE = { dia: ['<i class="dia"></i>', '钻石'], coins: ['<i class="cn"></i>', '金币'], frag: ['<i class="frg"></i>', '碎片'] };
const Code = {
  busy: false,
  norm: s => String(s).normalize('NFKC').toUpperCase().replace(/[\s\-_—]/g, ''),
  async id(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + this.norm(s))); return [...new Uint8Array(b)].slice(0, 8).map(v => v.toString(16).padStart(2, '0')).join(''); },
  late(c) { if (!c.end) return false; const [y, m, d] = c.end.split('-').map(Number); return Date.now() >= new Date(y, m - 1, d + 1).getTime(); },
  // 先在钱包里记下“领过了”，同一次写入里发钻石和碎片；写不进去就什么都不发
  async redeem(s) {
    if (!this.norm(s)) return { msg: '先输入兑换码。' };
    let id; try { id = await this.id(s); } catch (e) { return { msg: '这个浏览器不能验证兑换码，换一个浏览器再试。' }; }
    const c = CODES.find(q => q.id === id); if (!c) return { msg: '兑换码不正确，检查一下有没有输错。' };
    Wal.load(); if (Wal.d.used.includes(id)) return { msg: '这个兑换码你已经领过了。' }; if (this.late(c)) return { msg: `这个兑换码已经过期，有效期到 ${c.end}。` };
    if (!Wal.tx(w => w.used.includes(id) ? null : (w.used.push(id), w.dia = Math.min(BIG, w.dia + (c.dia || 0)), w.frag += c.frag || 0, 1))) return { msg: '没有领成，浏览器不允许保存数据。兑换码还可以再用。' };
    if (c.coins) { Save.d.coins = Math.min(BIG, Save.d.coins + c.coins); Save.save(); } return { ok: c };
  },
  open() {
    $('modal').hidden = false; $('box').innerHTML = `<h2>兑换码</h2><div id="cdR"></div><input id="cd" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="输入兑换码" aria-label="兑换码"><p id="cdm" role="status">大小写和空格不影响，每个码只能领一次。</p><div class="row"><button class="btn" data-code="x">关闭</button><button class="btn hot" data-code="go">兑换</button></div>`;
    $('cd').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.act('go'); } if (e.key === 'Escape') this.act('x'); }); if (Input.kb) $('cd').focus();
  },
  async act(v) {
    if (v === 'x') return UI.home(); if (this.busy) return; this.busy = true; const t = $('cd'), r = await this.redeem(t.value); this.busy = false; if (!t.isConnected) return;
    const m = $('cdm'); m.className = r.ok ? '' : 'bad'; m.textContent = r.ok ? '奖励已经放进你的账户。' : r.msg; if (!r.ok) { $('cdR').innerHTML = ''; return; }
    t.value = ''; t.blur(); Snd.play('up'); $('cdR').innerHTML = `<div class="gain"><b>兑换成功</b><div>${Object.keys(PRIZE).filter(k => r.ok[k]).map((k, i) => `<span style="animation-delay:${.15 + i * .14}s">${PRIZE[k][0]}<strong>+${short(r.ok[k])}</strong><small>${PRIZE[k][1]}</small></span>`).join('')}</div></div>`;
  }
};
