# 大厅和战斗配乐：旋律、和声、鼓点都写在这个文件里，乐器全部用算法合成，没有用任何采样或别人的曲子
# 用法：python3 tools/music.py 输出目录 [曲名...]，需要 numpy、scipy 和 ffmpeg
import sys, os, subprocess, numpy as np
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
SR = 44100; NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def nt(s): return 12 * (int(s[-1]) + 1) + NN[s[0]] + s.count('#') - s.count('b')
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def filt(x, f, k='low', o=2): return sosfilt(butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, .99), k, output='sos'), x)
class Song:
    def __init__(s, bpm, bars, seed=1, loop=True): s.b = 60 / bpm; s.len = int(bars * 4 * s.b * SR); s.tail = SR * 5; s.L = np.zeros(s.len + s.tail); s.R = s.L.copy(); s.SL = s.L.copy(); s.SR = s.L.copy(); s.rng = np.random.default_rng(seed); s.loop = loop
    def add(s, t, x, v=1, pan=0, wet=.25):  # t 以拍为单位
        i = int(t * s.b * SR); n = min(len(x), len(s.L) - i)
        if n <= 0 or i < 0: return
        x = x[:n] * v; l = np.cos((pan + 1) * np.pi / 4) * 1.2; r = np.sin((pan + 1) * np.pi / 4) * 1.2
        s.L[i:i+n] += x * l; s.R[i:i+n] += x * r; s.SL[i:i+n] += x * l * wet; s.SR[i:i+n] += x * r * wet
    def out(s, path, room=2.2, gain=.9):
        n = int(SR * room); e = np.exp(-np.arange(n) / SR * 6.9 / room); mix = []
        for D, S in ((s.L, s.SL), (s.R, s.SR)):
            ir = filt(s.rng.normal(0, 1, n) * e, 5200); ir[:int(.012 * SR)] *= .2; ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(S, ir)[:len(S)]; mix.append(D + filt(w, 160, 'high') * .9)
        y = np.array(mix)
        if s.loop: y[:, :s.tail] += y[:, s.len:]; y = y[:, :s.len]   # 尾音折回开头，循环接得上
        else: y = y[:, :s.len + int(SR * 3.5)]; f = int(SR * 2.5); y[:, -f:] *= np.linspace(1, 0, f) ** 2
        y = np.array([filt(c, 32, 'high') for c in y]) if not s.loop else y - y.mean(1, keepdims=True)
        if s.loop: y = np.array([c - .5 * filt(np.concatenate([c[-SR:], c]), 130, o=1)[SR:] + .55 * filt(np.concatenate([c[-SR:], c]), 1700, 'high', 1)[SR:] for c in y])   # 手机喇叭放不出太低的声音，鼓收一点，旋律提亮
        rms = np.sqrt((y ** 2).mean()); y = y / rms * .17 * gain; y = np.tanh(y * 1.05) / np.tanh(1.05 * 1.4) * .93; y = np.clip(y, -.97, .97)
        if s.loop: p = int(.1 * SR); y = np.concatenate([y[:, -p:], y, y[:, :p]], 1)
        raw = (y.T * 32767).astype('<i2').tobytes(); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '112k', path], input=raw, check=True)
        print(os.path.basename(path), '循环长度', round(s.len / SR, 4), '秒', os.path.getsize(path) // 1024, 'KB', '峰值', round(abs(y).max(), 2))
# ---------- 乐器 ----------
_c = {}
def memo(f):
    def g(*a):
        k = (f.__name__,) + a
        if k not in _c: _c[k] = f(*a)
        return _c[k]
    return g
def env(n, a, r): e = np.ones(n); a = min(int(a * SR), n // 2); r = min(int(r * SR), n - a); e[:a] = np.linspace(0, 1, a) ; e[n-r:] *= np.linspace(1, 0, r) ** 1.5; return e
@memo
def zheng(m, d=2.6, br=.5, bend=0):  # 古筝：拨弦模型，可以带按音滑音
    f = hz(m); n = int(d * SR); P = SR / f - .5; N = int(P); fr = P - N; r = np.random.default_rng(m * 7 + 1); x = np.zeros(n); e = r.uniform(-1, 1, N); e = lfilter([1 - br], [1, -br], e); q = max(1, int(N * .13)); e = e - np.roll(e, q); x[:N] = e
    g = .9972 ** (1 if f > 300 else .7); a = np.zeros(N + 3); a[0] = 1; a[N] -= g * .5 * (1 - fr); a[N+1] -= g * .5; a[N+2] -= g * .5 * fr
    y = lfilter([1], a, x); y /= abs(y).max() + 1e-9
    if bend: t = np.arange(n) / SR; k = 2 ** (bend / 12 * np.clip((t - .06) / .14, 0, 1)); pos = np.cumsum(k) - k[0]; y = np.interp(np.clip(pos, 0, n - 1), np.arange(n), y)
    t = np.arange(n) / SR; return y * np.exp(-t * .9) * env(n, .001, .25)
def glide(n, f, fr, t0=.06): t = np.arange(n) / SR; return f * 2 ** (fr / 12 * np.exp(-t / t0))
@memo
def flute(m, d, sl=0):  # 竹笛、箫
    n = int((d + .12) * SR); t = np.arange(n) / SR; f = hz(m); vib = 1 + .0055 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .22) / .4, 0, 1); ph = 2 * np.pi * np.cumsum(glide(n, f, sl) * vib) / SR
    r = np.random.default_rng(m); air = filt(r.normal(0, 1, n), [f * .9, min(f * 2.6, 15000)], 'band') ; y = np.sin(ph) + .34 * np.sin(2 * ph + .4) + .16 * np.sin(3 * ph) + .05 * np.sin(4 * ph) + air * (.10 + .5 * np.exp(-t * 34)); return y * .6 * env(n, .05, .13) * (1 + .07 * np.sin(2 * np.pi * 5.1 * t + 1))
