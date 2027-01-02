// 注册账号：只要用户名和密码，不收邮箱。密钥只在服务器环境变量里，不会发给网页
// 公开接口（注册前还没有登录凭证），所以关掉 JWT 检查，改由下面的格式检查和限流把关
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = (() => { try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; if (k) return k as string; } catch (_) { /* 用旧变量 */ } return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!; })();
const ADMIN: Record<string, string> = { apikey: KEY, 'content-type': 'application/json', ...(KEY.startsWith('sb_') ? {} : { authorization: 'Bearer ' + KEY }) };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, apikey, authorization, x-client-info', 'access-control-allow-methods': 'POST, OPTIONS' };
const out = (r: string, status = 200) => new Response(JSON.stringify({ r }), { status, headers: { ...CORS, 'content-type': 'application/json' } });
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
// 和网页里的 Acc.mail 必须一致
const mail = async (n: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode('ink-stickman-user:' + n.toLowerCase()))).slice(0, 40) + '@players.ink-stickman.example';
const src = async (ip: string) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(ip))).slice(0, 32);
const ago = (min: number) => encodeURIComponent(new Date(Date.now() - min * 60000).toISOString());
async function count(q: string) { const r = await fetch(`${URL_}/rest/v1/reg_log?select=id&${q}`, { method: 'HEAD', headers: { ...ADMIN, prefer: 'count=exact' } }); if (!r.ok) throw new Error('count ' + r.status); return +(r.headers.get('content-range') || '/0').split('/')[1] || 0; }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return out('bad', 405);
  try {
    const text = await req.text(); if (text.length > 2000) return out('bad', 400);
    let q; try { q = JSON.parse(text); } catch (_) { return out('bad', 400); }
    const name = typeof q?.name === 'string' ? q.name.normalize('NFKC').trim() : '', pw = typeof q?.password === 'string' ? q.password : '';
    if (!/^[\p{Script=Han}A-Za-z0-9_]{2,12}$/u.test(name)) return out('name', 400);
    if (pw.length < 8 || enc.encode(pw).length > 72) return out('password', 400);
    const s = await src((req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown');
    if (await count(`src=eq.${s}&at=gt.${ago(60)}`) >= 10 || await count(`at=gt.${ago(60)}`) >= 300) return out('slow', 429);
    await fetch(`${URL_}/rest/v1/reg_log`, { method: 'POST', headers: { ...ADMIN, prefer: 'return=minimal' }, body: JSON.stringify({ src: s }) });
    await fetch(`${URL_}/rest/v1/reg_log?at=lt.${ago(1440)}`, { method: 'DELETE', headers: ADMIN });
    const r = await fetch(`${URL_}/auth/v1/admin/users`, { method: 'POST', headers: ADMIN, body: JSON.stringify({ email: await mail(name), password: pw, email_confirm: true, user_metadata: { name } }) });
    if (r.ok) { await r.body?.cancel(); return out('ok'); }
    const e = await r.json().catch(() => ({})), c = String(e.error_code || e.code || '');
    if (c === 'email_exists' || c === 'user_already_exists') return out('taken', 409);
    if (c === 'weak_password') return out('password', 400);
    console.error('create user failed', r.status, c); return out('error', 500);
  } catch (e) { console.error(String(e)); return out('error', 500); }
});
