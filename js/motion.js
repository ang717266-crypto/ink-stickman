// 动作合成：把 3D 动作数据（mocap.js）剪接、对准命中时间、叠加招式特征，再烘焙成每个动作 180 帧
const MK = MOCAP_KEYS, ANG = new Set(['aF', 'eF', 'aB', 'eB', 'lF', 'kF', 'lB', 'kB', 'w', 'rot']);
for (const n in MOCAP) { const m = MOCAP[n], b = atob(m.s), L = m.n * MK.length, v = new Float32Array(L); for (let i = 0; i < L; i++) { let q = b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8; if (q > 32767) q -= 65536; v[i] = q / (i % MK.length < 2 ? 100 : 1000); } m.v = v; m.s = ''; }
const near = (v, t) => { let d = (v - t) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return t + d; };
// 原始数据 30 帧每秒，用 Catmull-Rom 曲线补出中间姿势，速度连续，不会一格一格
function mocapAt(name, t, out) {
  const m = MOCAP[name], n = MK.length, x = clamp(t / m.d, 0, 1) * (m.n - 1), i = Math.min(m.n - 2, x | 0), u = x - i, g = (f, k) => m.v[clamp(f, 0, m.n - 1) * n + k];
  for (let k = 0; k < n; k++) { const a = g(i - 1, k), b = g(i, k), c = g(i + 1, k), d = g(i + 2, k); out[MK[k]] = b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); }
  for (const k of ['a1', 'a2', 'b1', 'b2', 'l1', 'l2', 'm1', 'm2', 'ts']) out[k] = clamp(out[k], .05, 1); out.wf = clamp(out.wf, .42, 1); out.y = Math.max(0, out.y);
  out.rot = 0; out.s = 0; out.g = 0; out.pl = 0; out.pw = 1; return out;
}
// 混合两个姿势：四肢和武器按侧面的方向矢量混合，方向相反时会缩短再伸出，和 3D 转身一样自然，不会绕圈
const LIMB = [['aF', 'eF', 'a1', 'a2', 1], ['aB', 'eB', 'b1', 'b2', 1], ['lF', 'kF', 'l1', 'l2', -1], ['lB', 'kB', 'm1', 'm2', -1]], LIMBK = new Set(LIMB.flatMap(l => l.slice(0, 4)).concat('w', 'wf'));
const dirMix = (a, l, b, m, q) => { const x = l * Math.sin(a) * (1 - q) + m * Math.sin(b) * q, y = l * Math.cos(a) * (1 - q) + m * Math.cos(b) * q; return [Math.atan2(x, y), Math.hypot(x, y)]; };
function mixLimb(p, h, L, q) { const [A, E, u, l, s] = L, a = dirMix(p[A], p[u], h[A], h[u], q), b = dirMix(p[A] + s * p[E], p[l], h[A] + s * h[E], h[l], q); p[A] = a[0]; p[u] = a[1]; p[E] = s * (b[0] - a[0]); p[l] = b[1]; }
function mixW(p, h, q) { const r = dirMix(p.w, p.wf, h.w, h.wf, q); p.w = r[0]; p.wf = Math.max(.25, r[1]); }
const blendPose = (p, h, q) => { for (const L of LIMB) mixLimb(p, h, L, q); mixW(p, h, q); for (const k of PK) if (!LIMBK.has(k)) p[k] += (h[k] - p[k]) * q; return p; };
const SWAPL = [['lF', 'lB'], ['kF', 'kB'], ['l1', 'm1'], ['l2', 'm2'], ['pF', 'pB']];
const swapLegs = p => { for (const [a, b] of SWAPL) { const v = p[a]; p[a] = p[b]; p[b] = v; } return p; };
const GROUP = { arms: [0, 1, 'w', 's', 'g'], armF: [0, 'w'], armB: [1], sword: ['w'], legs: [2, 3, 'pF', 'pB', 'pw'], body: ['to', 'hd', 'bn', 'ts', 'tw'] };
const KEYS = {}; // 手写关键帧留底，供招式混合
for (const n in C) { KEYS[n] = C[n]; }
const bake = fn => { const v = new Float32Array(FRAMES * PK.length); let prev = null; for (let i = 0; i < FRAMES; i++) { const p = fn(i / (FRAMES - 1)); PK.forEach((k, q) => { v[i * PK.length + q] = prev && ANG.has(k) && k !== 'rot' ? p[k] = near(p[k], prev[k]) : p[k]; }); prev = Object.assign({}, p); } return v; };
for (const n in KEYS) C[n] = bake(u => sampleKeys(KEYS[n], u, {}));
const track = (ks, u) => { let i = 0; while (i < ks.length - 2 && u > ks[i + 1][0]) i++; const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)]; return [a, b, a === b ? 0 : clamp((u - a[0]) / (b[0] - a[0]), 0, 1)]; };
// M(名字, 时间轴, 选项)
// 时间轴：[动作进度, 动作数据名, 该数据的秒数]，相邻两项之间匀速播放，换数据时交叉淡化
// 选项：mix 手写关键帧的权重（数字或 [[进度, 权重]...]）；from 混哪个手写动作；add 叠加量；amp 放大；
function M(name, ks, o = {}) {
  const src = KEYS[o.from || name], p = {}, q = {}, h = {}, r = {}; let flip = null;
  const ref = o.amp && Object.assign({}, mocapAt(o.amp[0], o.amp[1], {}));
  const slope = ks.map((k, i) => { const d = j => ks[j + 1] && ks[j] && ks[j][1] === ks[j + 1][1] ? (ks[j + 1][2] - ks[j][2]) / (ks[j + 1][0] - ks[j][0] || 1) : 0, a = d(i - 1), b = d(i); return a * b > 0 ? 2 * a * b / (a + b) : 0; });
  C[name] = bake(u => {
    const [a, b, t] = track(ks, u), i = ks.indexOf(a);
    if (a[1] === b[1]) { const w = b[0] - a[0], t2 = t * t, t3 = t2 * t, s = o.lin ? lerp(a[2], b[2], t) : (2 * t3 - 3 * t2 + 1) * a[2] + (t3 - 2 * t2 + t) * w * slope[i] + (3 * t2 - 2 * t3) * b[2] + (t3 - t2) * w * slope[Math.min(ks.length - 1, i + 1)]; mocapAt(a[1], s, p); }
    else { mocapAt(a[1], a[2], p); mocapAt(b[1], b[2], q); blendPose(p, q, EASE.io(t)); }
    if (ref) for (const k of MK) if (k !== 'y' && !/^(ts|wf|[ablm][12])$/.test(k)) p[k] = ref[k] + (p[k] - ref[k]) * o.amp[2];
    if (flip === null) flip = o.flip !== undefined ? o.flip : Math.sin(p.lF) * p.l1 + Math.sin(p.lF - p.kF) * p.l2 < Math.sin(p.lB) * p.m1 + Math.sin(p.lB - p.kB) * p.m2;
    if (flip) swapLegs(p);
    if (!o.air) p.y = Math.min(p.y, 9); if (o.noY) p.y = 0;
    if (o.mix && src) { sampleKeys(src, u, h); for (const g in o.mix) { let w = o.mix[g]; if (Array.isArray(w)) { const z = track(w, u); w = lerp(z[0][1], z[1][1], EASE.io(z[2])); } if (w) for (const k of GROUP[g] || [g]) { if (k === 'w') mixW(p, h, w); else if (LIMB[k]) mixLimb(p, h, LIMB[k], w); else p[k] += (h[k] - p[k]) * w; } } }
    if (o.add) { const z = track(o.add, u), e = EASE.io(z[2]); for (const k of new Set([...Object.keys(z[0][1]), ...Object.keys(z[1][1])])) p[k] += lerp(z[0][1][k] || 0, z[1][1][k] || 0, e); }
    return Object.assign(r, p);
  });
}
// 待机：样版图的站姿不变，呼吸、重心起伏和手臂晃动取自动作数据
function breathe(name, src, k) {
  const m = MOCAP[src], mean = {}, p = {}; for (let i = 0; i < 40; i++) { mocapAt(src, m.d * i / 40, p); for (const n of PK) mean[n] = (mean[n] || 0) + p[n] / 40; }
  const flip = mean.lF < mean.lB, mm = flip ? swapLegs(Object.assign({}, mean)) : mean;
  C[name] = bake(u => { const h = sampleKeys(KEYS[name], 0, {}), a = mocapAt(src, m.d * u, p); if (flip) swapLegs(a); for (const n of ['x', 'to', 'hd', 'bn', 'tw', 'aF', 'eF', 'aB', 'eB', 'lF', 'kF', 'lB', 'kB', 'w']) h[n] += (a[n] - mm[n]) * (/^[lk]/.test(n) ? k * .5 : k); // 腿收着点，免得站着还要挪脚
    h.bn += mm.bn * .6; return h; });
}
breathe('idle_gsword', 'Sword_Idle', 1.5); breathe('guard_gsword', 'Sword_Idle', 2.2);
breathe('idle_jian', 'Idle_Loop', 1.1); breathe('idle_long', 'Sword_Idle', 1.3); breathe('idle_bow', 'Idle_Loop', 1.2); breathe('idle_fist', 'Idle_Loop', 2.4); breathe('idle_dagger', 'Crouch_Idle_Loop', 1.6);
const LOOP = (n, src, o) => M(n, [[0, src, 0], [1, src, MOCAP[src].d]], { lin: 1, flip: false, ...o });
LOOP('idle_mob', 'Zombie_Idle_Loop', { flip: undefined, mix: { armF: .55, sword: 1, armB: .3 }, noY: 1 });
LOOP('stun', 'Zombie_Idle_Loop', { flip: undefined, amp: ['Zombie_Idle_Loop', 0, 3], mix: { armF: .8, armB: .8, hd: .8 }, noY: 1 });
LOOP('walk', 'Walk_Loop'); LOOP('jog', 'Jog_Fwd_Loop', { air: 1 }); LOOP('sprint', 'Sprint_Loop', { air: 1 }); LOOP('zwalk', 'Zombie_Walk_Fwd_Loop');
// 走和跑的双脚：原始跑步腾空太久、落地太短，这里把着地段放慢、腾空段加快，再按移动速度定步频和步幅
function gaitTable(src, o) {
  const g = MOCAP[src].g, n = g.length, at = (u, k) => { const x = ((u % 1) + 1) % 1 * n, i = x | 0, q = x - i; return lerp(g[i][k], g[(i + 1) % n][k], q); };
  const W = [], N = 720; for (let i = 0; i < N; i++) { let c = 0; for (let d = -2; d <= 2; d++) c += Math.max(at((i + d * 7) / N, 4), at((i + d * 7) / N, 8)) / 5; W.push(1 + (o.slow - 1) * c); }
  const cum = [0]; for (const w of W) cum.push(cum[cum.length - 1] + w); const tot = cum[N], us = [], F = []; let k = 0;
  const mean = g.reduce((a, r) => a + r[0], 0) / n;
  for (let i = 0; i < FRAMES; i++) { const t = i / FRAMES * tot; while (cum[k + 1] < t) k++; const u = (k + (t - cum[k]) / W[k]) / N, a = at(u, 2), b = at(u, 6), fl = Math.min(a, b) * (1 - o.fly); us.push(u); F.push([o.hip + (at(u, 0) - mean) * o.bob, at(u, 1), Math.max(0, a - fl) * o.lift, at(u, 3), at(u, 4) > .5 ? 1 : 0, at(u, 5), Math.max(0, b - fl) * o.lift, at(u, 7), at(u, 8) > .5 ? 1 : 0]); }
  for (const r of F) for (const q of [3, 7]) { r[q] *= o.pitch; r[q - 1] = Math.max(r[q - 1], 7.8 * Math.sin(clamp(r[q], 0, 1.57))); } // 脚尖不插进地里
  let d = 0, m = 0; for (let i = 0; i < FRAMES; i++) for (const q of [1, 5]) { const a = F[i], b = F[(i + 1) % FRAMES], toe = r => r[q] + 7 * Math.cos(Math.max(0, r[q + 2])); if (a[q + 3] && b[q + 3]) { d += toe(a) - toe(b); m++; } }
  return { us, F, st: d / m * FRAMES, T: o.T, v: o.v, duty: m / FRAMES / 2 };
}
const GT = {
  walk: gaitTable('Walk_Loop', { slow: 1, hip: 37, bob: 1, fly: 1, lift: .8, pitch: .9, T: 1.02, v: 62 }),
  trot: gaitTable('Jog_Fwd_Loop', { slow: 5.5, hip: 32.5, bob: .25, fly: .12, lift: .7, pitch: .7, T: .6, v: 130 }), // 影卒小碎步，上身用僵尸走路的佝偻
  jog: gaitTable('Jog_Fwd_Loop', { slow: 4.2, hip: 34.6, bob: .32, fly: .22, lift: .85, pitch: .8, T: .62, v: 180 }),
  sprint: gaitTable('Sprint_Loop', { slow: 3.6, hip: 32.9, bob: .32, fly: .22, lift: .85, pitch: .8, T: .51, v: 220 })
};
// 返回一个完整步态循环的时间和步幅比例
function cadence(f) { const g = GT[f.gait], L = (b => (b.ul + b.ll) / 38.5)(boneOf(f.look)), v = Math.max(18, Math.abs(f.vx) / f.s); let T = g.T * Math.pow(g.v / v, .42), k = v * T / (g.st * L); const mx = f.gait === 'walk' ? 1.32 : 1.15; if (k > mx) { T *= mx / k; k = mx; } f.sk = k; return T; }