@memo
def erhu(m, d, sl=0, dark=0):  # 二胡：带弓噪和揉弦的锯齿波过琴筒共鸣
    n = int((d + .1) * SR); t = np.arange(n) / SR; f = hz(m); vib = 1 + .009 * np.sin(2 * np.pi * 5.7 * t) * np.clip((t - .15) / .3, 0, 1); ph = np.cumsum(glide(n, f, sl, .05) * vib) / SR; K = int(min(18, 9000 / f)); y = sum(np.sin(2 * np.pi * k * ph) / k ** 1.05 for k in range(1, K + 1))
    y = y + np.random.default_rng(m).normal(0, .07, n); z = y * .3
    for c, w, g in ((620, 260, .9), (1250, 420, .8), (2700, 900, .5)): z = z + filt(y, [c - w / 2, c + w / 2], 'band') * g
    return filt(z, 2600 if dark else 5600) * .62 * env(n, .035, .1)
@memo
def strg(m, d, soft=0):  # 弦乐群：短弓或长音铺底
    n = int((d + (.9 if soft else .06)) * SR); t = np.arange(n) / SR; f = hz(m); r = np.random.default_rng(m + 5); y = np.zeros(n)
    for c in (-.11, -.04, .03, .1): p = np.cumsum(f * 2 ** (c / 12) * (1 + .003 * np.sin(2 * np.pi * (4.5 + r.random()) * t + r.random() * 6))) / SR + r.random(); y += 2 * (p % 1) - 1
    return filt(filt(y, 1300 if soft else 2600), 70, 'high') * .25 * (env(n, .5, .9) if soft else env(n, .012, .07) * np.exp(-t * 5))
@memo
def voice(m, d):  # 低沉的人声合唱感
    n = int((d + .8) * SR); y = strg(m, d, 1) * 4; n = len(y); z = sum(filt(y, [c - w, c + w], 'band') * g for c, w, g in ((480, 90, 1), (820, 120, .8), (2500, 200, .25))); return z * env(n, .25, .8)
@memo
def bass(m, d): n = int((d + .05) * SR); t = np.arange(n) / SR; p = 2 * np.pi * hz(m) * t; return (np.sin(p) + .45 * np.sin(2 * p) + .2 * np.sin(3 * p)) * .6 * np.exp(-t * 1.6) * env(n, .006, .06)
@memo
def drum(f=62, d=.9, hit=.5):  # 大鼓
    n = int(d * SR); t = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(f * (1 + 1.3 * np.exp(-t * 32))) / SR; r = np.random.default_rng(int(f)); return np.sin(p) * np.exp(-t * 5.2) + .35 * np.sin(1.59 * p) * np.exp(-t * 11) + filt(r.normal(0, 1, n), 1700) * np.exp(-t * 55) * hit * 2.2
