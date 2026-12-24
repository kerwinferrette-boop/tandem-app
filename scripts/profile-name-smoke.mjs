// BUG-255 — Settings must offer an editable display name whose handler writes users.name
// via UPDATE (a partial upsert fails users.email NOT NULL — in-app report 1dbe0f44, 2026-11-30).
// Reads the WORKING TREE (not a git blob). Run: node scripts/profile-name-smoke.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(path.join(root, 'tandem.html'), 'utf8');
const fail = [];
const modal = html.slice(html.indexOf('id="modal-profile"'));
if (!/<input[^>]*type="text"[^>]*id="profileNameInput"|<input[^>]*id="profileNameInput"[^>]*type="text"/.test(modal)) fail.push('no text input #profileNameInput in the profile modal');
if (!/onclick="saveProfileName\(\)"/.test(modal)) fail.push('no Save Name control wired to saveProfileName()');
const m = html.match(/async function saveProfileName\(\) \{[\s\S]*?\n\}\n/);
if (!m) fail.push('saveProfileName() missing');
else {
  const f = m[0];
  // 2026-12-01: this assertion used to REQUIRE upsert({ id, name }) — the exact shape that fails
  // users.email NOT NULL in prod (23502). Editing an existing row is an UPDATE scoped to the
  // signed-in id; scripts/users-write-notnull-smoke.mjs guards the mechanism across every site.
  if (!/from\('users'\)\.update\(\{ name \}\)\.eq\('id', currentUser\.id\)/.test(f)) fail.push('handler does not UPDATE users.name for the signed-in id');
  if (/from\('users'\)\.upsert\(/.test(f)) fail.push('handler upserts a partial users row (fails users.email NOT NULL)');
  if (!/\.trim\(\)/.test(f) || !/if \(!name\)/.test(f)) fail.push('handler does not reject empty/whitespace');
  if (!/\{ data: saved, error \}/.test(f) || !/if \(error \|\| !saved\?\.length\)/.test(f)) fail.push('handler ignores the write error or a 0-row update');
  // 0030 (multiple duels): Home's duel card reads the duel boards, not a leaderboard row; the
  // boards carry my own name, so both cached boards must be patched.
  if (!/\[dashboardData\.homeBoard, dashboardData\.openBoard\]\.forEach\(b => \{ if \(b\?\.people\?\.me\) b\.people\.me\.name = name; \}\)/.test(f)) fail.push('cached duel boards not patched (Home would show old name)');
  if (!/renderYouTab\(\)/.test(f) || !/renderDashboard\(\)/.test(f)) fail.push('surfaces not re-rendered');
}
if (!/profileNameInput'\)[\s\S]{0,80}userTargets\?\.name/.test(html)) fail.push('openProfileModal does not prefill from userTargets.name');
if (fail.length) { console.error('FAIL BUG-255 profile name:\n - ' + fail.join('\n - ')); process.exit(1); }
console.log('PASS BUG-255 profile name affordance + handler present');
