// 大厅和英雄页的背景：月夜浮岛、水墨山水。图只在尺寸变化时重画一次，灯火、水光、薄雾和萤火每帧叠上去
const PIC = {}, pic = k => { let i = PIC[k]; if (!i) { i = PIC[k] = new Image(); i.onload = () => { Lobby.key = ''; }; i.src = `ui/${k}.webp`; } return i.complete && i.naturalWidth ? i : null; };
const Lobby = {
  // 公告栏里轮着显示的话，只写真的改动
  NEWS: ['大厅、英雄选择、全队装备和合作联机换了新界面', '常驻奖池每 24 小时可以免费单抽一次', '合作联机支持两个人一起闯关'],
  L: null, H: null, key: '', bg: null,
  // 原图 1672×941。大厅石台的上沿在 y=655，英雄页的石头在 (776,766)
  lay() {
    const k = [VW, VH, SAFE.l, SAFE.r, SAFE.b, $('bNet').hidden].join('x'); if (this.L && (this.L.k === k || $('home').hidden)) return this.L;
    const land = VW > VH, r = e => $(e).getBoundingClientRect(), cards = r('lob'), bar = r('bar'), top = r('hh').bottom; if (land) {
      const s = Math.max(VW / 1672, VH / 941), y = clamp(bar.top - VH * .1 - 655 * s, VH - 941 * s, 0), w = cards.left - Math.max(10, SAFE.l), hx = Math.max(10, SAFE.l) + w * .47, x = clamp(hx - 490 * s, VW - 1672 * s, 0);
      return this.L = { k, land, s, x, y, gy: y + 655 * s, hx, hw: w * .84, hh: (y + 655 * s - top) * .76 };
    }
    const gy = cards.top - VH * .03, s = Math.max(gy / 655, VW / 700), x = clamp(VW * .66 - 885 * s, VW - 1672 * s, 0), lg = r('logo').bottom; return this.L = { k, land, s, x, y: gy - 655 * s, gy, hx: VW / 2, hw: VW * .86, hh: (gy - lg) * .8 };
  },
  // 英雄页：人站在中间空出来的那一块
  layH() {
    const k = [VW, VH, SAFE.l, SAFE.r].join('x'); if (this.H && (this.H.k === k || $('heroes').hidden)) return this.H;
    const land = VW > VH, m = $('hMid').getBoundingClientRect(), ox = m.left + m.width / 2; let s, y; if (land) { s = Math.max(VW / 1672, VH / 941); y = clamp(VH * .83 - 766 * s, VH - 941 * s, 0); } else { const g = m.bottom - m.height * .1; s = Math.max(g / 766, VW / 620); y = g - 766 * s; }
    const gy = y + 766 * s, hh = gy - m.top; return this.H = { k, land, s, y, x: clamp(ox - 776 * s, Math.min(0, VW - 1672 * s), 0), ox, gy, z: Math.min(hh * .84 / 108, m.width / 80), zd: Math.min(hh * .5 / 100, m.width / 205) };
  },
  // 联机页：两个人站在大厅那块石台上，脚下是两张席位牌
  layR() {
    const k = [VW, VH, SAFE.l, SAFE.r, SAFE.b].join('x'); if (this.R && (this.R.k0 === k || $('room').hidden)) return this.R;
    const land = VW > VH, m = $('nMid').getBoundingClientRect(), t = $('nSeat').getBoundingClientRect(), ox = m.left + m.width / 2; let s, x, y, gy = t.top - Math.max(12, (t.top - m.top) * .07);
    if (land) { const b = Math.max(VW / 1672, VH / 941); s = Math.max(b, Math.min(gy / 655, b * 1.2)); y = clamp(gy - 655 * s, VH - 941 * s, 0); gy = y + 655 * s; x = clamp(ox - 515 * s, VW - 1672 * s, 0); }
    else { s = Math.max(gy / 655, VW / 700); y = gy - 655 * s; x = clamp(VW * .5 - 885 * s, VW - 1672 * s, 0); }
    const z = Math.min((gy - m.top) * .84 / 108, m.width / 250); return this.R = { k0: k, k: k + '.' + Math.round(gy), land, s, x, y, gy, ox, z, d: clamp(t.width / 4 / z, 52, 78) };
  },
  // 哪一页：0 大厅，1 英雄选择，2 联机
  paint(hero) {
    const L = hero === 2 ? this.layR() : hero ? this.layH() : this.lay(), key = 'lhr'[hero] + L.k + DPR; if (this.key === key) return L; const im = pic(hero === 1 ? 'hero' : 'hall'), rk = hero === 1 || L.land ? 1 : pic('rock'), c = this.bg || (this.bg = document.createElement('canvas')); this.key = im && rk ? key : ''; c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = '#16323b'; g.fillRect(0, 0, VW, VH); const end = L.y + 941 * L.s; if (im) g.drawImage(im, L.x, L.y, 1672 * L.s, 941 * L.s);
    if (end < VH + 1) { let q = g.createLinearGradient(0, end - 90, 0, end); q.addColorStop(0, 'rgba(9,20,25,0)'); q.addColorStop(1, '#091419'); g.fillStyle = q; g.fillRect(0, end - 90, VW, 91); g.fillStyle = '#091419'; g.fillRect(0, end, VW, VH); }
    if (rk && rk !== 1) { const w = VW * 1.04, s = w / rk.naturalWidth; g.drawImage(rk, (VW - w) / 2, L.gy - 52 * s, w, rk.naturalHeight * s); }
    const q = g.createLinearGradient(0, 0, 0, VH * .2); q.addColorStop(0, 'rgba(6,16,20,.72)'); q.addColorStop(1, 'rgba(6,16,20,0)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH * .2); return L;
  },
  draw(c, hero) {
    const L = this.paint(hero), hp = hero === 1, t = W.rt || 0, X = x => L.x + x * L.s, Y = y => L.y + y * L.s; c.drawImage(this.bg, 0, 0, VW, VH); c.save(); c.globalCompositeOperation = 'lighter';
    // 灯笼和窗里的光轻轻晃
    for (const [x, y, r] of hp ? [[1020, 330, 70]] : [[98, 672, 150], [1307, 742, 62], [1072, 693, 62], [1466, 725, 42], [925, 265, 90], [1016, 397, 34], [1070, 362, 34]]) { if (!L.land && !hp && x < 850) continue; const R = r * L.s * (1 + .05 * Math.sin(t * 3 + x)); c.globalAlpha = .2 + .07 * Math.sin(t * 2.3 + x) + .04 * Math.sin(t * 7 + x); c.drawImage(glow('#ffb54a'), X(x) - R, Y(y) - R, R * 2, R * 2); }
    if (!hp) { c.strokeStyle = '#d8f2f4'; for (let i = 0; i < 22; i++) { const u = hash(i, 3), v = hash(i, 8), k = (t * .16 + hash(i, 5)) % 1, l = (14 + 34 * hash(i, 2)) * L.s, x = X(860 + u * 780) + k * 14 * L.s, y = Y(672 + v * 84); if (!L.land && y > L.gy) continue; c.globalAlpha = .34 * Math.sin(k * Math.PI); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - l, y); c.lineTo(x + l, y); c.stroke(); } }
    c.restore(); c.save(); for (let i = 0; i < 4; i++) { const w = VW * .9, k = (t * .008 * (1 + i * .3) + i * .27) % 1, x = lerp(-w, VW, k), y = L.gy - (40 + i * 46) * L.s; c.globalAlpha = .14 * Math.sin(k * Math.PI); c.drawImage(glow('#b9d3d6'), x, y - 46 * L.s, w, 92 * L.s); } c.restore(); c.globalAlpha = 1; return L;
  },
  // 脚下的影子，让人站在石头上
  feet(c, x, y, w) { c.save(); c.globalAlpha = .5; c.fillStyle = '#04090b'; c.beginPath(); c.ellipse(x, y + 2, w, w * .12, 0, 0, TAU); c.fill(); c.restore(); },
  front(c) { const t = W.rt || 0; c.save(); c.globalCompositeOperation = 'lighter'; const K = ['#ffd98a', '#bfe9e6', '#ffc46a']; motes.forEach((m, i) => { let y = (m.y - t * .02 * m.z) % 1; if (y < 0) y += 1; const x = (m.x + Math.sin(t * .4 + m.p) * .03) * VW, r = 4 * m.z; c.globalAlpha = .28 + .3 * Math.sin(t * 2 + m.p); if (c.globalAlpha <= 0) return; c.drawImage(glow(K[i % 3]), x - r, y * VH - r, r * 2, r * 2); }); c.restore(); c.globalAlpha = 1; }
};
