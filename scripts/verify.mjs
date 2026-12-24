#!/usr/bin/env node
/**
 * verify.mjs — the ship gate.
 *
 * One command that a human, a commit hook, or the morning loop can run to answer
 * a single question: "is the engine still behaving, not just parsing?"
 *
 * A pure code-read (what the morning routine did) can't see this class of bug —
 * the phantom 47.5 prescription and the phantom PR (2026-07-13) were syntactically
 * valid; they only surface when you RUN the engine against adversarial seeded state
 * (a recycled slot-id holding another movement's set, a desynced local mirror).
 * So the gate is behavioral, not just `node --check`.
 *
 * Each check is a subprocess. We run them all (never short-circuit) so one run
 * reports every failure, then exit non-zero if ANY failed. That non-zero exit is
 * the tripwire the loop keys off of.
 *
 * Add a new invariant?  Drop a *-smoke.mjs in scripts/ and add one line to CHECKS.
 */
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const root = dirname(scriptsDir);

// ── Syntax gate for the inline app block ────────────────────────────────
// tandem.html is HTML, so `node --check` can't read it directly. Extract the
// single bare <script> block (the app; the others carry a src=) and check that.
function syntaxCheckIndex() {
  const html = readFileSync(join(root, 'tandem.html'), 'utf8');
  const open = html.indexOf('<script>');
  const close = html.indexOf('</script>', open);
  if (open === -1 || close === -1) throw new Error('could not locate inline <script> block in tandem.html');
  const block = html.slice(open + '<script>'.length, close);
  const tmp = join(mkdtempSync(join(tmpdir(), 'tandem-verify-')), 'app-block.js');
  writeFileSync(tmp, block);
  execFileSync('node', ['--check', tmp], { stdio: 'inherit' });
}

