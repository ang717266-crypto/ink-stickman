// 把 3D 动作库（glTF 二进制，CC0，作者 Quaternius）烘焙成侧面火柴人用的 js/mocap.js
// 用法：node tools/bake.js UAL1_Standard.glb UAL2_Standard.glb
const fs = require('fs'), path = require('path'), { load, qv } = require('./fk.js');
const [A, B] = process.argv.slice(2).map(load);
const USE = ['Crouch_Idle_Loop', 'Hit_Chest', 'Hit_Head', 'Idle_Loop', 'Jog_Fwd_Loop', 'Jump_Land', 'Jump_Loop', 'Jump_Start', 'Pistol_Shoot', 'Punch_Cross', 'Punch_Jab', 'Roll', 'Spell_Simple_Enter', 'Spell_Simple_Shoot', 'Sprint_Loop', 'Sword_Attack', 'Sword_Idle', 'Walk_Loop', 'Hit_Knockback', 'LayToIdle', 'Melee_Hook', 'Melee_Hook_Rec', 'NinjaJump_Land', 'NinjaJump_Start', 'OverhandThrow', 'Shield_Dash', 'Slide_Start', 'Sword_Block', 'Sword_Dash', 'Sword_Heavy_Combo', 'Sword_Regular_A', 'Sword_Regular_A_Rec', 'Sword_Regular_B', 'Sword_Regular_B_Rec', 'Sword_Regular_C', 'TreeChopping_Loop', 'Zombie_Idle_Loop', 'Zombie_Scratch', 'Zombie_Walk_Fwd_Loop'];
// 每一帧存的参数。a1..m2 是各节骨头投影到侧面后的长度比例，靠它保留 3D 转身的透视感
const K = ['x', 'y', 'to', 'hd', 'bn', 'ts', 'tw', 'aF', 'eF', 'a1', 'a2', 'aB', 'eB', 'b1', 'b2', 'lF', 'kF', 'l1', 'l2', 'lB', 'kB', 'm1', 'm2', 'w', 'wf', 'pF', 'pB'];
const REST = Math.atan2(.08, .15), TOE = 7; // 脚放平时脚踝到脚掌的角度；游戏里脚掌的长度
const GAIT = ['Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Zombie_Walk_Fwd_Loop'];
const YAW = 22 * Math.PI / 180, LEG = 38.5, S = Math.sin, C = Math.cos;
const P2 = p => [p[2] * C(YAW) + p[0] * S(YAW), p[1]]; // 侧面机位，略微转向镜头
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const out = {}; let bytes = 0;
for (const n of USE) {
  const c = A[n] || B[n], N = Math.max(2, Math.round(c.dur * 30) + 1), rows = [], gait = []; let prev = null;
  for (let i = 0; i < N; i++) {
    const J = c.at(c.dur * i / (N - 1)), p = k => J[k].p, hip = mid(p('thigh_l'), p('thigh_r')), sh = mid(p('upperarm_l'), p('upperarm_r')), sc = LEG / (dist(p('thigh_r'), p('calf_r')) + dist(p('calf_r'), p('foot_r')));
    const bone = (a, b) => { const u = P2(a), v = P2(b), dx = v[0] - u[0], dy = u[1] - v[1]; return [Math.atan2(dx, dy), Math.hypot(dx, dy) / dist(a, b)]; };
    const r = {}, h2 = P2(hip), s2 = P2(sh), tl = dist(hip, sh); r.x = h2[0] * sc;
    // 脚掌角度（脚尖朝下为正）和脚踝离地高度：踮脚时脚尖仍踩在地上
    const foot = q => { const a = p('foot_' + q), b = p('ball_' + q), fw = b[2] - a[2], h = Math.hypot(b[0] - a[0], fw) * (fw < -.03 ? -1 : 1), f = Math.atan2(a[1] - b[1], h) - REST; return { f: Math.max(-1.6, Math.min(1.9, f)), y: Math.max(0, f > 0 ? (b[1] - .02) * sc + TOE * S(Math.min(f, 1.5)) : (a[1] - .1) * sc), x: (a[2] - hip[2]) * sc, b: b[1], a: a[1], bx: (b[2] - hip[2]) * sc }; };
    const fr = foot('r'), fl = foot('l'); r.pF = fr.f; r.pB = fl.f;
    r.y = Math.min(fr.y, fl.y, ...['calf_l', 'calf_r'].map(k => Math.max(0, p(k)[1] - .105) * sc), Math.max(0, hip[1] - .105) * sc, Math.max(0, p('Head')[1] - .105) * sc);
    gait.push([(hip[1] - .1) * sc, fr, fl]);
    r.to = Math.atan2(s2[0] - h2[0], s2[1] - h2[1]); r.ts = Math.hypot(s2[0] - h2[0], s2[1] - h2[1]) / tl;
    const m2 = P2(p('spine_02')), pr = (m2[0] - h2[0]) * C(r.to) - (m2[1] - h2[1]) * S(r.to), al = ((m2[0] - h2[0]) * S(r.to) + (m2[1] - h2[1]) * C(r.to)) / (tl * r.ts || 1); r.bn = Math.max(-.3, Math.min(.3, pr / tl / Math.max(.5, 4 * al * (1 - al))));
    const up = qv(J.Head.q, [0, .14, 0]), nk = P2(p('neck_01')), ht = P2(p('Head').map((v, k) => v + up[k])), ha = Math.atan2(ht[0] - nk[0], ht[1] - nk[1]);
    const a = P2(p('upperarm_r')), b = P2(p('upperarm_l')); r.tw = ((a[0] - b[0]) * C(r.to) + -(a[1] - b[1]) * S(r.to)) / 2 * sc / 5;
    const limb = (o, e, h, A, E, u, l, sg) => { const q = bone(p(o), p(e)), w = bone(p(e), p(h)); r[A] = q[0]; r[u] = q[1]; r[E] = sg * (w[0] - q[0]); r[l] = w[1]; };
    limb('upperarm_r', 'lowerarm_r', 'hand_r', 'aF', 'eF', 'a1', 'a2', 1); limb('upperarm_l', 'lowerarm_l', 'hand_l', 'aB', 'eB', 'b1', 'b2', 1);
    limb('thigh_r', 'calf_r', 'foot_r', 'lF', 'kF', 'l1', 'l2', -1); limb('thigh_l', 'calf_l', 'foot_l', 'lB', 'kB', 'm1', 'm2', -1);
    [r.w, r.wf] = bone(p('pinky_01_r'), p('index_01_r'));
    const near = (v, t) => { while (v - t > Math.PI) v -= 2 * Math.PI; while (v - t < -Math.PI) v += 2 * Math.PI; return v; };
    if (prev) for (const k of ['to', 'aF', 'aB', 'lF', 'lB', 'w', 'eF', 'eB', 'kF', 'kB']) r[k] = near(r[k], prev[k]); else { for (const k of ['eF', 'eB']) r[k] = near(r[k], .9); for (const k of ['kF', 'kB']) r[k] = near(r[k], .6); }
    r.hd = near(ha, r.to) - r.to * .6; prev = r; rows.push(r);
  }
  const b = Buffer.alloc(N * K.length * 2); rows.forEach((r, i) => K.forEach((k, q) => b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r[k] * (k === 'x' || k === 'y' ? 100 : 1000)))), (i * K.length + q) * 2)));
  if (GAIT.includes(n)) { // 走和跑：另存胯高、两脚的位置、角度和着地标记，运行时按移动速度调整步幅
    const M = N - 1, lo = Math.min(...gait.flatMap(g => [g[1].b, g[2].b])), on = (i, q) => (z => z.b < lo + .035 || z.a < .135)(gait[(i + M) % M][q]), v = [];
    for (let i = 0; i < M; i++) for (const q of [1, 2]) if (on(i, q) && on(i + 1, q)) v.push(gait[i][q].bx - gait[(i + 1) % M][q].bx); v.sort((a, b) => a - b);
    var extra = { st: +(v.slice(v.length * .2 | 0, Math.ceil(v.length * .8)).reduce((a, b) => a + b, 0) / (Math.ceil(v.length * .8) - (v.length * .2 | 0)) * M).toFixed(1), g: gait.slice(0, M).map((g, i) => [g[0], g[1].x, g[1].y, g[1].f, +on(i, 1), g[2].x, g[2].y, g[2].f, +on(i, 2)].map(x => +x.toFixed(2))) };
    console.log(n, '步幅', extra.st, '周期', c.dur.toFixed(2), '着地', v.length / M / 2);
  } else extra = {};
  bytes += b.length; out[n] = { d: +c.dur.toFixed(4), n: N, s: b.toString('base64'), ...extra };
}
fs.writeFileSync(path.join(__dirname, '../js/mocap.js'), `// 由 tools/bake.js 生成，请勿手改。动作来源：Quaternius Universal Animation Library 1 和 2（CC0 1.0）\nconst MOCAP_KEYS = ${JSON.stringify(K)};\nconst MOCAP = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n')}\n};\n`);
console.log(USE.length, '段', bytes, '字节');