// 受击、击飞、倒地、起身
M('hurt', [[0, 'Hit_Head', 0], [.3, 'Hit_Head', .1], [1, 'Hit_Head', .43]], { amp: ['Hit_Head', .43, 3.2], mix: { armF: .35, sword: 1, legs: [[0, .55], [1, .1]] }, add: [[0, { x: -5, to: -.3, hd: -.3, bn: -.05 }], [.35, { x: -7, to: -.2, hd: -.1 }], [1, {}]] });
M('hurt2', [[0, 'Hit_Knockback', 0], [.3, 'Hit_Knockback', .035], [.72, 'Hit_Chest', .12], [1, 'Hit_Chest', .33]], { mix: { sword: 1 }, noY: 1 });
M('air', [[0, 'Hit_Knockback', .07], [.5, 'Hit_Knockback', .17], [1, 'Hit_Knockback', .27]], { noY: 1, flip: false });
M('down', [[0, 'Hit_Knockback', .36], [1, 'Hit_Knockback', .83]], { noY: 1, flip: false });
M('getup', [[0, 'LayToIdle', .12], [.45, 'LayToIdle', .62], [.75, 'LayToIdle', 1.02], [1, 'LayToIdle', 1.3]], { noY: 1, flip: false });
// 起跳、下落、落地、闪避
M('jump', [[0, 'Jump_Start', .12], [.3, 'Jump_Start', .33], [.5, 'Jump_Start', .6], [.75, 'Jump_Loop', .6], [1, 'Jump_Land', 0]], { noY: 1, mix: { sword: 1 } });
M('njump', [[0, 'NinjaJump_Start', .08], [.3, 'NinjaJump_Start', .2], [.6, 'NinjaJump_Start', .5], [1, 'NinjaJump_Land', .04]], { noY: 1, from: 'jump', mix: { sword: 1, legs: [[0, 0], [.7, 0], [1, .6]] } });
M('land', [[0, 'Jump_Land', .12], [.35, 'Jump_Land', .2], [1, 'Jump_Land', .72]], { noY: 1, mix: { sword: 1 } });
M('dash', [[0, 'Shield_Dash', .06], [.7, 'Shield_Dash', .36], [1, 'Shield_Dash', .58]], { mix: { arms: .75 }, add: [[0, { to: .25 }], [.7, { to: .3 }], [1, { to: .1 }]] });
M('slip', [[0, 'Roll', .06], [.6, 'Roll', .17], [1, 'Roll', .2]], { noY: 1, from: 'dash', mix: { arms: .8, legs: .35 } });