@memo
def tick(f=2100, d=.07, v=1): n = int(d * 4 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t / d * 2.4) * .5 * v   # 木鱼、梆子
@memo
def hiss(lo, hi, d): n = int(d * 5 * SR); t = np.arange(n) / SR; return filt(np.random.default_rng(int(lo)).normal(0, 1, n), [lo, hi], 'band') * np.exp(-t / d)
@memo
def gong(f=98, d=4.5):
    n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(3); y = sum(np.sin(2 * np.pi * f * k * t * (1 - .01 * np.exp(-t * 3)) + r.random() * 6) * np.exp(-t * (.5 + .28 * i)) / (1 + i * .35) for i, k in enumerate((1, 1.48, 2.02, 2.74, 3.41, 4.3, 5.18, 6.6))); return y * .3 + filt(r.normal(0, 1, n), [1800, 7500], 'band') * (1 - np.exp(-t * 12)) * np.exp(-t * 2.4) * .16
@memo
def rise(d): n = int(d * SR); t = np.arange(n) / n; return filt(np.random.default_rng(9).normal(0, 1, n), [900, 6500], 'band') * t ** 2.5 * .5
# ---------- 写谱的小工具：'A4:1.5' 是音和拍数，'r:1' 是休止，'~' 开头表示从下面滑上来 ----------
def seq(txt):
    t = 0; o = []
    for w in txt.replace('|', ' ').split(): a, d = w.split(':'); d = float(d); o.append((t, None if a == 'r' else nt(a.strip('~')), d, a[0] == '~')); t += d
    return o
CH = {'Dm': 'D2 A2 D3 F3 A3', 'F': 'F2 C3 F3 A3 C4', 'Gm': 'G2 D3 G3 Bb3 D4', 'Am': 'A1 E2 A2 C3 E3', 'C': 'C2 G2 C3 E3 G3', 'Bb': 'Bb1 F2 Bb2 D3 F3', 'G': 'G1 D2 G2 B2 D3', 'Em': 'E2 B2 E3 G3 B3', 'D': 'D2 A2 D3 F#3 A3', 'E5': 'E2 B2 E3 B3 E4', 'F5': 'F2 C3 F3 A3 C4', 'E': 'E2 B2 E3 G#3 B3'}
def ch(n): return [nt(x) for x in CH[n].split()]
def lobby1(out):  # 月下墨影：古筝和箫，慢
    s = Song(74, 33, 11, False); hum = lambda: s.rng.uniform(-.012, .012)
    A = seq('D4:1 A4:1.5 G4:.5 A4:1 | C5:1.5 A4:.5 G4:1 F4:1 | G4:1 A4:.5 C5:.5 A4:2 | G4:1.5 F4:.5 D4:2 | D5:1.5 C5:.5 A4:1 C5:1 | D5:.5 F5:.5 D5:1 C5:.5 A4:.5 G4:1 | A4:1 G4:.5 F4:.5 G4:1 C4:1 | D4:4')
    B = seq('~A5:2 G5:.5 F5:.5 G5:1 | ~A5:1 C6:1 A5:2 | G5:1.5 A5:.5 F5:1 D5:1 | F5:1 G5:.5 F5:.5 D5:2 | C5:.5 D5:.5 F5:1 ~G5:2 | A5:.5 G5:.5 F5:1 D5:1 C5:1 | D5:1 F5:.5 G5:.5 F5:1 C5:1 | ~D5:4')
    ca = 'Dm F C Gm Bb F C Dm'.split(); cb = 'F F Bb Bb F Dm C Dm'.split(); form = [(0, A, ca, 0), (32, B, cb, 1), (64, A, ca, 2), (96, B, cb, 3)]
    for t0, M, C, k in form:
        for i, c in enumerate(C):
            n = ch(c); t = t0 + i * 4
            for m in n[1:4]: s.add(t, strg(m + 12 * (k > 1), 3.6 * s.b, 1), .10 + .03 * (k > 0), .3 * (m % 3 - 1), .5)
            s.add(t, bass(n[0] + (12 if n[0] < 36 else 0), 3 * s.b), .2)
            pat = [0, 2, 3, 4, 3, 2, 3, 1] if k != 2 else [0, 1, 2, 3, 4, 3, 2, 1]
            for j, p in enumerate(pat): s.add(max(0, t + j * .5 + hum()), zheng(n[p] + 12, 2.2, .72), .17 + .05 * (j == 0), -.35, .35)
            if k: s.add(t, drum(58, 1., .15), .16 + .05 * k, 0, .5); s.add(t + 2.5, drum(74, .7, .15), .08 + .03 * k, .1, .5)
            if k > 1:
                for q in (1, 3): s.add(t + q, tick(1750, .05), .05, .4, .6)
                for q in range(8): s.add(t + q * .5, hiss(6000, 11000, .03), .018 * (1 + q % 2), -.5, .3)
        for t, m, d, g in M:
            if k in (0, 2): s.add(t0 + t + .004, zheng(m + 12 * (k == 2), 3.2, .42, 0), .42 if k == 0 else .3, .12, .45); s.add(t0 + t, zheng(m, 3.2, .5), .0 if k == 0 else .3, .1, .45)
            if k in (1, 3): s.add(t0 + t, flute(m, d * s.b, -2 if g else 0), .24, .15, .6)
            if k == 2 and d >= 1: s.add(t0 + t, flute(m, d * s.b), .1, -.2, .7)
            if k == 3 and d >= 1: s.add(t0 + t + .02, zheng(m, 3., .45), .2, -.2, .5)
        for j, m in enumerate('D4 F4 G4 A4 C5 D5 F5 G5 A5'.split()): s.add(t0 + 31 + j * .1, zheng(nt(m), 2, .5), .1 + .012 * j, -.4 + j * .09, .5)   # 句尾刮奏
    s.add(0, gong(73), .1, 0, .6); s.add(64, gong(73), .14, 0, .6)
    for j, m in enumerate('D3 A3 D4 F4 A4 D5'.split()): s.add(128 + j * .18, zheng(nt(m), 4, .5), .34, -.2 + j * .08, .5)
    s.out(out, 2.8, .58)