const CHECKS = [
  { name: 'syntax: programs.js', run: () => execFileSync('node', ['--check', join(root, 'programs.js')], { stdio: 'inherit' }) },
  { name: 'syntax: tandem.html app block', run: syntaxCheckIndex },
  { name: 'validate:programs (Rules 1-5, all day-counts 2-6)', run: () => execFileSync('node', [join(scriptsDir, 'validate-programs.mjs')], { stdio: 'inherit' }) },
  { name: 'C7 smoke (calibrated/derived override, startW precedence)', run: () => execFileSync('node', [join(scriptsDir, 'c7-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'lastsets churn smoke (name-keyed identity, no slot-id inheritance)', run: () => execFileSync('node', [join(scriptsDir, 'lastsets-churn-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'program start smoke (BUG-93 — queue ownership, local dates, start-pointer reset, revert overdue)', run: () => execFileSync('node', [join(scriptsDir, 'program-start-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'cadence smoke (BUG-30 weekday spread — no consecutive/phantom days regression)', run: () => execFileSync('node', [join(scriptsDir, 'cadence-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'duration smoke (EPIC-8b/D28 — short-session isolation drop, byte-identical without it)', run: () => execFileSync('node', [join(scriptsDir, 'duration-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'materializer smoke (EPIC-031 authored-program render contract)', run: () => execFileSync('node', [join(scriptsDir, 'materializer-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'authored-path safety (BUG-59 — injury + equipment tier bind adopted templates)', run: () => execFileSync('node', [join(scriptsDir, 'authored-safety-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'slot reachability (EPIC-026 Wave 2 — no bank entry ships dead, no new orphan tags)', run: () => execFileSync('node', [join(scriptsDir, 'reachability-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'program snapshot (change detector — generated output matches committed baseline)', run: () => execFileSync('node', [join(scriptsDir, 'program-snapshot.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-306 snapshot copy channel (a why/cues edit never moves the structural hash, side outputs included, and always moves copyHash; side-output decisions still move the structural hash)', run: () => execFileSync('node', [join(scriptsDir, 'snapshot-copy-channel-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'doctrine conformance (Notion law — see /DOCTRINE.md)', run: () => execFileSync('node', [join(scriptsDir, 'doctrine.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-128 bottom-nav pin smoke (Playwright — nav stays pinned through scroll + under an open modal)', run: () => execFileSync('node', [join(scriptsDir, 'bug128-bottomnav-pin-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-135 Log tab shape smoke (session_date/date shape drift — no silent drop, no fabricated points) + BUG-149 All time index (every lift ever logged, one-offs and pre-program included, live renderLogTab in vm)', run: () => execFileSync('node', [join(scriptsDir, 'logtab-shape-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-27 calendar-day DST smoke (no off-by-one across spring-forward/fall-back)', run: () => execFileSync('node', [join(scriptsDir, 'calendar-day-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-239 weekday render smoke (Playwright — rendered day is the local day in UTC-negative/positive zones; probe proven red on the pre-fix UTC slice)', run: () => execFileSync('node', [join(scriptsDir, 'weekday-render-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-153 asset freshness smoke (cache-busting wired, HTML always revalidates)', run: () => execFileSync('node', [join(scriptsDir, 'asset-freshness-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-146 day-label smoke (Day N of M tracks the queue, not the calendar slot)', run: () => execFileSync('node', [join(scriptsDir, 'daylabel-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-170 one-off save guard (saveExerciseToCloud never files a oneoff- id into the program session)', run: () => execFileSync('node', [join(scriptsDir, 'oneoff-save-guard-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-49 exercise_name write smoke (no slot-id ever reaches sets.exercise_name)', run: () => execFileSync('node', [join(scriptsDir, 'exercise-name-write-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-57 calibration upsert smoke (runs computeCalibration1RMs — trigger-equal case must still write is_calibrated)', run: () => execFileSync('node', [join(scriptsDir, 'calibration-upsert-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'MOVEMENT_FAMILIES partition (R1-R7 — now wired via movementPatternOf(), BUG-151/D30)', run: () => execFileSync('node', [join(scriptsDir, 'movement-families-check.mjs')], { stdio: 'inherit' }) },
  { name: 'movement-pattern smoke (D30/BUG-151 — no same-pattern compound clash within one session)', run: () => execFileSync('node', [join(scriptsDir, 'movement-pattern-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-178 history-merge smoke (cloud history hydration merges, never overwrites past an empty-guard)', run: () => execFileSync('node', [join(scriptsDir, 'history-merge-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-145 log-window DST smoke (Log tab week/month cutoff is a local calendar-day boundary across spring-forward/fall-back; probes proven red)', run: () => execFileSync('node', [join(scriptsDir, 'logwindow-dst-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-249 days-ago label DST smoke (dashboard PR tag counts whole local calendar days across spring-forward/fall-back in 4 zones incl. half-hour Lord_Howe; pre-fix probe proven red)', run: () => execFileSync('node', [join(scriptsDir, 'daysago-dst-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-250 pointer freshness (every tandem.html:NNNN pointer in doctrine.mjs, programs.js and DOCTRINE.md — prefixed or bare continuation — sits within 30 lines of the symbol its line names; pre-fix probes proven red)', run: () => execFileSync('node', [join(scriptsDir, 'pointer-freshness-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'auth scope smoke (per-account storage isolation, scoped session pointer, anonymous saves nothing)', run: () => execFileSync('node', [join(scriptsDir, 'auth-scope-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-173 muscle-tag vocabulary gate (bank ↔ DB vocabulary agreement; offline vs committed snapshot, live in CI)', run: () => execFileSync('node', [join(scriptsDir, 'muscle-tag-vocabulary-gate.mjs')], { stdio: 'inherit' }) },
  { name: 'bank↔seed freshness (committed seed SQL matches EXERCISE_BANK — does NOT prove it is applied)', run: () => execFileSync('node', [join(scriptsDir, 'bank-seed-freshness.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-188 loadless progression (0-lb logged set coaches reps — no "null lbs"/fabricated "0 lbs" chip; weighted lifts still ladder)', run: () => execFileSync('node', [join(scriptsDir, 'loadless-progression-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-231 per-exercise set ceiling (6 sets/exercise/session — ACSM 2009/Krieger 2010/Hackett 2018; over-ceiling only where the week has no second slot, and never bought below the MEV floor)', run: () => execFileSync('node', [join(scriptsDir, 'per-exercise-cap-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-195 ex-notes persistence (notes kept locally AND reconciled two-way with exercise_notes; name-keyed, scoped, escaped, debounced)', run: () => execFileSync('node', [join(scriptsDir, 'ex-notes-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'B1 swap persistence (user swap durable, name-keyed, legality re-checked at render, undoable; D6b volume credits the substitute)', run: () => execFileSync('node', [join(scriptsDir, 'swap-persistence-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'B2 notes read-back (note date visible on the card; structured "Swap this for me" routes into B1; session-notes cloud fallback reaches the pixel)', run: () => execFileSync('node', [join(scriptsDir, 'notes-readback-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'B4 swap cloud round-trip (swaps pushed with their stored stamp, undo deletes the row, two-way newest-wins hydrate from BOTH cloud paths; every cloud call fails soft)', run: () => execFileSync('node', [join(scriptsDir, 'swap-cloud-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-200 a11y keyboard (every role=button element is operable by Enter and Space)', run: () => execFileSync('node', [join(scriptsDir, 'a11y-keyboard-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-192/194 settings persistence (DB cap survives a reload; stats reach the cloud and the generator)', run: () => execFileSync('node', [join(scriptsDir, 'settings-persistence-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-193 cfg builder (restoreFromCloud and syncFromCloud share one home; injuries survives a restore)', run: () => execFileSync('node', [join(scriptsDir, 'cfg-builder-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'EPIC-63 control reachability walkthrough (Playwright — the fixed controls driven in a real browser, incl. the notes cloud round-trip at the pixel)', run: () => execFileSync('node', [join(scriptsDir, 'control-reachability-walkthrough.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-195 notes round-trip with the REAL supabase-js client (two browser contexts, schema-enforcing PostgREST mock — proves the wire format, not my guess at it)', run: () => execFileSync('node', [join(scriptsDir, 'notes-roundtrip-real-client.mjs')], { stdio: 'inherit' }) },
  { name: 'cfg field parity (every cfg writer survives a cloud rebuild — the BUG-192/193 seam)', run: () => execFileSync('node', [join(scriptsDir, 'cfg-field-parity-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-196 week pointer (the "Today" button actually moves and persists the week)', run: () => execFileSync('node', [join(scriptsDir, 'week-pointer-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'SC-34 column reachability (reads-side: no NEW column written by the app and read by nothing)', run: () => execFileSync('node', [join(scriptsDir, 'column-reachability-smoke.mjs')], { stdio: 'inherit' }) },
  { name: "council forks (BUG-191 lying button deleted at the mechanism; BUG-197 one home for the user colour; BUG-259 the accent is the OWNER's colour, the partner's belongs to the duel)", run: () => execFileSync('node', [join(scriptsDir, 'council-forks-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'QA feed status rule (badge + feed share one open-status home; no un-drainable .neq)', run: () => execFileSync('node', [join(scriptsDir, 'qa-feed-status-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Bug intake without a paid model (in-app reports file the reporter\'s own words to the Notion Bug Log, no paid model API or key on the path, no duplicate page on retry, no guessed Severity, long reports split not lost, sync_failed counted in the QA feed; each assertion proven red individually)', run: () => execFileSync('node', [join(scriptsDir, 'bug-intake-raw-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-119b home-tier isolation coverage (>=2 bicep-primary, shoulders anterior_delt; D18 fallback must not mask a bank gap)', run: () => execFileSync('node', [join(scriptsDir, 'home-tier-isolation-coverage-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-218 tier x focus x slot coverage (every FOCUS_SLOTS slot primary-matched or in the recorded D18 fallback baseline; fallback set may not grow)', run: () => execFileSync('node', [join(scriptsDir, 'tier-isolation-coverage-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'matrix reach detector (1050 combos x per-combo V8 coverage — no NEW dead code, no code live for only one goal AND one day-count, no function lost a goal/day-count)', run: () => execFileSync('node', [join(scriptsDir, 'matrix-reach-detector.mjs')], { stdio: 'inherit' }) },
  { name: 'axis parity (static — every per-goal table carries all 5 goals or is allowlisted with a cited reason; no ghost goal literal; UI exposes exactly the 5 goals in both pickers)', run: () => execFileSync('node', [join(scriptsDir, 'axis-parity-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'seated-leg-curl why (BUG-282: no uncited EMG claim; long-length rationale; Maeo 2021 PMC7969179 cited on the entry)', run: () => execFileSync('node', [join(scriptsDir, 'seated-leg-curl-why-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'calf why provenance (BUG-287: no uncited slow-twitch / high-rep claim; Kinoshita 2023 PMC10753835 cited on seated-calf-raise; standing raise named the main calf builder)', run: () => execFileSync('node', [join(scriptsDir, 'calf-why-provenance-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'why claim citation (BUG-283/292/296: every programs.js why making a measured, population-ranked, superlative, comparative, uniqueness, single-quad-head (VMO), changes-first or unique-stimulus claim carries a citation between its entry start and its why line; claim family pinned by canaries; walk cross-checked by a whole-source count; allowlist must stay live)', run: () => execFileSync('node', [join(scriptsDir, 'why-claim-citation-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'leg extension hip angle (BUG-295: the bank why cites Larsen et al. 2024 inside its own span; reverse-nordic makes no cannot-reach claim. BUG-296: every Leg Extension takes the recline cue from one home, LEG_EXTENSION_RECLINE_CUE, and the static-library fallback emits it === the bank cue)', run: () => execFileSync('node', [join(scriptsDir, 'leg-extension-hip-angle-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'stale build reload (an open app reloads onto a newer live build only when nothing can be lost: real block in vm, real supabase-js client through the request counter)', run: () => execFileSync('node', [join(scriptsDir, 'stale-build-reload-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'why availability (FEAT rationale-per-tier: no EXERCISE_BANK `why` carries anywhere/zero-equipment/accessible phrasing — the one string is shared by every tier the ladder serves)', run: () => execFileSync('node', [join(scriptsDir, 'why-availability-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-81 principles guard (file-side: 0025 migration carries DELETE + re-key + reassign coverage, 0009 error vocabulary, SECURITY DEFINER, cascade pass-through; CANNOT see Postgres — applied state is a human step)', run: () => execFileSync('node', [join(scriptsDir, 'bug81-principles-guard-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'no-emoji gate (Kerwin, 2026-09-30 — no pictograph emoji in UI text; arrows/checks/star/gender-symbols allowlisted)', run: () => execFileSync('node', [join(scriptsDir, 'no-emoji-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-95 core prescription provenance (FORM only - every core entry declares an rxBasis tag; no numeric band, the flat 10 stays UNCITED)', run: () => execFileSync('node', [join(scriptsDir, 'core-rx-provenance-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-290 related lift (vm, 4 worker threads — Kerwin 2026-12-06 "no muscle drops below its floor": 25,200 programs over the persona matrix x every accessory-rotation block x experience {unset, beginner} x duration {unset, 30, 60}; no lift above 6 sets while the bank held a legal related isolation for the muscle it carried, and no muscle-week below the goal\'s MEV that the pinned floor ratchet met; each assertion proven red by its own mutation)', run: () => execFileSync('node', [join(scriptsDir, 'related-lift-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-234 forced-stack classifier audit (independent constructive oracle re-derives feasibility for every lift per-exercise-cap calls "forced"; contradictions ratcheted; secondary-keyed ratchet cells allowlisted with derived reasons)', run: () => execFileSync('node', [join(scriptsDir, 'forced-stack-classifier-audit.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-108 selection reachability (getProgram() output swept over the persona matrix x weeks 1-24: the never-selected bank set may not grow, stale baseline entries fail)', run: () => execFileSync('node', [join(scriptsDir, 'selection-reachability-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-108 inventory reconciliation (every name hard-coded in programs / femalePrograms / SUBSTITUTIONS / PRESS_ALTERNATES / build5 fallback must be an EXERCISE_BANK name, no uncovered name pool, and the two static libraries may not diverge further; ratchet, may not grow; R11: a hard-coded exercise whose name is a bank name must train, per a hand-written record of its why/cues, a muscle group among that bank entry primary groups; R12: per Kerwin 2026-12-14 the two static libraries select the same exercise in every slot)', run: () => execFileSync('node', [join(scriptsDir, 'inventory-reconciliation-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'test port range (every random Playwright test port is in (10080, 32767]: Chromium refuses 10080 with ERR_UNSAFE_PORT, which made EPIC-63 red ~1 run in 400; static, no browser)', run: () => execFileSync('node', [join(scriptsDir, 'test-port-range-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-246 check floor (the suite may not silently shrink — registration count >= committed floor, every registered script present, names unique)', run: () => execFileSync('node', [join(scriptsDir, 'check-floor-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-230/BUG-16 finish-path set integrity (Playwright — a partial set write may not report success: the shortfall is marked, badged and recoverable, the lifted volume is never reduced, and the repair pass is idempotent)', run: () => execFileSync('node', [join(scriptsDir, 'finish-set-integrity-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-255 profile display-name affordance (Settings has an editable name input; handler UPDATEs users.name, rejects empty, patches the cached leaderboard row; static, working tree; probe proven red pre-fix)', run: () => execFileSync('node', [join(scriptsDir, 'profile-name-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'users-write NOT NULL gate (every users upsert carries name+email, exactly 1 upsert site, every users .update() observed; in-app report 1dbe0f44 — prod 23502 on name save 2026-11-30; static, working tree; proven red pre-fix)', run: () => execFileSync('node', [join(scriptsDir, 'users-write-notnull-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-233 D6b mutation record (the MEV floor gate fails when stacked allocation is broken, when the raise loop is disabled, and when the volume accounting is short a credit; documented survivors pinned)', run: () => execFileSync('node', [join(scriptsDir, 'd6b-mutation-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-246 merge parity (commit-graph — no merge may drop a path or a registered check script present in either parent; the PRIMARY mechanism the check floor is only the secondary half of)', run: () => execFileSync('node', [join(scriptsDir, 'merge-parity-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-256 family default (the declared default press outranks spelling: flag/declaration consistency, one default per family, and Flat actually serves Kerwin\'s Day 1 compound slot in 12/12 weeks)', run: () => execFileSync('node', [join(scriptsDir, 'family-default-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-256 d4 display/identity split (a lift\'s DISPLAY name may move, its STORAGE identity may not: resolver behaviour, no display string on any storage path, every render seam resolves, and a real browser card renders "Bench Press" while its data-orig-name is still "Flat Barbell Press")', run: () => execFileSync('node', [join(scriptsDir, 'display-name-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-257 accessory-derivation order independence (a bank name equal to a COMPOUND_PATTERNS canonical key may not let the day-1RM accumulator discard the cross-variant max: one canonical value and one prescribed accessory load across 14 orderings, the collision set pinned, and the two builders of that map in agreement)', run: () => execFileSync('node', [join(scriptsDir, 'accessory-derivation-order-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-260 session resume lookup-error smoke (Playwright — a resume lookup ERROR is unknown, not absent: no second workout_sessions row minted, stored id kept, user told; a genuinely stale id still mints one; proven red on the pre-fix discarded-error code)', run: () => execFileSync('node', [join(scriptsDir, 'session-resume-lookup-error-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-261 skip-then-start (static + vm, no browser — the REAL startOrResumeSession() against a table that enforces the one-program-row-per-day index: a skip no longer blocks Start, a skipped row is never resumed into, 23505 resumes/reopens today\'s row or says why; a skip can never uncount a same-day workout in local history, an open twin cannot uncount a finish, and a server-side completion promotes the local copy so the queue advances; migrations 0026/0027 pinned; every assertion mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'skip-then-start-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-263 PR-write NOT NULL (static — syncPRs() deleted and uncalled; exactly two client personal_records write sites, each carrying every NOT NULL column, because an upsert is an INSERT first and a partial row 400s even when the row exists; mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'pr-write-notnull-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-264 old workouts never move the program (static + vm — Kerwin 2026-11-15: a workout from before the CURRENT program start, of any session type, logs to history but never moves the position; per-user program start, two users with different starts; every position reader, both pointer caches and the resume path apply it; no account id in the rule or the server sweep; mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'old-workout-position-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-201 authored-path experience (an adopted program gives an advanced user the same compound RPE cue the generated engine does, one cue string for both paths, the real call site passes experience; drop-sets deliberately excluded; proven red pre-fix)', run: () => execFileSync('node', [join(scriptsDir, 'authored-experience-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-132 equipment label mirror (static + vm, working tree — the setup card names the tier resolveEquipmentTier() builds from across session x baseline fresh/stale/absent x durable equipment, full_gym repainted; proven red on the raw-sessionStorage block)', run: () => execFileSync('node', [join(scriptsDir, 'equipment-label-mirror-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-241 preflight branch classification (throwaway repo — a branch ahead of main whose tree equals main\'s is listed as tree-identical, not counted as real unmerged work; tree equality only, never a subject line; proven red on the two-bucket classifier)', run: () => execFileSync('node', [join(scriptsDir, 'preflight-branch-classification-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-187 equipment tier resolution (vm, working tree — resolveEquipmentTier() honours a session override only while eq_tier_baseline matches cfg.equipment, else cfg, else full_gym, swept over durable x session x baseline fresh/stale/absent/empty plus named transitions; proven red with the baseline check removed)', run: () => execFileSync('node', [join(scriptsDir, 'equipment-tier-resolution-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-265 duel scoring + colours (static + vm — Kerwin 2026-11-15: skips never score, the duel streak reads liveStreak() not the view\'s stale raw column, both partners always wear their own colour on the Home card and the duel sheet with a two-colour bar; 0028 view counts completed non-void sessions only, sweep covers today, no account id; mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'duel-scoring-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-44 beginner regression (vm — Kerwin 2026-11-15 "A & C": no beginner program prescribes Chin-Up, Pull-Up or Dips across 1050 combos x 24 weeks; every slot whose intermediate twin had Chin-Up/Pull-Up holds Lat Pulldown, Assisted Pull-Up or Band Lat Pulldown; regression table honest; proven red with the swap disabled)', run: () => execFileSync('node', [join(scriptsDir, 'beginner-regression-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-160 rest-day suggestion (static + vm, working tree — Kerwin 2026-11-15 "C, but build A": a rest day shows a walk or mobility suggestion by default, Settings can turn it off, display only with no log/credit/cloud write, content limited to what Kerwin named, the choice survives a cloud rebuild; proven red pre-fix, with the carry removed, and with the default flipped)', run: () => execFileSync('node', [join(scriptsDir, 'rest-day-suggestion-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'design coverage (2026-10-05 warm/modern pass — no uppercase transform, no wide tracking, mono only on allowlisted tabular surfaces, no ALL-CAPS copy)', run: () => execFileSync('node', [join(scriptsDir, 'design-coverage-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Rendered screen coherence (real Chromium, 5 goals x 5 day-counts x 2 sexes — audit 2026-11-16: no visible undefined/NaN/null on Home or the workout day, Home exercise count == workout progress total, Home minutes == day-header minutes, Home name chips are names of today\'s cards, template text and toast messages render as text never markup; each assertion proven red individually)', run: () => execFileSync('node', [join(scriptsDir, 'rendered-screen-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Second weekly exposure (vm — audit 2026-11-17: chest and lats are each a primary mover on >= 2 days at 3/4/5 days for intermediate and advanced full-gym programs across 5 goals x 2 sexes; no chest or lat lift at the 6-set ceiling outside maintenance; the borrowed lift lives only in the Balance Block; other tiers, 2-day, beginners, short sessions and maintenance reported not asserted; mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'second-exposure-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Emphasis program (vm — Kerwin 2026-11-17: a muscle emphasis is what the program is built around, not one extra lift; across 5 emphases x 5 goals x 3-6 days x 2 sexes the emphasised area gains weekly sets vs balanced, no major muscle is newly below its weekly floor, no extra lift above 6 sets; area share and 2-day programs reported not asserted; mutation-tested, E2 never driven red)', run: () => execFileSync('node', [join(scriptsDir, 'emphasis-program-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-141 persona axes coverage (vm + static — the persona matrix sweeps every experience value the generator compares against and durations on both sides of SHORT_SESSION_MAX_MINUTES, full cross-product over all base combos, and persona-matrix actually runs it; stale "experience is not passed" note gone; proven red with the axes narrowed and the sweep unhooked)', run: () => execFileSync('node', [join(scriptsDir, 'persona-axes-coverage-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-251 tap-target floor (static — the shared control classes give every control a 44 x 44 CSS px hit area: .log-chip .tool-btn .wn-reset .rest-skip .sw-btn .ex-note-swap grow, the header .nav-pill keeps its size and takes taps on a centred 44 x 44 ::after overlay; no rule, media query or inline style undoes it; the visual sweep confirms an overlay with elementFromPoint before counting it; each assertion proven red individually)', run: () => execFileSync('node', [join(scriptsDir, 'tap-target-floor-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Goal-card chips (static + vm — handoff 2026-11-17: every chip on the five onboarding goal cards is derived from its one home: reps from PHASES, rest from PHASES restComp, %1RM from PROGRESSION, supersets from SUPERSET_CFG, Zone 2 from a getProgram cardio block; an unknown chip fails; proven red on the pre-fix cards (14 failures) and on a PROGRESSION and a cardio mutation)', run: () => execFileSync('node', [join(scriptsDir, 'goal-chip-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Sex normalizer (static — 2026-11-17: onboarding stores F/M, the profile female/male/other; renderBaselineEstimates compared === \'female\' and showed every woman the men\'s baseline list. No variable named *sex* may be compared to a raw sex literal outside the allowlisted normalizers; use isFemaleSex(). Proven red on the pre-fix tandem.html and on the two inline copies it found in programs.js)', run: () => execFileSync('node', [join(scriptsDir, 'sex-normalizer-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Trim to fit (vm — Kerwin 2026-11-17 "Trim to fit": the chosen session length drops isolation accessories in D28 order while the longest day, estimated with the Schoenfeld 2019 time model, is over it; 1200 programs: no D6b floor or D35 stack cost vs the untrimmed build, estimates monotone in the chosen length, the trim fires for every goal; each assertion proven red by its own mutation)', run: () => execFileSync('node', [join(scriptsDir, 'trim-to-fit-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-276 why-string vs injury filter (vm — no EXERCISE_BANK why-string recommends its exercise for an injury the REAL makeInjuryBlocked bans it for: each recommendation-style sentence is fed to the live filter as injury text; 2 known residual sentences in 2 other entries are listed exactly and may only shrink; detector and live rule proven on the 2026-11-18 Landmine Press sentence; each assertion proven red individually)', run: () => execFileSync('node', [join(scriptsDir, 'why-injury-consistency-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Installable web app (static — 2026-11-30, Dani signed out after 11 days: an iOS home-screen bookmark shares Safari storage and its 7-day cap; the manifest, iOS web-app tags, opaque correctly-sized icons, a scope that contains the app root, and the Netlify public/ copy must all hold or iOS silently falls back to a bookmark; each assertion proven red individually)', run: () => execFileSync('node', [join(scriptsDir, 'pwa-install-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'Inline style theme bypass (static — 2026-11-17 theme pass: no style="" attribute, interpolated declaration string or cssText in tandem.html/programs.js sets a font-size or colour outside a reasoned allowlist; those live in THEME LAYER family 7 text & colour roles; runtime .style colour assignments allowlisted and their total pinned; every role defined once and used; each assertion mutation-tested)', run: () => execFileSync('node', [join(scriptsDir, 'inline-style-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-206 dumbbell cap notice (Playwright — a dumbbell card whose weight is above the declared max-dumbbell cap says so, naming the cap and that weight: weekly tracker at home and full gym, a cap 1 lb under and equal to a weight, the session cap over a different saved cap, a one-off ladder card (heaviest rung), and four in-place swaps incl. a ladder card, a half-pound cap boundary; no notice at/under the cap, on a non-dumbbell card, or with no cap; the LOAD is unchanged pending Kerwin; red on the pre-fix file; the wording check is a word match; BUG-298: a Setup apply refreshes the one-off day notices (cap raised, introduced, lowered) and deleteSet refreshes them, incl. an id gap — the one-off weights are not re-derived and a sync-changed cap is not covered)', run: () => execFileSync('node', [join(scriptsDir, 'dumbbell-cap-notice-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-300 + Set row index (Playwright — on a weighted weekly-tracker card, + Set gives the new row an index no other row on the card uses, and its check button logs the weight typed into it and changes no other row: nothing logged, row 0 logged, every row logged, the middle row deleted first, and + Set tapped twice; red on the pre-fix file; bodyweight/timed rows and the one-off day not covered)', run: () => execFileSync('node', [join(scriptsDir, 'add-set-index-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-302 set logged-state after delete (Playwright — on a weighted weekly-tracker card, after a set is deleted a logged row still un-logs on its check instead of logging twice, and the card shows complete exactly when every row on it is logged: middle row deleted then + Set, + Set on a complete card, the only unlogged row deleted, and one row of several logged; red on the pre-fix file except the deleted-unlogged-row case; bodyweight/timed rows and the one-off day not covered)', run: () => execFileSync('node', [join(scriptsDir, 'set-delete-state-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-224 loop-consumption report self-test (synthetic throwaway git repo with a known answer, no network, no Notion: picked / authored-never-picked / landed-not-authored join, merge-introduced commits dated by the merge, UTC landing days, EXACT vs FLOOR ages incl. a BUG-225 reset-suspected row, uncited and revert landings, cited-id spellings, malformed input and a shallow clone both fail closed; the report against real history is NOT run here — it measures what landed, never whether a loop cycle ran)', run: () => execFileSync('node', [join(scriptsDir, 'loop-consumption-report.mjs'), '--self-test'], { stdio: 'inherit' }) },
  { name: 'One-off place and time, block cards, one superset timer, centred Finish (vm + Playwright — Kerwin 2026-12-24: 432 home-gear days hold only what is there, 324 timed days fit 20/30/45/60 min with compounds kept first, and the real app is tapped through all of it)', run: () => execFileSync('node', [join(scriptsDir, 'oneoff-place-time-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-229 / BUG-303 unfinished workout (Playwright + real supabase-js on an in-memory cloud, across reloads — ticks come back, nothing is logged twice, after two hours the app asks, an old workout is saved on its own day, one-offs kept apart, accounts isolated)', run: () => execFileSync('node', [join(scriptsDir, 'unfinished-workout-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-228 / BUG-223 corrected workouts (Playwright + real supabase-js on an in-memory cloud — a finished workout can be corrected, volume and max follow, a refused save changes nothing, one lift can be reset)', run: () => execFileSync('node', [join(scriptsDir, 'edit-log-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-201 library program settings (Playwright — Days/week is greyed out and says "Set by this program" for library and custom programs, and still works for a generated one)', run: () => execFileSync('node', [join(scriptsDir, 'library-settings-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'ab region why (BUG-308: every upper/lower rectus, abs, abdominal, belly, stomach or six-pack claim line in programs.js is cited on its own line; Sarti 1996, Clark 2003, Gomirato and Grenier 2023)', run: () => execFileSync('node', [join(scriptsDir, 'ab-region-why-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'incline press angle why (BUG-299: every incline-angle why cites PMC7579505 or PMC7449336; no subacromial claim; at least 6 claims seen)', run: () => execFileSync('node', [join(scriptsDir, 'incline-press-angle-why-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-311 claims gate on a shallow clone (throwaway repos, no network: a sha on main passes after deepening; a clone that cannot deepen reports UNKNOWN and never "does not exist"; a sha not on main still fails)', run: () => execFileSync('node', [join(scriptsDir, 'claims-on-origin-shallow-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-309 pulling-grip whys (static — a why or cue sentence in programs.js that names the biceps with a listed word for less, or a listed part of the lats, needs a source in the same string, comments not counted; the biceps half skips entries named Curl; PMC12452428 is not credited to Fonseca; the string walk sees every why; word lists, so other wordings pass; each assertion proven red by its own mutation)', run: () => execFileSync('node', [join(scriptsDir, 'pull-grip-why-smoke.mjs')], { stdio: 'inherit' }) },
  { name: 'BUG-310 recovery banner muscle names (vm — the one-off recovery banner, rendered for every bank exercise under every goal, lists only names from a pinned vocabulary, once each, inside that goal\'s own window; the rendered muscle-week card takes its labels from the same map; each assertion proven red by its own mutation)', run: () => execFileSync('node', [join(scriptsDir, 'recency-banner-names-smoke.mjs')], { stdio: 'inherit' }) },
];

// ── BUG-246: the suite may not silently shrink ───────────────────────────
// On 2026-10-15 merge b6356bf deleted 9 of 55 CHECKS registrations and this file
// cheerfully printed "ALL 46 CHECKS PASS", exit 0: `results.length` reports whatever
// survived, so the summary line measured the damage and called it the suite.
//
// scripts/check-floor-smoke.mjs is registered above and enforces the same floor, plus
// script-existence and name-uniqueness. This assertion is here as well because that
// check cannot police its OWN registration: delete its line from CHECKS and it never
// runs. This runs unconditionally, before any check does. The floor itself has ONE home
// — scripts/fixtures/verify-check-floor.json — which both readers load; neither
// hard-codes it.
{
  const floorFile = join(scriptsDir, 'fixtures', 'verify-check-floor.json');
  let floor;
  try {
    floor = JSON.parse(readFileSync(floorFile, 'utf8')).floor;
  } catch (err) {
    console.error(`\nVERIFY ABORTED — cannot read the committed check floor (${floorFile}): ${err.message}`);
    console.error('This file is the one home for how many checks this suite must register. Restore it; do not delete it to get a green run.');
    process.exit(1);
  }
  if (!Number.isInteger(floor) || floor <= 0) {
    console.error(`\nVERIFY ABORTED — "floor" in ${floorFile} must be a positive integer, got ${JSON.stringify(floor)}.`);
    process.exit(1);
  }
  if (CHECKS.length < floor) {
    console.error(`\nVERIFY ABORTED — this suite registers ${CHECKS.length} checks but the committed floor is ${floor}: ${floor - CHECKS.length} registration(s) have been deleted.`);
    console.error('Restore them. If a check was deliberately retired, lower the floor in scripts/fixtures/verify-check-floor.json IN THE SAME COMMIT, with the reason.');
    console.error('Nothing below this line ran, so no "ALL N CHECKS PASS" can be quoted from this run.');
    process.exit(1);
  }
}

const results = [];
for (const check of CHECKS) {
  process.stdout.write(`\n\u2500\u2500 ${check.name} \u2500\u2500\n`);
  try {
    check.run();
    results.push({ name: check.name, ok: true });
  } catch {
    results.push({ name: check.name, ok: false });
  }
}

const failed = results.filter(r => !r.ok);
console.log('\n\u2550\u2550\u2550 VERIFY SUMMARY \u2550\u2550\u2550');
for (const r of results) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}`);
console.log(failed.length === 0
  ? `\nALL ${results.length} CHECKS PASS — safe to ship.`
  : `\n${failed.length}/${results.length} CHECK(S) FAILED — DO NOT SHIP.`);
process.exit(failed.length === 0 ? 0 : 1);