// 岳锋：巨剑。蓄力、出剑、收势都来自剑招数据，命中点对齐判定时间
M('sw1', [[0, 'Sword_Attack', .1], [.27, 'Sword_Attack', .31], [.45, 'Sword_Attack', .45], [.68, 'Sword_Attack', .6], [1, 'Sword_Attack', .84]], { add: [[0, {}], [.3, { to: -.15 }], [.48, { to: .12, x: 4 }], [1, { to: .05 }]] });
M('sw2', [[0, 'Sword_Regular_A', .08], [.25, 'Sword_Regular_A', .17], [.43, 'Sword_Regular_A', .25], [.7, 'Sword_Regular_A', .36], [1, 'Sword_Regular_A_Rec', .16]], {});
M('sw3', [[0, 'Sword_Regular_B', .02], [.3, 'Sword_Regular_B', .17], [.48, 'Sword_Regular_B', .262], [.72, 'Sword_Regular_B', .4], [1, 'Sword_Regular_B_Rec', .3]], {});
M('sw4', [[0, 'Sword_Regular_C', .13], [.2, 'Sword_Regular_C', .32], [.44, 'Sword_Regular_C', .55], [.57, 'Sword_Regular_C', .67], [.78, 'Sword_Regular_C', .9], [1, 'Sword_Regular_C', 1.2]], { mix: { y: 1, armF: [[0, 0], [.3, .8], [.5, .6], [.6, .5], [.8, 0]], g: .8 }, add: [[0, {}], [.44, { to: -.25 }], [.59, { to: .2 }], [1, {}]] });
M('sw5', [[0, 'Sword_Dash', .1], [.34, 'Sword_Dash', .22], [.5, 'Sword_Dash', .33], [.76, 'Sword_Dash', .36], [1, 'Sword_Dash', 1.1]], { mix: { armF: [[0, .3], [.3, 1], [.8, 1], [1, .2]] } });
M('rise', [[0, 'Sword_Regular_A', .1], [.27, 'Sword_Regular_A', .175], [.44, 'Sword_Regular_A', .27], [.74, 'Sword_Regular_A', .4], [1, 'Sword_Regular_A_Rec', .3]], { mix: { y: 1 }, add: [[0, {}], [.27, { to: .2 }], [.46, { to: -.25 }], [1, {}]] });
M('stab', [[0, 'NinjaJump_Start', 0], [.3, 'NinjaJump_Start', .2], [.42, 'NinjaJump_Start', .3], [.52, 'NinjaJump_Land', .14], [.8, 'NinjaJump_Land', .3], [1, 'NinjaJump_Land', .42]], { mix: { y: 1, arms: 1 } });
M('raise', [[0, 'Sword_Heavy_Combo', 1.95], [.16, 'Sword_Heavy_Combo', 2.06], [.34, 'Sword_Heavy_Combo', 2.34], [.56, 'Sword_Heavy_Combo', 2.42], [.67, 'Sword_Heavy_Combo', 2.72], [.88, 'Sword_Heavy_Combo', 3], [1, 'Sword_Heavy_Combo', 3.4]], { mix: { armF: [[0, 0], [.2, .6], [.34, 1], [.56, 1], [.67, .8], [1, 0]], to: [[0, .3], [.34, .8], [.58, .8], [.7, .4], [1, 0]], y: 1, g: [[0, 0], [.2, 1], [.9, 1], [1, 0]] } });
M('spin', [[0, 'Sword_Regular_B', .2], [1, 'Sword_Regular_B', .24]], { mix: { arms: 1, hd: 1 } });
M('airslash', [[0, 'NinjaJump_Start', .2], [.22, 'Sword_Attack', .31], [.5, 'Sword_Attack', .47], [1, 'Sword_Attack', .68]], { mix: { legs: .9, rot: 1, armB: .3 }, noY: 1 });

