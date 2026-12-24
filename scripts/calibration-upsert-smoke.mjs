#!/usr/bin/env node
/**
 * calibration-upsert-smoke.mjs — BUG-57 regression guard.
 *
 * WHAT IT LOCKS DOWN
 * computeCalibration1RMs() gated its personal_records upsert on
 *     .filter(name => best1RMs[name] > (existingMap[name] || 0))
 * which could NEVER pass. `sets` carries the trigger sets_apply_1rm_and_pr, which writes
 * best_estimated_1rm_lbs live DURING the session — so by the time finishSession() reaches
 * this function, the DB already holds the identical calcRM value it is about to compute.
 * existingMap[name] === best1RMs[name], `>` is false, `rows` is empty, NO upsert fires, and
 * is_calibrated / calibration_session_id are never written — while the
 * users.calibration_complete = true write immediately below fires unconditionally.
 * Measured on prod 2026-09-24: Kerwin has calibration_complete = true and 51 PR rows, of
 * which only 6 carry is_calibrated.
 *
 * WHY THIS IS BEHAVIORAL AND NOT A GREP
 * The defect is a predicate that is always false — perfectly valid syntax, and invisible to
 * any source-read that does not also know what the database trigger did first. It is the
 * exact class CLAUDE.md means by "verify by running, not by reading". So this harness slices
 * the REAL computeCalibration1RMs out of tandem.html (no re-implementation) and executes it
 * against the prod-observed condition.
 *
 * SCOPE, stated rather than implied: sb is stubbed. calcRM is the real one.
 *
 * BUG-202 (2026-10-13) removed two assertions from this file and the computeWeekTargets stub
 * they needed: "every row carries week_targets", and "week_targets derived from the STORED
 * best, not the session estimate (400, not 263)". The column was written and read by nothing,
 * so asserting it was CLAUDE.md's worse-than-no-gate case, in this very file.
 * NOTHING WAS LOST, and that is the whole reason the retirement was safe: the invariant the
 * deleted pair was credited with — a genuinely higher historical PR is never regressed to a
 * session estimate — is asserted DIRECTLY below on best_estimated_1rm_lbs ("400 stays 400"),
 * a column the live prescription path really reads. The deleted assertion merely witnessed
 * the same fact a second time, routed through a dead value. Verified by mutation: regress
 * that write to the session estimate and the surviving check fails by name.
 * Council verdict: docs/council/council-forks-2026-10-13-bug191-197-202.md.
 *
 * Run: node scripts/calibration-upsert-smoke.mjs
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(path.join(root, 'tandem.html'), 'utf8');

let failures = 0;
const check = (label, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`); if (!cond) failures++; };

// ── Slice the live functions, no re-implementation ──
function slice(marker) {
  const i = html.indexOf(marker);
  if (i === -1) { console.error(`could not find ${marker}`); process.exit(1); }
  const j = html.indexOf('\n}', i);
  return html.slice(i, j + 2);
}
const calibSrc = slice('async function computeCalibration1RMs(');
const calcRMSrc = slice('function calcRM(');

// ── Stub Supabase: enough to observe what the function would write ──
const SESSION = 'sess-uuid-1';
const USER = 'user-uuid-1';
// Three real sets. The trigger has ALREADY stored the identical calcRM for the first two.
const SESSION_SETS = [
  { exercise_name: 'Barbell Row',     weight_lbs: 135, reps: 10 }, // calcRM -> 180
  { exercise_name: 'Flat Barbell Press', weight_lbs: 155, reps: 8 }, // calcRM -> 196
  { exercise_name: 'Barbell Back Squat', weight_lbs: 225, reps: 5 }, // calcRM -> 263, control
];
const rm = (w, r) => Math.round(w * (1 + r / 30));
const EXISTING = {
  'Barbell Row': rm(135, 10),          // trigger-equal — the prod condition
  'Flat Barbell Press': rm(155, 8),    // trigger-equal
  'Barbell Back Squat': 400,           // genuinely higher historical PR — must not regress
};
// BUG-263: the stored lift behind each EXISTING best. personal_records.achieved_* are NOT NULL.
const EXISTING_LIFT = {
  'Barbell Row':        { achieved_weight_lbs: 135, achieved_reps: 10, achieved_date: '2026-09-20' },
  'Flat Barbell Press': { achieved_weight_lbs: 155, achieved_reps: 8,  achieved_date: '2026-09-20' },
  'Barbell Back Squat': { achieved_weight_lbs: 335, achieved_reps: 6,  achieved_date: '2026-06-01' },
};

function makeCtx(ctxOpts = {}) {
  const captured = { upserts: [], userUpdates: [], toasts: [] };
  const sb = {
    from(table) {
      const api = {
        _t: table, _sel: null,
        select(cols) { this._sel = cols; return this; },
        eq() { return this; },
        in() { return this; },
        single() {
          if (this._t === 'users') return Promise.resolve({ data: { calibration_complete: false } });
          return Promise.resolve({ data: null });
        },
        upsert(rows, opts) { captured.upserts.push({ table: this._t, rows, opts }); return Promise.resolve({ data: rows }); },
        update(patch) { captured.userUpdates.push({ table: this._t, patch }); return this; },
        then(res) {
          if (this._t === 'users') return Promise.resolve({ data: ctxOpts.usersWriteLost ? [] : [{ id: USER }], error: null }).then(res);
          if (this._t === 'sets') return Promise.resolve({ data: SESSION_SETS }).then(res);
          if (this._t === 'personal_records') {
            return Promise.resolve({
              data: Object.entries(EXISTING).map(([exercise_name, v]) => ({ exercise_name, best_estimated_1rm_lbs: v, ...EXISTING_LIFT[exercise_name] }))
            }).then(res);
          }
          return Promise.resolve({ data: null }).then(res);
        },
      };
      return api;
    },
  };
  const ctx = {
    sb, console,
    cfg: { goal: 'build_muscle', weeks: 8 },
    localDateStr: () => '2026-11-15',
    showToast: (m) => captured.toasts.push(m),
    Math, Object, Promise, Number, parseFloat, parseInt,
  };
  vm.createContext(ctx);
  vm.runInContext(calcRMSrc + '\n' + calibSrc, ctx);
  return { ctx, captured };
}

// ── Run the real function ──
const { ctx, captured } = makeCtx();
await ctx.computeCalibration1RMs(SESSION, USER);

const prUpserts = captured.upserts.filter(u => u.table === 'personal_records');
const rows = prUpserts.flatMap(u => u.rows);

check('an upsert to personal_records was issued at all (pre-fix: ZERO — this is the bug)', prUpserts.length === 1);
check(`one row per session exercise (expected 3, got ${rows.length})`, rows.length === 3);
check('every row carries is_calibrated = true', rows.length > 0 && rows.every(r => r.is_calibrated === true));
check('every row carries calibration_session_id', rows.length > 0 && rows.every(r => r.calibration_session_id === SESSION));

const byName = Object.fromEntries(rows.map(r => [r.exercise_name, r]));
check('trigger-equal exercise IS written (the case the old filter silently dropped)',
      !!byName['Barbell Row'] && byName['Barbell Row'].best_estimated_1rm_lbs === rm(135, 10));
check('a genuinely higher historical PR is NOT regressed (400 stays 400)',
      !!byName['Barbell Back Squat'] && byName['Barbell Back Squat'].best_estimated_1rm_lbs === 400);
// BUG-263: an upsert is checked as an INSERT first, so a row missing a NOT NULL column
// 400s (23502) and NOTHING lands — which is what happened to every calibration write in prod.
const NOT_NULL = ['user_id', 'exercise_name', 'best_estimated_1rm_lbs', 'achieved_weight_lbs', 'achieved_reps', 'achieved_date'];
check('BUG-263: every row carries every NOT NULL personal_records column (an upsert is an INSERT first)',
      rows.length > 0 && rows.every(r => NOT_NULL.every(k => r[k] != null)));
check('BUG-263: a kept historical best keeps the lift that earned it (335 x 6 on 2026-06-01), not this session\'s',
      !!byName['Barbell Back Squat'] && byName['Barbell Back Squat'].achieved_weight_lbs === 335
      && byName['Barbell Back Squat'].achieved_reps === 6 && byName['Barbell Back Squat'].achieved_date === '2026-06-01');
check('a calibration flag that saved shows no warning', captured.toasts.length === 0);
{
  const lost = makeCtx({ usersWriteLost: true });
  await lost.ctx.computeCalibration1RMs(SESSION, USER);
  check('a calibration flag that did not save says so (Kerwin 2026-12-24)', lost.captured.toasts.some(t => /Could not save calibration/.test(t)));
}
check('users.calibration_complete is still marked', captured.userUpdates.some(u => u.patch?.calibration_complete === true));

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
