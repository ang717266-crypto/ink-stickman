// 读取 glTF 二进制，按时间求出每个关节的世界坐标
const fs = require('fs');
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qv = (q, v) => { const [x, y, z, w] = q, a = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; return [v[0] + 2 * (y * a[2] - z * a[1]), v[1] + 2 * (z * a[0] - x * a[2]), v[2] + 2 * (x * a[1] - y * a[0])]; };
const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let p = 1 - t, q = t; if (d < .9995) { const o = Math.acos(d), n = Math.sin(o); p = Math.sin(p * o) / n; q = Math.sin(q * o) / n; } const r = a.map((v, i) => v * p + b[i] * q * s), l = Math.hypot(...r); return r.map(v => v / l); };
exports.load = file => {
  const b = fs.readFileSync(file), n = b.readUInt32LE(12), J = JSON.parse(b.slice(20, 20 + n)), bin = 28 + n;
  const acc = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], k = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type]; if (a.componentType !== 5126) throw Error('comp'); const st = v.byteStride || k * 4, o = bin + (v.byteOffset || 0) + (a.byteOffset || 0); return Array.from({ length: a.count }, (_, q) => Array.from({ length: k }, (_, z) => b.readFloatLE(o + q * st + z * 4))); };
  const par = []; J.nodes.forEach((d, i) => (d.children || []).forEach(c => par[c] = i)); const order = []; const walk = i => { order.push(i); (J.nodes[i].children || []).forEach(walk); }; J.nodes.forEach((_, i) => par[i] === undefined && walk(i));
  const clips = {};
  for (const a of J.animations) { const ch = {}; for (const c of a.channels) { const s = a.samplers[c.sampler]; (ch[c.target.node] = ch[c.target.node] || {})[c.target.path] = { t: acc(s.input).map(v => v[0]), v: acc(s.output), m: s.interpolation }; }
    const dur = Math.max(...Object.values(ch).flatMap(c => Object.values(c).map(s => s.t[s.t.length - 1])));
    clips[a.name] = { dur, at(t) { const P = [], Q = [], S = [], out = {}; const get = (n, path, d) => { const s = ch[n] && ch[n][path]; if (!s) return d; let i = 0; while (i < s.t.length - 1 && s.t[i + 1] <= t) i++; if (i >= s.t.length - 1 || s.m === 'STEP' || t <= s.t[0]) return s.v[t <= s.t[0] ? 0 : i]; const u = (t - s.t[i]) / (s.t[i + 1] - s.t[i]); return path === 'rotation' ? slerp(s.v[i], s.v[i + 1], u) : s.v[i].map((v, k) => v + (s.v[i + 1][k] - v) * u); };
      for (const i of order) { const d = J.nodes[i], T = get(i, 'translation', d.translation || [0, 0, 0]), R = get(i, 'rotation', d.rotation || [0, 0, 0, 1]), C = get(i, 'scale', d.scale || [1, 1, 1]), p = par[i]; if (p === undefined) { P[i] = T; Q[i] = R; S[i] = C; } else { const v = qv(Q[p], T.map((x, k) => x * S[p][k])); P[i] = P[p].map((x, k) => x + v[k]); Q[i] = qm(Q[p], R); S[i] = C.map((x, k) => x * S[p][k]); } out[d.name] = { p: P[i], q: Q[i] }; } return out; } }; }
  return clips;
};
exports.qv = qv;