// 赤烈：刺拳、直拳、勾拳用拳法数据；踢和膝撞库里没有，用起跳提膝做底，腿再按招式改
M('p1', [[0, 'Punch_Jab', .1], [.18, 'Punch_Jab', .13], [.4, 'Punch_Jab', .24], [.66, 'Punch_Jab', .38], [1, 'Punch_Jab', .56]], { add: [[0, {}], [.18, { x: -3, to: -.05 }], [.42, { x: 9, to: .28, hd: -.15 }], [.66, { x: 9, to: .26, hd: -.15 }], [1, { x: 2 }]], mix: { legs: [[0, 0], [.4, .7], [.7, .7], [1, 0]] } });
M('p2', [[0, 'Punch_Cross', .1], [.2, 'Punch_Cross', .17], [.41, 'Punch_Cross', .28], [.66, 'Punch_Cross', .42], [1, 'Punch_Cross', .66]], { add: [[0, {}], [.18, { x: -2 }], [.42, { x: 11, to: .34, hd: -.2 }], [.66, { x: 11, to: .3, hd: -.2 }], [1, { x: 2 }]], mix: { legs: [[0, 0], [.4, .6], [.7, .6], [1, 0]] } });
M('hook', [[0, 'Melee_Hook', .08], [.25, 'Melee_Hook', .19], [.45, 'Melee_Hook', .285], [.72, 'Melee_Hook', .4], [1, 'Melee_Hook_Rec', .2]], {});
M('upper', [[0, 'Melee_Hook', .1], [.25, 'Melee_Hook', .2], [.45, 'Jump_Start', .14], [.7, 'Jump_Start', .2], [1, 'Punch_Cross', .8]], { mix: { armF: [[0, .3], [.3, 1], [1, .6]], armB: .6, to: .8, legs: [[0, .6], [.4, .9], [.75, .8], [1, 0]], y: 1, hd: .8 } });
M('kick', [[0, 'Punch_Jab', 0], [.24, 'Jump_Start', .28], [.44, 'Jump_Start', .4], [.64, 'Jump_Start', .44], [1, 'Punch_Jab', .8]], { mix: { legs: [[0, 0], [.24, .7], [.4, 1], [.7, 1], [1, 0]], to: [[0, 0], [.4, 1], [.7, 1], [1, 0]], hd: [[0, 0], [.4, 1], [.7, 1], [1, 0]], arms: [[0, 0], [.4, .5], [.7, .5], [1, 0]], x: 1, pl: 1 }, noY: 1 });
M('knee', [[0, 'Punch_Cross', .1], [.24, 'Jump_Start', .1], [.46, 'Jump_Start', .33], [.72, 'Jump_Start', .4], [1, 'Punch_Cross', .8]], { mix: { legs: [[0, 0], [.4, .8], [.72, .8], [1, 0]], to: [[0, 0], [.3, .6], [.48, .7], [1, 0]], armF: .6, armB: .6, x: 1, y: 1, pl: 1 } });
M('roar', [[0, 'Melee_Hook', .04], [.34, 'Melee_Hook', .19], [.42, 'Melee_Hook', .2], [.5, 'Melee_Hook', .29], [.8, 'Melee_Hook', .42], [1, 'Melee_Hook_Rec', .25]], { mix: { arms: [[0, .4], [.3, 1], [.85, 1], [1, .3]], to: .4 } });
M('charge', [[0, 'Melee_Hook', .03], [1, 'Melee_Hook', .19]], { mix: { armB: .7 } });
M('dive', [[0, 'NinjaJump_Start', 0], [.2, 'NinjaJump_Start', .18], [.82, 'NinjaJump_Start', .5], [1, 'NinjaJump_Land', .2]], { mix: { legs: [[0, 0], [.2, 1], [.85, 1], [1, 0]], rot: 1, y: 1, to: .7, hd: 1, arms: .4 } });

