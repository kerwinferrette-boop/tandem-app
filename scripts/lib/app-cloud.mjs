// app-cloud.mjs — serves the real tandem.html with the real supabase-js client pointed at an in-memory
// cloud: tables of rows with eq/neq filters, insert, patch and delete, and the live unique index on workout_sessions
// (0026: one program workout a day). The one on `sets` (0017: one row per session, lift and set number) was NOT
// applied in production on 2026-12-24, so it is off unless `setsUnique` is set. No triggers, RLS or auth.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Returns { db, table(name), url, fail: { method, table, left }, close }. Set `fail` to refuse the next requests,
// or `lose` (same shape) to apply them and answer with an error, as when a reply never arrives;
// `slow` holds every delete back that many ms.
export async function startAppCloud(ROOT) {
const cloud = { fail: null, lose: null, slow: 0, setsUnique: false };
// ── the cloud: tables of rows with eq filters, insert, patch, delete ──
const same = (a, b, ...k) => k.every(x => a[x] === b[x]), planned = (r) => !['oneoff', 'skipped'].includes(r.session_type);
const clash = { sets: (a, b) => cloud.setsUnique && same(a, b, 'session_id', 'exercise_name', 'set_number'),
  workout_sessions: (a, b) => same(a, b, 'user_id', 'session_date') && planned(a) && planned(b) };
const db = {}; let seq = 0;
const table = (n) => (db[n] ??= []);
const api = http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  const u = new URL(req.url, 'http://x'), name = u.pathname.split('/').pop();
  const lost = cloud.lose && cloud.lose.method === req.method && cloud.lose.table === name && cloud.lose.left-- > 0;
  const send = (code, p) => { if (lost) { code = 500; p = { message: 'reply lost by the test' }; } res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': '*', 'Content-Range': `0-0/${Array.isArray(p) ? p.length : 0}` }); res.end(JSON.stringify(p)); };
  if (req.method === 'OPTIONS') return send(200, {});
  if (!u.pathname.startsWith('/rest/v1/')) return send(200, {});
  if (cloud.slow && req.method === 'DELETE') await new Promise(r => setTimeout(r, cloud.slow));
  const f = [...u.searchParams].filter(([k, v]) => /^(eq|neq)\./.test(v));
  const hit = (r) => f.every(([k, v]) => v.startsWith('eq.') ? String(r[k]) === v.slice(3) : String(r[k]) !== v.slice(4));
  const one = /vnd\.pgrst\.object/.test(req.headers.accept || '');
  const out = (rows) => one ? (rows[0] ? send(200, rows[0]) : send(406, { code: 'PGRST116', message: 'no rows' })) : send(200, rows);
  if (req.method === 'GET' || req.method === 'HEAD') return out(table(name).filter(hit));
  if (cloud.fail && cloud.fail.method === req.method && cloud.fail.table === name && cloud.fail.left-- > 0) return send(500, { message: 'refused by the test' });
  const data = JSON.parse(body || 'null');
  if (req.method === 'POST') {
    const rows = [].concat(data).map(r => ({ id: `${name}-${++seq}`, ...(name === 'workout_sessions' ? { session_type: 'strength' } : {}), ...r }));
    if (rows.some((r, i) => rows.slice(0, i).concat(table(name)).some(o => clash[name]?.(o, r)))) return send(409, { code: '23505', message: 'duplicate key value violates unique constraint' });
    table(name).push(...rows); return out(rows);
  }
  const rows = table(name).filter(hit);
  if (req.method === 'PATCH') {
    if (rows.some(r => table(name).some(o => o !== r && clash[name]?.(o, { ...r, ...data })))) return send(409, { code: '23505', message: 'duplicate key value violates unique constraint' });
    rows.forEach(r => Object.assign(r, data)); return out(rows); }
  db[name] = table(name).filter(r => !rows.includes(r)); return out(rows);
});
await new Promise(r => api.listen(0, '127.0.0.1', r));
const app = http.createServer(async (req, res) => {
  try {
    const p = req.url.split('?')[0];
    if (p === '/__sb.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(await readFile(path.join(ROOT, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'))); }
    let buf = await readFile(path.join(ROOT, p === '/' ? 'tandem.html' : p));
    if (p === '/') buf = Buffer.from(String(buf).replace('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js', '/__sb.js')
      .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '').replace(/const SUPABASE_URL = '[^']*'/, `const SUPABASE_URL = 'http://127.0.0.1:${api.address().port}'`));
    res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'application/javascript' : p === '/' ? 'text/html' : 'application/octet-stream' }); res.end(buf);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => app.listen(0, '127.0.0.1', r));
return Object.assign(cloud, { db, table, url: `http://127.0.0.1:${app.address().port}/`, close() { app.close(); api.close(); } });
}
