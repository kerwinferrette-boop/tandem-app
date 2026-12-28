#!/usr/bin/env node
/**
 * gate-claim-sweep-smoke.mjs — BUG-227 guard for gate-claim-sweep.mjs.
 *
 * Builds a throwaway repo whose `npm run verify` is a tiny script, commits messages with known
 * claims, and runs the WORKING TREE's copy of the sweep in it. No network, and nothing reads
 * this repo's history (CI's checkout is shallow, SC-53).
 * DOES NOT COVER: the shallow-clone exit, or a real suite that takes minutes.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const sweep = join(dirname(fileURLToPath(import.meta.url)), 'gate-claim-sweep.mjs');
const work = mkdtempSync(join(tmpdir(), 'gate-claim-smoke-'));
const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't',
  GIT_COMMITTER_EMAIL: 't@t', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR']) delete env[k];
let failures = 0;
const check = (id, ok, msg, out) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}`);
  if (!ok) { failures++; if (out) console.log(out.replace(/^/gm, '        ')); }
};

try {
  const repo = join(work, 'repo');
  mkdirSync(join(repo, 'scripts'), { recursive: true });
  const git = (...a) => execFileSync('git', a, { cwd: repo, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '-q', '-b', 'main');
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'f', version: '1.0.0', scripts: { verify: 'node verify.js' } }));
  // The fixture suite: state.txt says how many of its 3 checks fail.
  writeFileSync(join(repo, 'verify.js'), "const x=+require('fs').readFileSync('state.txt','utf8');console.log(x?`${x}/3 CHECK(S) FAILED`:'ALL 3 CHECKS PASS');process.exit(x?1:0);\n");
  const commit = (failing, message) => {
    writeFileSync(join(repo, 'state.txt'), String(failing));
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', message);
    return git('rev-parse', 'HEAD').slice(0, 7);
  };
  const lied = commit(1, 'fix: a\n\nnpm run verify 3/3');
  const honest = commit(0, 'fix: b\n\nALL 3 CHECKS PASS');
  const wrapped = commit(0, 'fix: c\n\nThe full npm run verify\n3/3 PASS.');
  const admitted = commit(1, 'fix: d\n\nnpm run verify → 2/3');
  const sub = commit(0, 'fix: e\n\nwalkthrough 8/8 PASS');
  const prose = commit(0, 'fix: f\n\nSee docs/10/13 notes, the 1/2 split and verify:personas. Gates: see CI.');

  // Spellings the first version missed or misread (found by the independent check).
  const redWord = commit(1, 'fix: h\n\nnpm run verify: 1/3 FAILED');
  const quoted = commit(0, 'fix: i\n\nat base 1/3 CHECK(S) FAILED; fixed now');
  const bare = commit(0, 'fix: j\n\nverify ALL 3 PASS');
  const ofForm = commit(0, 'fix: k\n\nverify green (3/3)');
  const small = commit(0, 'fix: l\n\nguard 3/3 PASS');
  const words = commit(0, 'fix: m\n\n97 checks, all green. Then 12 passed, 0 failed.');
  const two = commit(0, 'fix: n\n\nverify 2/3 before, verify 3/3 after');

  commit(0, 'chore: z, a clean HEAD');

  copyFileSync(sweep, join(repo, 'scripts', 'gate-claim-sweep.mjs'));
  const run = (...a) => {
    const r = spawnSync(process.execPath, [join(repo, 'scripts', 'gate-claim-sweep.mjs'), ...a], { cwd: repo, env, encoding: 'utf8' });
    return { code: r.status, out: `${r.stdout}${r.stderr}`, line: sha => `${r.stdout}`.split('\n').find(l => l.includes(sha)) || '' };
  };

  let r = run('--since', '2000-01-01');
  check('C1', /A \(full-suite tally\) 9, B \(other tally\) 3, C \(none\) 2/.test(r.out), 'buckets for every fixture commit', r.out);
  check('C6', / B /.test(r.line(small)) && / B /.test(r.line(words)), 'small and worded tallies are not missed', r.out);
  check('C2', / A /.test(r.line(wrapped)), 'a claim wrapped across two lines is a full-suite claim', r.out);
  check('C3', / B /.test(r.line(sub)), 'a sub-script tally is a violation too', r.out);
  check('C4', r.line(prose) === '', 'dates, ratios under 4 and verify:personas are not tallies', r.out);
  check('C5', r.code === 0 && !/measured FALSE/.test(r.out), 'clean HEAD without --rerun exits 0', r.out);

  r = run('--since', '2000-01-01', '--rerun');
  check('R1', / FALSE$/.test(r.line(lied)), 'a full-suite claim the suite contradicts is FALSE', r.out);
  check('R2', / TRUE$/.test(r.line(honest)) && / TRUE$/.test(r.line(wrapped)), 'claims the suite confirms are TRUE', r.out);
  check('R3', / TRUE$/.test(r.line(admitted)), 'an honest failing tally is TRUE', r.out);
  check('R4', / NOT RE-RUN$/.test(r.line(sub)), 'a sub-script claim is not re-run', r.out);
  check('R7', / TRUE$/.test(r.line(redWord)), 'an honest "1/3 FAILED" is one failure, not one pass', r.out);
  check('R8', / NOT RE-RUN$/.test(r.line(quoted)) && / NOT RE-RUN$/.test(r.line(two)), 'a quoted earlier red, or two tallies that disagree, is never called FALSE', r.out);
  check('R9', / TRUE$/.test(r.line(bare)) && / TRUE$/.test(r.line(ofForm)), '"ALL N PASS" and "verify green (N/N)" are re-run', r.out);
  check('R5', r.code === 1 && /1 claim\(s\) measured FALSE/.test(r.out), 'a FALSE claim makes the sweep exit 1', r.out);
  check('R6', git('worktree', 'list').split('\n').length === 1, 'the throwaway worktrees are removed');

  commit(0, 'docs: g\n\nALL 3 CHECKS PASS');
  r = run('--since', '2000-01-01');
  check('H1', r.code === 1 && /HEAD's own message carries a tally/.test(r.out), 'a tally in HEAD\'s own message exits 1', r.out);

  r = run('no-such-ref..HEAD');
  check('E1', r.code === 2 && /could not look/.test(r.out), 'a range git cannot read exits 2, not 0', r.out);
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (failures) { console.log(`\ngate-claim sweep smoke: ${failures} assertion(s) failed.`); process.exit(1); }
console.log('\ngate-claim sweep smoke: all assertions hold.');