// 夜刃：同一套剑招压低身形、另一手反向展开，节奏更快
const LOW = { to: .18, hd: -.18 };
M('d1', [[0, 'Sword_Regular_C', .5], [.2, 'Sword_Regular_C', .56], [.4, 'Sword_Regular_C', .67], [.7, 'Sword_Regular_C', .8], [1, 'Sword_Regular_C', 1]], { mix: { y: 1, sword: .35 } });
M('d2', [[0, 'Sword_Regular_B', .08], [.2, 'Sword_Regular_B', .18], [.42, 'Sword_Regular_B', .262], [.7, 'Sword_Regular_B', .36], [1, 'Sword_Regular_B', .5]], { mix: { armB: [[0, 0], [.42, .8], [.8, .5], [1, 0]] } });
M('d3', [[0, 'Sword_Regular_A', .1], [.2, 'Sword_Regular_A', .17], [.41, 'Sword_Regular_A', .26], [.72, 'Sword_Regular_A', .38], [1, 'Sword_Regular_A_Rec', .2]], { mix: { y: 1, armB: [[0, 0], [.4, .7], [1, .2]] }, add: [[0, LOW], [.2, { to: .25, hd: -.2 }], [.5, {}], [1, {}]] });
M('d4', [[0, 'Sword_Dash', .06], [.33, 'Sword_Dash', .21], [.47, 'Sword_Dash', .33], [.7, 'Sword_Dash', .5], [1, 'Sword_Dash', .95]], { mix: { armB: .5 }, add: [[0, {}], [.3, LOW], [.6, { to: .15, hd: -.15 }], [1, LOW]] });
M('toss', [[0, 'OverhandThrow', .1], [.28, 'OverhandThrow', .27], [.48, 'OverhandThrow', .41], [.75, 'OverhandThrow', .6], [1, 'OverhandThrow', .92]], {});
M('seal', [[0, 'Spell_Simple_Enter', 0], [.5, 'Crouch_Idle_Loop', .4], [1, 'Crouch_Idle_Loop', 1]], { mix: { arms: 1, hd: 1 }, noY: 1 });
M('sheathe', [[0, 'Sword_Dash', .5], [.45, 'Sword_Dash', .9], [1, 'Sword_Dash', 1.4]], { mix: { arms: [[0, .2], [.5, .5], [1, 1]], armB: .6 } });

