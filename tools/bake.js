// 把 3D 动作库（glTF 二进制，CC0，作者 Quaternius）烘焙成侧面火柴人用的 js/mocap.js
// 用法：node tools/bake.js UAL1_Standard.glb UAL2_Standard.glb
const fs = require('fs'), path = require('path'), { load, qv } = require('./fk.js');
const [A, B] = process.argv.slice(2).map(load);
const USE = ['Crouch_Idle_Loop', 'Hit_Chest', 'Hit_Head', 'Idle_Loop', 'Jog_Fwd_Loop', 'Jump_Land', 'Jump_Loop', 'Jump_Start', 'Pistol_Shoot', 'Punch_Cross', 'Punch_Jab', 'Roll', 'Spell_Simple_Enter', 'Spell_Simple_Shoot', 'Sprint_Loop', 'Sword_Attack', 'Sword_Idle', 'Walk_Loop', 'Hit_Knockback', 'LayToIdle', 'Melee_Hook', 'Melee_Hook_Rec', 'NinjaJump_Land', 'NinjaJump_Start', 'OverhandThrow', 'Shield_Dash', 'Slide_Start', 'Sword_Block', 'Sword_Dash', 'Sword_Heavy_Combo', 'Sword_Regular_A', 'Sword_Regular_A_Rec', 'Sword_Regular_B', 'Sword_Regular_B_Rec', 'Sword_Regular_C', 'TreeChopping_Loop', 'Zombie_Idle_Loop', 'Zombie_Scratch', 'Zombie_Walk_Fwd_Loop'];
// 每一帧存的参数。a1..m2 是各节骨头投影到侧面后的长度比例，靠它保留 3D 转身的透视感
const K = ['x', 'y', 'to', 'hd', 'bn', 'ts', 'tw', 'aF', 'eF', 'a1', 'a2', 'aB', 'eB', 'b1', 'b2', 'lF', 'kF', 'l1', 'l2', 'lB', 'kB', 'm1', 'm2', 'w', 'wf'];
const YAW = 22 * Math.PI / 180, LEG = 38.5, S = Math.sin, C = Math.cos;
const P2 = p => [p[2] * C(YAW) + p[0] * S(YAW), p[1]]; // 侧面机位，略微转向镜头
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const out = {}; let bytes = 0;
for (const n of USE) {
  const c = A[n] || B[n], N = Math.max(2, Math.round(c.dur * 30) + 1), rows = []; let prev = null;
  for (let i = 0; i < N; i++) {
    const J = c.at(c.dur * i / (N - 1)), p = k => J[k].p, hip = mid(p('thigh_l'), p('thigh_r')), sh = mid(p('upperarm_l'), p('upperarm_r')), sc = LEG / (dist(p('thigh_r'), p('calf_r')) + dist(p('calf_r'), p('foot_r')));
    const bone = (a, b) => { const u = P2(a), v = P2(b), dx = v[0] - u[0], dy = u[1] - v[1]; return [Math.atan2(dx, dy), Math.hypot(dx, dy) / dist(a, b)]; };
    const r = {}, h2 = P2(hip), s2 = P2(sh), tl = dist(hip, sh); r.x = h2[0] * sc;
    r.y = Math.max(0, Math.min(p('foot_l')[1], p('foot_r')[1], p('calf_l')[1], p('calf_r')[1], hip[1], p('Head')[1]) - .105) * sc;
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
  bytes += b.length; out[n] = { d: +c.dur.toFixed(4), n: N, s: b.toString('base64') };
}
fs.writeFileSync(path.join(__dirname, '../js/mocap.js'), `// 由 tools/bake.js 生成，请勿手改。动作来源：Quaternius Universal Animation Library 1 和 2（CC0 1.0）\nconst MOCAP_KEYS = ${JSON.stringify(K)};\nconst MOCAP = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n')}\n};\n`);
console.log(USE.length, '段', bytes, '字节');
