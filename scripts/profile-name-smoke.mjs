// BUG-255 — Settings must offer an editable display name whose handler writes users.name,
// and the write must be one Postgres accepts (2026-11-30 regression: an upsert of { id, name }
// failed on users.email NOT NULL, so no name change ever saved).
// Reads the WORKING TREE (not a git blob). Run: node scripts/profile-name-smoke.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(process.env.PROFILE_NAME_HTML || path.join(root, 'tandem.html'), 'utf8');   // working tree, on purpose
const fail = [];
const modal = html.slice(html.indexOf('id="modal-profile"'));
if (!/<input[^>]*type="text"[^>]*id="profileNameInput"|<input[^>]*id="profileNameInput"[^>]*type="text"/.test(modal)) fail.push('no text input #profileNameInput in the profile modal');
if (!/onclick="saveProfileName\(\)"/.test(modal)) fail.push('no Save Name control wired to saveProfileName()');
const m = html.match(/async function saveProfileName\(\) \{[\s\S]*?\n\}\n/);
if (!m) fail.push('saveProfileName() missing');
else {
  const f = m[0];
  // 2026-11-30 regression: the handler used to UPSERT { id, name }. PostgREST sends that as
  // INSERT ... ON CONFLICT DO UPDATE, and Postgres checks NOT NULL on the proposed INSERT row
  // first, so users.email (NOT NULL, no default) refused every save. It must UPDATE the row.
  if (/from\('users'\)\s*\.upsert\(/.test(f)) fail.push('handler UPSERTs users — Postgres refuses it on users.email NOT NULL (BUG-255 regression)');
  if (!/from\('users'\)\.update\(\{ name \}\)\.eq\('id', currentUser\.id\)\.select\(/.test(f)) fail.push('handler does not UPDATE users.name for the signed-in id and read the row back');
  if (!/!saved\.length/.test(f)) fail.push('handler treats an update that changed no row as success');
  if (!/\.trim\(\)/.test(f) || !/if \(!name\)/.test(f)) fail.push('handler does not reject empty/whitespace');
  if (!/const \{[^}]*\berror\b[^}]*\}/.test(f) || !/if \(error\b/.test(f)) fail.push('handler ignores the write error');
  if (!/myLbRow\.name = name/.test(f)) fail.push('cached leaderboard row not patched (Home would show old name)');
  if (!/renderYouTab\(\)/.test(f) || !/renderDashboard\(\)/.test(f)) fail.push('surfaces not re-rendered');
}
if (!/profileNameInput'\)[\s\S]{0,80}userTargets\?\.name/.test(html)) fail.push('openProfileModal does not prefill from userTargets.name');

// Behaviour (2026-11-30): run the REAL saveProfileName() in vm against a client stub that keeps
// Postgres's order — an upsert is an INSERT first, so every NOT NULL column without a default
// must be in the payload even when the row already exists. Live schema checked read-only
// 2026-11-30: users.name and users.email are NOT NULL with no default.
const NOT_NULL_NO_DEFAULT = ['name', 'email'];
async function runSave(src) {
  const row = { id: 'u1', name: 'Old Name', email: 'a@example.test' };
  const toasts = [], calls = [];
  const stub = {
    from(t) {
      return {
        upsert(payload) { calls.push('upsert'); const miss = NOT_NULL_NO_DEFAULT.filter(c => payload[c] == null);
          return Promise.resolve(miss.length ? { error: { message: `null value in column "${miss[0]}" of relation "${t}" violates not-null constraint` } } : (Object.assign(row, payload), { error: null })); },
        update(patch) { calls.push('update'); return { eq(col, v) { return { select() { const hit = row[col] === v; if (hit) Object.assign(row, patch);
          return Promise.resolve({ data: hit ? [{ id: row.id }] : [], error: null }); } }; } }; },
      };
    },
  };
  const ctx = vm.createContext({
    document: { getElementById: () => ({ value: '  New Name  ' }) },
    currentUser: { id: 'u1' }, sb: stub, PROFILE_NAME_MAX: 40,
    dashboardData: { userTargets: { name: 'Old Name' }, leaderboard: [{ user_id: 'u1', name: 'Old Name' }] },
    showToast: (t) => toasts.push(t), renderDashboard() {}, renderYouTab() {},
  });
  vm.runInContext(src, ctx);
  await vm.runInContext('saveProfileName()', ctx);
  return { row, toasts, calls, lb: ctx.dashboardData.leaderboard[0].name };
}
if (m) {
  const r = await runSave(m[0]);
  if (r.row.name !== 'New Name') fail.push(`behaviour: the stored name is still "${r.row.name}" after Save (toast: ${r.toasts.join(', ') || 'none'})`);
  if (!r.toasts.includes('Name saved')) fail.push(`behaviour: no "Name saved" toast (got: ${r.toasts.join(', ') || 'none'})`);
  if (r.lb !== 'New Name') fail.push('behaviour: the cached leaderboard row still shows the old name');
}

// Other partial upserts into users (found 2026-11-30, NOT changed here: each is its own save
// path and is reported on BUG-255 for its own row). They omit email, so the same Postgres rule
// refuses them too. Listed by handler name; a NEW one fails, a fixed one must leave this list.
const KNOWN_PARTIAL_USERS_UPSERTS = ['saveProfileStats', 'saveProfileNutrition', 'saveProfileAvatar'];
const partial = [];
for (const mm of html.matchAll(/from\('users'\)\s*\.upsert\(\s*\{/g)) {
  let i = html.indexOf('{', mm.index), d = 0, j = i;
  for (; j < html.length; j++) { if (html[j] === '{') d++; else if (html[j] === '}' && --d === 0) break; }
  const body = html.slice(i, j + 1);
  const fn = (html.slice(0, mm.index).match(/function (\w+)\(/g) || []).pop()?.slice(9, -1);
  if (NOT_NULL_NO_DEFAULT.some(c => !new RegExp(`\\b${c}\\s*:`).test(body))) partial.push(fn);
}
for (const fn of partial) if (!KNOWN_PARTIAL_USERS_UPSERTS.includes(fn)) fail.push(`${fn}() upserts users without every NOT NULL column (${NOT_NULL_NO_DEFAULT.join(', ')}): Postgres will refuse it`);
for (const fn of KNOWN_PARTIAL_USERS_UPSERTS) if (!partial.includes(fn)) fail.push(`KNOWN_PARTIAL_USERS_UPSERTS lists ${fn}(), which no longer does a partial users upsert: remove it`);
if (fail.length) { console.error('FAIL BUG-255 profile name:\n - ' + fail.join('\n - ')); process.exit(1); }
console.log(`PASS BUG-255 profile name: Save UPDATEs users.name and the real handler stores "New Name" against a NOT NULL-aware stub; ${KNOWN_PARTIAL_USERS_UPSERTS.length} other partial users upserts carried, none new`);