// 青羽：拉弓的双臂保持弓手姿势，腰、头和腿的重心转移来自动作数据
M('sh1', [[0, 'Pistol_Shoot', .5], [.45, 'Spell_Simple_Enter', .45], [.54, 'Spell_Simple_Shoot', .05], [1, 'Spell_Simple_Shoot', .5]], { mix: { arms: 1, x: 1, legs: .6, to: .7, hd: .8 }, noY: 1 });
M('sh1b', [[0, 'Crouch_Idle_Loop', 0], [.47, 'Sword_Block', .25], [.54, 'Sword_Block', .35], [1, 'Sword_Block', .7]], { mix: { arms: 1, x: 1, to: .9, hd: 1, legs: .5 }, noY: 1 });
M('sh1c', [[0, 'NinjaJump_Start', 0], [.3, 'NinjaJump_Start', .13], [.54, 'NinjaJump_Start', .2], [1, 'NinjaJump_Land', .5]], { mix: { arms: 1, x: 1, y: 1, to: .9, hd: 1, legs: .4 } });
M('sh2', [[0, 'Sword_Attack', .05], [.3, 'Sword_Attack', .2], [.62, 'Sword_Attack', .31], [.69, 'Hit_Chest', .02], [1, 'Hit_Chest', .3]], { mix: { arms: 1, x: 1, to: .9, hd: 1, legs: .6 }, noY: 1 });
M('shup', [[0, 'NinjaJump_Start', 0], [.2, 'NinjaJump_Start', .02], [.4, 'NinjaJump_Start', .16], [.72, 'NinjaJump_Start', .4], [.82, 'NinjaJump_Land', .18], [1, 'NinjaJump_Land', .7]], { mix: { arms: 1, y: 1, rot: 1, to: .8, hd: 1, legs: .25 } });
M('backflip', [[0, 'NinjaJump_Start', 0], [.2, 'NinjaJump_Start', .2], [.55, 'NinjaJump_Start', .5], [.72, 'NinjaJump_Land', .17], [1, 'NinjaJump_Land', .6]], { mix: { arms: 1, rot: 1, to: .4 }, noY: 1 });

// 敌人：同样来自动作数据，抬手时间按出招预警对齐
M('ehit', [[0, 'Zombie_Scratch', .1], [.36, 'Zombie_Scratch', .4], [.52, 'Zombie_Scratch', .48], [.58, 'Zombie_Scratch', .6], [.64, 'Zombie_Scratch', .68], [.82, 'Zombie_Scratch', .9], [1, 'Zombie_Scratch', 1.3]], { mix: { sword: 1, armF: [[0, .3], [.3, .7], [.66, .6], [1, .3]] } });
M('ethrust', [[0, 'Sword_Dash', 0], [.4, 'Sword_Dash', .18], [.55, 'Sword_Dash', .22], [.63, 'Sword_Dash', .34], [.78, 'Sword_Dash', .44], [1, 'Sword_Dash', 1.3]], { mix: { arms: 1, x: .5, to: .3, legs: .35 } });
M('esweep', [[0, 'Sword_Heavy_Combo', .3], [.5, 'Sword_Regular_B', .17], [.64, 'Sword_Regular_B', .28], [1, 'Sword_Regular_B', .5]], { mix: { arms: .8, to: .4 } });
M('eslam', [[0, 'Sword_Heavy_Combo', 1.95], [.35, 'Sword_Heavy_Combo', 2.3], [.58, 'Sword_Heavy_Combo', 2.4], [.66, 'Sword_Heavy_Combo', 2.72], [.85, 'Sword_Heavy_Combo', 2.95], [1, 'Sword_Heavy_Combo', 3.3]], { mix: { arms: .85, to: .5 } });
M('eleap', [[0, 'NinjaJump_Start', 0], [.3, 'NinjaJump_Start', .01], [.45, 'NinjaJump_Start', .2], [.82, 'NinjaJump_Start', .6], [.86, 'NinjaJump_Land', .15], [1, 'NinjaJump_Land', .3]], { mix: { arms: .9, to: .5 }, noY: 1 });
M('ecast', [[0, 'Spell_Simple_Enter', 0], [.3, 'Spell_Simple_Enter', .5], [.7, 'Spell_Simple_Shoot', .1], [1, 'Spell_Simple_Shoot', .5]], { mix: { armF: .8, sword: 1, armB: .4, to: .4 } });

