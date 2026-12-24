#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// claims-on-origin-shallow-smoke.mjs — BUG-311.
//
// THE DEFECT. On a shallow clone, claims-on-origin.mjs said "the fix does not exist
// yet" about a commit that was on main: it read "cannot see" as "is not there".
//
// HOW. Builds its own throwaway upstream in a temp directory (three commits on main,
// one on a side branch) and runs the WORKING TREE's copy of the gate inside a full
// and a shallow clone of it. No network, and nothing depends on this repo's history
// (CI's own checkout is shallow, SC-53). The "cannot deepen" case uses a git shim on
// PATH that refuses --unshallow and passes everything else through.
//
// DOES NOT COVER: a partial (--filter) clone, or whether a sha's diff holds the fix.
// Run: node scripts/claims-on-origin-shallow-smoke.mjs
// ═══════════════════════════════════════════════════════
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const gate = join(dirname(fileURLToPath(import.meta.url)), 'claims-on-origin.mjs');
const work = mkdtempSync(join(tmpdir(), 'claims-shallow-'));
let failures = 0;
const check = (id, ok, msg, out) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}`);
  if (!ok) { failures++; if (out) console.log(out.replace(/^/gm, '        ')); }
};

const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't',
  GIT_COMMITTER_EMAIL: 't@t', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
// A git hook exports these, and they would point every command below at the real repo.
for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR']) delete env[k];
const git = (cwd, ...a) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

try {
  const up = join(work, 'up');
  mkdirSync(up);
  git(up, 'init', '-q', '-b', 'main');
  const commit = (msg) => { git(up, 'commit', '-q', '--allow-empty', '-m', msg); return git(up, 'rev-parse', 'HEAD'); };
  const old = commit('old fix');
  commit('middle');
  const tip = commit('tip');
  git(up, 'checkout', '-q', '-b', 'side', old);
  const side = commit('never merged');
  git(up, 'checkout', '-q', 'main');

  const clone = (name, ...extra) => {
    const dir = join(work, name);
    git(work, 'clone', '-q', ...extra, `file://${up}`, dir);
    mkdirSync(join(dir, 'scripts'), { recursive: true });
    copyFileSync(gate, join(dir, 'scripts', 'claims-on-origin.mjs'));
    return dir;
  };
  const run = (dir, sha, extraEnv = {}) => {
    const r = spawnSync(process.execPath, [join(dir, 'scripts', 'claims-on-origin.mjs'), sha],
      { cwd: dir, env: { ...env, ...extraEnv }, encoding: 'utf8' });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };
  const shallow = (name) => {
    const dir = clone(name, '--depth', '1');
    if (git(dir, 'rev-parse', '--is-shallow-repository') !== 'true') throw new Error('fixture clone is not shallow');
    return dir;
  };

  // A git that refuses to deepen.
  const shim = join(work, 'shim');
  mkdirSync(shim);
  const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
  writeFileSync(join(shim, 'git'), `#!/bin/sh\nfor a in "$@"; do [ "$a" = "--unshallow" ] && { echo "fatal: refused" >&2; exit 128; }; done\nexec "${real}" "$@"\n`);
  chmodSync(join(shim, 'git'), 0o755);
  const noDeepen = { PATH: `${shim}${delimiter}${process.env.PATH}` };

  const full = clone('full');
  let r = run(full, old);
  check('F1', r.code === 0 && /is on origin\/main/.test(r.out) && !/shallow/i.test(r.out),
    'full clone: a sha on main passes, with no deepening', r.out);
  r = run(full, side);
  check('F2', r.code === 1 && /not an ancestor of origin\/main/.test(r.out) && /does not exist yet/.test(r.out),
    'full clone: a sha that is not on main still fails as before', r.out);

  const s1 = shallow('s1');
  r = run(s1, old);
  check('S1', r.code === 0 && /is on origin\/main/.test(r.out) && /was shallow/.test(r.out),
    'shallow clone: an old sha on main passes after deepening, and says it deepened', r.out);

  const s2 = shallow('s2');
  r = run(s2, side);
  check('S2', r.code === 1 && /does not exist yet/.test(r.out) && !/UNKNOWN|INCONCLUSIVE/.test(r.out),
    'shallow clone that deepens: a sha not on main still fails as a missing fix', r.out);

  const s3 = shallow('s3');
  r = run(s3, old, noDeepen);
  check('U1', r.code === 1 && /UNKNOWN/.test(r.out) && /INCONCLUSIVE/.test(r.out),
    'clone that cannot deepen: an unseen sha is UNKNOWN and exits non-zero', r.out);
  check('U2', !/does not exist|not an ancestor|not a known commit|NOT on origin/.test(r.out),
    'clone that cannot deepen: it never says the fix is missing', r.out);
  r = run(s3, tip, noDeepen);
  check('U3', r.code === 0 && /is on origin\/main/.test(r.out),
    'clone that cannot deepen: a sha it can see is still confirmed', r.out);

  // A single-branch clone of ANOTHER branch has no origin/main ref, and a bare
  // `fetch origin main` only writes FETCH_HEAD (found by the pre-ship review).
  const other = clone('other', '--depth', '1', '--branch', 'side');
  r = run(other, old);
  check('B1', r.code === 0 && /is on origin\/main/.test(r.out),
    'single-branch shallow clone of another branch: a sha on main still passes', r.out);
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (failures) { console.log(`\nclaims-on-origin shallow smoke: ${failures} assertion(s) failed.`); process.exit(1); }
console.log('\nclaims-on-origin shallow smoke: all assertions hold.');
