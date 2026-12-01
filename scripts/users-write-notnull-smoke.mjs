#!/usr/bin/env node
/**
 * users-write-notnull-smoke.mjs — guard for the users-table partial-upsert defect
 * (in-app report 1dbe0f44, 2026-11-30: "Why couldn't it save my name change"). Static, no browser.
 *
 * The defect (VERIFIED in prod postgres_logs, 2026-11-30 18:36:45 and 18:36:46 UTC, 20s before the
 * report was filed): `null value in column "email" of relation "users" violates not-null constraint`.
 * saveProfileName() upserted {id, name}. PostgREST's upsert is INSERT ... ON CONFLICT, and Postgres
 * checks NOT NULL on the proposed INSERT row before the conflict arbiter runs, so a partial row fails
 * even though the user's row exists (reproduced on a temp table with the same constraints: 23502).
 * Same mechanism BUG-263 fixed for personal_records, never swept across users. Three more users
 * writes had the identical shape — saveProfileStats, saveProfileNutrition, saveAvatar — and were
 * unawaited, so they toasted success while writing nothing (the BUG-197 silent-write shape).
 *
 * NOT NULL columns of public.users with NO default, read from information_schema on 2026-12-01:
 * name, email. (id defaults to gen_random_uuid(), program_source defaults to 'generated'.)
 * This gate CANNOT see Postgres: if that schema changes, change REQUIRED below in the same commit.
 *
 *   [U1] every client from('users').upsert(...) literal carries every REQUIRED column.
 *        A partial edit of an existing row must use .update(...).eq('id', ...) instead.
 *   [U2] exactly ONE users upsert site exists (onboarding's full-row write). A new one must be
 *        reviewed and enumerated here before it ships.
 *   [U3] every users .update(...) chains .select(...) and reads BOTH the error and the row count — a
 *        0-row UPDATE returns no error, so an error-only check still toasts success over a no-op.
 *        (Council 2026-12-01: 3 of 5 advisors + the independent verifier found the error-only form.)
 *   [U4] the [U3] allowlist has no stale entries.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'tandem.html'), 'utf8');
// Strip // line comments so prose that names a call cannot satisfy or fail a check.
const code = html.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
const REQUIRED = ['name', 'email'];
const fails = [];
const check = (id, ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${msg}`); if (!ok) fails.push(id); };

// Balanced-brace extraction of the first {...} argument after an index.
function objectLiteralAfter(i) {
  const start = code.indexOf('{', i);
  if (start === -1) return '';
  let depth = 0;
  for (let j = start; j < code.length; j++) {
    if (code[j] === '{') depth++;
    else if (code[j] === '}' && --depth === 0) return code.slice(start, j + 1);
  }
  return '';
}

const upserts = [...code.matchAll(/from\('users'\)\s*\.upsert\(/g)].map(m => m.index);
const partial = upserts.filter(i => {
  const lit = objectLiteralAfter(i);
  return !REQUIRED.every(k => new RegExp(`\\b${k}\\s*:`).test(lit));
}).map(i => code.slice(i, i + 90).replace(/\s+/g, ' '));
check('[U1]', partial.length === 0,
  `every users upsert carries ${REQUIRED.join(', ')} (partial: ${partial.length}${partial.length ? ' -> ' + partial.join(' | ') : ''})`);
check('[U2]', upserts.length === 1, `exactly 1 users upsert site (found ${upserts.length})`);

const updates = [...code.matchAll(/from\('users'\)\s*\.update\(/g)].map(m => m.index);
// An UPDATE matching 0 rows resolves with NO error, so reading `error` alone cannot tell a write from
// a no-op. Every users .update() must chain .select(...) and read BOTH the error and the row count.
// ALLOWLIST (reason required per entry): computeCalibration1RMs() — calibration is forbidden scope for
// the unattended loop (loop-config safety.forbidden); its ignored-result update is parked for Kerwin,
// not silently approved. Removing it from this list requires fixing that call in the same commit.
const ALLOW_FN = ['computeCalibration1RMs'];
const enclosingFn = i => { const m = [...code.slice(0, i).matchAll(/function\s+(\w+)\s*\(/g)].pop(); return m ? m[1] : ''; };
const unchecked = [], allowed = [];
for (const i of updates) {
  const stmt = code.slice(i, code.indexOf(';', i));
  const ok = /\.select\(/.test(stmt) && /error/.test(stmt) && /\.length/.test(stmt)
    || /\.select\(/.test(stmt) && (() => { const after = code.slice(i, i + 400); return /if \(error \|\| !\w+\?\.length\)/.test(after); })();
  if (ok) continue;
  if (ALLOW_FN.includes(enclosingFn(i))) { allowed.push(enclosingFn(i)); continue; }
  unchecked.push(code.slice(i, i + 70).replace(/\s+/g, ' '));
}
check('[U3]', unchecked.length === 0,
  `every users .update() chains .select and reads error AND row count (${updates.length} sites; allowlisted: ${allowed.join(',') || 'none'}; unchecked: ${unchecked.length}${unchecked.length ? ' -> ' + unchecked.join(' | ') : ''})`);
check('[U4]', allowed.length === ALLOW_FN.length, `every allowlisted function still has its users update (stale allowlist entries: ${ALLOW_FN.length - allowed.length})`);

if (fails.length) { console.log(`\nusers-write NOT NULL smoke FAILED: ${fails.join(' ')}`); process.exit(1); }
console.log('\nusers-write NOT NULL smoke: all assertions hold');