// 跑步：相位推着动作数据走，速度越快步频越高。不同角色用不同的跑法，武器手单独摆放
const gaitOf = f => {
  const wp = f.look.wp, v = Math.abs(f.vx), was = f.gait === 'jog' || f.gait === 'sprint';
  if (!f.team) return !f.ctl.mx && f.gait ? f.gait : Math.abs(f.ctl.mx) < .9 && v < (was ? 105 : 135) ? 'walk' : wp === 'fist' || wp === 'dagger' ? 'sprint' : 'jog';
  if (wp === 'club') return 'trot'; const B = boneOf(f.look); return v / f.s / (B.ul + B.ll) * 38.5 > (was ? 98 : 112) ? 'jog' : 'walk';
};
function legTo(B, x, y) { // 胯到脚踝的两节 IK，直接给出大腿角和膝弯
  const m = B.ul + B.ll - .15, d0 = Math.hypot(x, y), d = clamp(d0, 9, m), a = Math.atan2(x, y), h = Math.acos(clamp((d * d + B.ul * B.ul - B.ll * B.ll) / (2 * d * B.ul), -1, 1)), t = a + h, kx = B.ul * Math.sin(t), ky = B.ul * Math.cos(t), ex = Math.sin(a) * d, ey = Math.cos(a) * d; return [t, t - Math.atan2(ex - kx, ey - ky)];
}
function runPose(f, out) {
  const wp = f.look.wp, gait = f.gait, G = GT[gait], B = boneOf(f.look), L = (B.ul + B.ll) / 38.5, x = ((f.ph / TAU) % 1 + 1) % 1 * FRAMES, i = x | 0, q = x - i, r0 = G.F[i % FRAMES], r1 = G.F[(i + 1) % FRAMES], r = n => lerp(r0[n], r1[n], q), wk = gait === 'walk', k = f.sk || 1;
  if (gait === 'trot') sample(C.zwalk, x / FRAMES, out); else sample(C[gait], G.us[i % FRAMES], out); out.x = 0;
  const H = (r(0) - Math.max(0, k - 1) * 11) * L - (f.s > 1.4 ? 1.2 : 0), ya = r(2) * L, yb = r(6) * L; [out.lF, out.kF] = legTo(B, r(1) * k * L, H - ya); [out.lB, out.kB] = legTo(B, r(5) * k * L, H - yb);
  out.l1 = out.l2 = out.m1 = out.m2 = 1; out.pF = r(3); out.pB = r(7); f.ct2 = [r0[4], r0[8]];
  out.y = Math.max(0, H - Math.max(B.ul * Math.cos(out.lF) + B.ll * Math.cos(out.lF - out.kF), B.ul * Math.cos(out.lB) + B.ll * Math.cos(out.lB - out.kB)));
  // 手臂随步伐前后摆：s 与对侧腿同步
  const s = clamp((r(5) - r(1)) / 26, -1, 1), arm = (a, e, w) => { out.aF = a; out.eF = e; out.a1 = out.a2 = 1; out.w = w; out.wf = 1; }, off = (a, e) => { out.aB = a; out.eB = e; out.b1 = out.b2 = 1; };
  out.w = out.aF + out.eF + .4; out.wf = 1; out.tw *= .8;
  if (f.s > 1.4) out.to += .14;
  if (wp === 'fist' && wk) { out.to += .08; arm(.15 + s * .22, 1.75, 2); off(.05 - s * .22, 1.75); }
  if (wp === 'bow' || wp === 'ebow') arm((wk ? .25 : .5) + .2 * s, .7, 1 + .15 * s);
  if (wp === 'gsword' || wp === 'halberd') { out.to += wk ? .05 : .1; arm(wk ? -.5 + s * .12 : -.72 + s * .14, .22, wk ? -.84 + s * .05 : -1.12 + s * .07); }
  if (wp === 'jian') { if (wk) { arm(.28 + s * .1, .12, .68 + s * .05); off(-.5 - s * .12, .5); } else { out.to += .12; arm(-.78 + s * .1, .1, -1.24 + s * .05); off(.1 - s * .5, .75); } }
  if (wp === 'long') { if (wk) { arm(.38 + s * .1, .3, .98 + s * .05); off(-.3 - s * .2, .6); } else { out.to += .2; out.hd -= .12; arm(-.7 + s * .12, .14, -1.3 + s * .06); off(.15 - s * .6, .8); } }
  if (wp === 'hammer') { arm(.8 + s * .06, 1.3, 4 + s * .04); out.g = 1; }
  if (wp === 'spear') { arm(.25 + s * .1, .9, 1.75 + s * .04); out.g = 1; }
  if (wp === 'club' || wp === 'sshield') { arm(.9 + s * .18, 1.1, 2.9 + s * .16); if (wp === 'sshield') off(.5, 1); }
  if (wp === 'dagger') { if (wk) { out.to += .22; arm(.1 + s * .2, .35, .35 + s * .2); off(-.15 - s * .2, .35); } else { out.to += .34; out.hd -= .3; arm(-1.1 + s * .1, .15, -1.2); off(-1.3 - s * .1, .15); } }
  if (wp === 'fblade') arm(-.45 + s * .2, .4, -.2);
  return out;
}
// 着地的脚锁死在原地，离地后再平滑放开，所以走路不打滑
function lockFeet(f, dt) {
  if (!f.run || f.y > 1 || !f.ct2) { f.lk = null; return; } const o = f.lk || (f.lk = [{ e: 0 }, { e: 0 }]), j = f.j, c = f.cur, m = 9 * f.s;
  [['kF', 'fF', 'pF'], ['kB', 'fB', 'pB']].forEach(([kn, ft, p], i) => {
    const q = o[i], on = f.ct2[f.lsw ? 1 - i : i], toe = f.x + f.dir * f.s * (j[ft].x + 7 * Math.cos(Math.max(0, c[p])));
    if (on) { if (!q.on || q.d !== f.dir) { q.on = 1; q.d = f.dir; q.x = toe + q.e; } q.e = clamp(q.x - toe, -m, m); q.x = toe + q.e; } else { q.on = 0; q.e *= Math.exp(-dt * 16); }
    if (Math.abs(q.e) > .01) legIK(j, kn, ft, j[ft].x + q.e * f.dir / f.s, j[ft].y, legB(f.look, c, i));
  });
}