def lobby2(out):  # 竹影清风：轻快一点，笛子和琵琶式拨弦
    s = Song(96, 33, 12, False); A = seq('G5:.5 A5:.5 B5:1 D6:.5 B5:.5 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | E5:.5 G5:.5 A5:1 B5:.5 A5:.5 G5:1 | A5:3 r:1 | B5:.5 D6:.5 ~E6:1 D6:.5 B5:.5 A5:1 | G5:.5 A5:.5 B5:.5 A5:.5 G5:1 E5:1 | D5:.5 E5:.5 G5:1 A5:.5 B5:.5 A5:1 | ~G5:3 r:1')
    B = seq('D5:1 G5:1 A5:.5 B5:.5 A5:1 | E5:1 G5:1 E5:.5 D5:.5 B4:1 | D5:.5 E5:.5 G5:.5 A5:.5 B5:1 G5:1 | A5:2 E5:2 | ~E6:1.5 D6:.5 B5:1 G5:1 | A5:.5 B5:.5 A5:.5 G5:.5 E5:2 | G5:.5 E5:.5 D5:.5 E5:.5 G5:.5 A5:.5 B5:.5 A5:.5 | G5:4')
    ca = 'G Em C D Em C D G'.split(); cb = 'G Em G D C Am C G'.split()
    for k, (M, C) in enumerate(((A, ca), (B, cb), (A, ca), (B, cb))):
        t0 = k * 32
        for i, c in enumerate(C):
            n = ch(c); n = [x + (12 if n[0] < 36 else 0) for x in n]; t = t0 + i * 4
            for m in n[1:4]: s.add(t, strg(m, 3.7 * s.b, 1), .075 + .02 * (k > 1), .2, .5)
            s.add(t, bass(n[0], 1.3 * s.b), .2); s.add(t + 2, bass(n[1] - 12 * (n[1] > 45), 1.2 * s.b), .14)
            for j, p in enumerate((0, 2, 4, 3, 2, 4, 3, 2)): s.add(t + j * .5 + s.rng.uniform(0, .012), zheng(n[p] + 12, 1.3, .6), .18 + .05 * (j % 4 == 0), -.4, .3)
            if k:
                for q, v in ((0, .22), (1.5, .1), (2.5, .15)): s.add(t + q, drum(80, .5, .25), v, .1, .35)
                for q in (1, 3): s.add(t + q, tick(1500, .05), .07, .35, .5)
                for q in range(8): s.add(t + q * .5, hiss(6500, 12000, .028), .026 * (1 + q % 2), -.45, .2)
        for t, m, d, g in M:
            if m is None: continue
            if k == 0: s.add(t0 + t, zheng(m - 12, 2.6, .42), .4, .1, .45)
            elif k == 1: s.add(t0 + t, flute(m, d * s.b * .96, -2 if g else 0), .24, .12, .5)
            elif k == 2: s.add(t0 + t, flute(m, d * s.b * .96, -2 if g else 0), .22, .2, .5); s.add(t0 + t, zheng(m - 12, 2.2, .4), .24, -.2, .4)
            else: s.add(t0 + t, erhu(m - 12, d * s.b * .97, -1 if g else 0), .2, .05, .5); s.add(t0 + t, flute(m, d * s.b * .96), .1, .3, .5)
    for j, m in enumerate('G3 D4 G4 B4 D5 G5'.split()): s.add(128 + j * .14, zheng(nt(m), 4, .5), .32, -.2 + j * .08, .5)
    s.out(out, 2.2, .58)
