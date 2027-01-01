// 生成一行兑换码配置：node tools/code.js 兑换码 dia=100 coins=1000 frag=20 end=2027-02-01
// 不要把兑换码原文写进仓库
const [raw, ...o] = process.argv.slice(2), n = raw.normalize('NFKC').toUpperCase().replace(/[\s\-_—]/g, '');
const id = require('crypto').createHash('sha256').update('ink-stickman:' + n).digest('hex').slice(0, 16);
console.log(`  { id: '${id}'${o.map(s => { const [k, v] = s.split('='); if (!/^(dia|coins|frag|end)$/.test(k)) throw new Error('不认识 ' + k); return `, ${k}: ${k === 'end' ? `'${v}'` : +v}`; }).join('')} },`);