// 重做的 16 个技能：手臂、武器和腾空按招式设计，落地段的腰腹和重心转移混入动作数据，不会僵
const MIXG = { arms: 1, x: 1, y: 1, rot: 1, to: .9, hd: 1, legs: .88, g: 1, s: 1, bn: .7 };
M('s_rise', [[0, 'Sword_Regular_A', .08], [.15, 'Sword_Regular_A', .17], [.25, 'Sword_Regular_A', .26], [.38, 'NinjaJump_Start', .25], [.68, 'NinjaJump_Start', .5], [.82, 'NinjaJump_Land', .16], [1, 'NinjaJump_Land', .5]], { mix: MIXG, air: 1 });
M('s_tiger', [[0, 'Melee_Hook', .04], [.32, 'Melee_Hook', .19], [.38, 'Melee_Hook', .2], [.44, 'Melee_Hook', .29], [.72, 'Melee_Hook', .42], [1, 'Melee_Hook_Rec', .25]], { mix: MIXG, air: 1 });
M('s_final', [[0, 'Punch_Cross', .05], [.38, 'Punch_Cross', .17], [.47, 'Punch_Cross', .29], [.78, 'Punch_Cross', .42], [1, 'Punch_Cross', .7]], { mix: MIXG, air: 1 });
M('s_frost', [[0, 'Crouch_Idle_Loop', 0], [.53, 'Sword_Block', .25], [.58, 'Hit_Chest', .02], [1, 'Hit_Chest', .3]], { mix: MIXG, air: 1 });
M('s_flash', [[0, 'Sword_Dash', .06], [.103, 'Sword_Dash', .21], [.191, 'Sword_Dash', .33], [.47, 'Sword_Dash', .5], [.545, 'Sword_Dash', .8], [.87, 'Sword_Dash', .82], [1, 'Sword_Dash', .95]], { mix: MIXG, air: 1 });
// 无尘：剑路和重心按招式设计，腰腹转动混入剑招数据
const MIXC = { arms: 1, x: 1, y: 1, rot: 1, to: .88, hd: 1, legs: .85, g: 1, s: 1, bn: .6 };
M('c1', [[0, 'Sword_Regular_B', .02], [.24, 'Sword_Regular_B', .17], [.4, 'Sword_Regular_B', .262], [.66, 'Sword_Regular_B', .38], [1, 'Sword_Regular_B_Rec', .2]], { mix: MIXC });
M('c2', [[0, 'Sword_Regular_A', .08], [.22, 'Sword_Regular_A', .17], [.4, 'Sword_Regular_A', .26], [.66, 'Sword_Regular_A', .36], [1, 'Sword_Regular_A_Rec', .2]], { mix: MIXC });
M('c3', [[0, 'Sword_Dash', .1], [.24, 'Sword_Dash', .22], [.395, 'Sword_Dash', .33], [.7, 'Sword_Dash', .4], [1, 'Sword_Dash', .9]], { mix: MIXC });
// 剑圣·凌霄
M('y1', [[0, 'Sword_Attack', .1], [.2, 'Sword_Attack', .31], [.39, 'Sword_Attack', .46], [.66, 'Sword_Attack', .6], [1, 'Sword_Attack', .84]], { mix: MIXC });
M('y2', [[0, 'Sword_Regular_A', .08], [.2, 'Sword_Regular_A', .17], [.39, 'Sword_Regular_A', .26], [.66, 'Sword_Regular_A', .36], [1, 'Sword_Regular_A_Rec', .2]], { mix: MIXC });
M('y3', [[0, 'Sword_Regular_B', .02], [.22, 'Sword_Regular_B', .17], [.4, 'Sword_Regular_B', .262], [.66, 'Sword_Regular_B', .38], [1, 'Sword_Regular_B_Rec', .2]], { mix: MIXC });
M('y5', [[0, 'Sword_Dash', .1], [.24, 'Sword_Dash', .22], [.4, 'Sword_Dash', .33], [.7, 'Sword_Dash', .4], [1, 'Sword_Dash', .9]], { mix: MIXC });