def battle(out, bpm, seed, prog, hooks, lead, groove, boss=0, tr=0):
    s = Song(bpm, 32, seed); P = [prog[0], prog[1], prog[0], prog[1]]
    for k in range(4):
        t0 = k * 32; M = seq(hooks[k % 2]) if k in (0, 2) else seq(lead)
        for i, c in enumerate(P[k]):
            n = [x + tr for x in ch(c)]; n = [x + (12 if n[0] < 36 else 0) for x in n]; t = t0 + i * 4; lo = n[0]
            for j in range(16):  # 短弓弦乐的十六分固定音型
                a = (1, 0, .55, .7, .9, 0, .6, .75, 1, 0, .55, .7, .9, .5, .7, .8)[j] if not boss else (1, .6, .6, .9, .5, .6, 1, .5, .9, .6, .6, 1, .5, .8, .9, .7)[j]
                if a: m = n[(0, 0, 1, 0, 2, 0, 1, 2, 0, 0, 1, 0, 3, 2, 1, 2)[j]] + (12 if j % 8 > 3 and k else 0); s.add(t + j * .25, strg(m, .24 * s.b), .3 * a, -.3, .18)
            for q in (0, 1.5, 2, 3.5) if not boss else (0, .75, 1.5, 2, 2.75, 3.5): s.add(t + q, bass(lo, .55 * s.b), .34, 0, .05)
            for m in n[2:5]: s.add(t, strg(m + 12 * (k == 3), 3.5 * s.b, 1), .07 + .02 * k, .3, .4)
            if boss:
                for m in (n[0], n[2], n[2] + 7): s.add(t, voice(m, 3.3 * s.b), .22 + .05 * (k % 2), .0, .7)
            for q, v in groove: s.add(t + q, drum(54 if q % 2 == 0 else 66, .8, .6), v, -.1, .25)
            for q in (1, 3): s.add(t + q, hiss(900, 5200, .05), .3, .12, .35); s.add(t + q, drum(150, .22, .5), .24, .1, .2)
            for q in range(16): s.add(t + q * .25, hiss(7000, 14000, .018 if q % 4 != 2 else .05), .05 * (1.5 if q % 4 == 2 else .8 if q % 2 else 1), .4, .1)
            for q in (.75, 2.25, 3.25): s.add(t + q, tick(1900, .035), .07, -.45, .3)
            if i % 4 == 3:
                for q in range(8): s.add(t + 2 + q * .25, drum(96 - q * 4, .4, .6), .16 + .035 * q, -.5 + q * .14, .3)
        s.add(t0, gong(98 if not boss else 65), .2, 0, .5); s.add(t0 + 30, rise(2 * s.b), .32, 0, .3)
        for t, m, d, g in M:
            if m is None: continue
            m += tr
            if k in (0, 2): s.add(t0 + t, zheng(m, 1.4, .25), .5, .15, .28); s.add(t0 + t, zheng(m - 12, 1.2, .4), .28, -.15, .2)
            if k == 2: s.add(t0 + t, flute(m + 12 if m < 77 else m, max(.12, d * s.b * .9)), .12, .35, .4)
            if k in (1, 3): s.add(t0 + t, erhu(m if not boss else m - 12, d * s.b * .97, -2 if g else 0), .27, .05, .42)
            if k == 3: s.add(t0 + t, flute(m, d * s.b * .95, -1 if g else 0), .15, -.3, .5)
            if k in (1, 3) and d >= 2:  # 长音下面补琵琶轮指
                for q in range(int(d * 4)): s.add(t0 + t + q * .25, zheng(m - 12, .6, .3), .12, -.4, .2)
    s.out(out, 1.5, 1)
def pozhen(out):
    battle(out, 138, 21, ('Am G F G Am G F Am'.split(), 'F G Am Am F G Em Am'.split()),
      ('A4:.5 A4:.25 C5:.25 D5:.5 E5:.5 D5:.5 C5:.5 A4:1 | G4:.5 A4:.5 C5:.5 A4:.5 G4:.5 E4:.5 G4:1 | A4:.5 A4:.25 C5:.25 D5:.5 E5:.5 G5:.5 E5:.5 D5:1 | C5:.5 D5:.5 E5:.5 D5:.5 C5:.5 G4:.5 A4:1 | E5:.5 E5:.25 G5:.25 A5:.5 G5:.5 E5:.5 D5:.5 E5:1 | D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 D5:1 | C5:.5 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 G4:.5 | A4:1 A4:.25 C5:.25 D5:.25 E5:.25 A5:1 r:1',) * 2,
      '~A5:3 G5:1 | E5:3 D5:1 | C5:2 D5:1 E5:1 | ~E5:4 | ~A5:3 C6:1 | D6:2 C6:.5 A5:.5 G5:1 | ~G5:2 E5:2 | ~A5:3 r:1', ((0, .62), (.75, .3), (1.5, .42), (2, .55), (2.75, .3), (3.5, .34)))
def zhuiying(out):
    h = 'D5:.25 D5:.25 F5:.25 D5:.25 G5:.5 F5:.5 D5:.5 C5:.5 D5:1 | A4:.25 C5:.25 D5:.5 F5:.5 D5:.5 C5:.5 A4:.5 C5:1 | D5:.25 D5:.25 F5:.25 G5:.25 A5:.5 G5:.5 F5:.5 G5:.5 A5:1 | C6:.5 A5:.5 G5:.5 F5:.5 G5:.5 F5:.5 D5:1 | F5:.5 F5:.25 G5:.25 A5:.5 C6:.5 A5:.5 G5:.5 F5:1 | G5:.5 G5:.25 A5:.25 G5:.5 F5:.5 D5:.5 C5:.5 D5:1 | F5:.25 D5:.25 C5:.25 A4:.25 C5:.5 D5:.5 F5:.5 G5:.5 A5:.5 G5:.5 | D5:1.5 C5:.5 D5:1 r:1'
    battle(out, 148, 22, ('Dm Dm F Gm Bb C Dm Dm'.split(), 'Bb C Dm Dm Bb C Am Dm'.split()), (h, h), '~F5:2 G5:1 A5:1 | G5:2 E5:1 C5:1 | ~A5:3 F5:1 | D5:4 | ~F5:2 A5:1 C6:1 | ~D6:2 C6:1 G5:1 | A5:1.5 G5:.5 E5:1 C5:1 | ~D5:3 r:1', ((0, .6), (.5, .26), (1.25, .36), (2, .5), (2.5, .36), (3.25, .36)))
def yingwang(out):
    h = 'E4:.5 E4:.25 F4:.25 E4:.5 B4:.5 A4:.5 F4:.5 E4:1 | F4:.5 F4:.25 A4:.25 C5:.5 B4:.5 A4:.5 F4:.5 E4:1 | E5:.25 E5:.25 F5:.25 E5:.25 C5:.5 B4:.5 A4:.5 B4:.5 C5:1 | B4:.5 A4:.5 F4:.5 A4:.5 B4:1 E4:1 | E5:.5 E5:.25 F5:.25 A5:.5 F5:.5 E5:.5 C5:.5 E5:1 | F5:.5 E5:.5 C5:.5 B4:.5 A4:.5 C5:.5 B4:1 | A4:.25 B4:.25 C5:.25 E5:.25 F5:.5 E5:.5 C5:.5 B4:.5 A4:.5 F4:.5 | E4:1.5 B4:.5 E5:1 r:1'
    battle(out, 156, 23, ('E5 F5 Am E5 Am F5 F5 E5'.split(), 'Am F5 E5 E5 Am F5 E E5'.split()), (h, h), '~E6:3 C6:1 | A5:2 C6:1 F6:1 | ~E6:4 | B5:2 C6:1 B5:1 | ~A5:2 C6:1 E6:1 | F6:2 E6:1 C6:1 | ~B5:2 G#5:1 B5:1 | ~E6:3 r:1', ((0, .7), (.5, .3), (.75, .36), (1.5, .5), (2, .62), (2.75, .42), (3.25, .36), (3.75, .36)), 1)
SONG = dict(yuexia=lobby1, zhuying=lobby2, pozhen=pozhen, zhuiying=zhuiying, yingwang=yingwang)
if __name__ == '__main__':
    for n in sys.argv[2:] or SONG: SONG[n](os.path.join(sys.argv[1], n + '.mp3'))
