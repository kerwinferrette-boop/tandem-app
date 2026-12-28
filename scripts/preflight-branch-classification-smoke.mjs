#!/usr/bin/env node
/**
 * preflight-branch-classification-smoke.mjs — BUG-241 guard.
 *
 * WHY: scripts/preflight.mjs sorted every remote branch into "merged" (an ancestor of
 * origin/main) or "UNMERGED — real unmerged work". A branch that is AHEAD of main but whose
 * tree is byte-identical to main's carries zero content, yet it was reported under the same
 * banner as genuine unmerged work: the exact loss pattern this project has paid for twice,
 * raised as a false alarm, which teaches readers to scroll past the real one.
 *
 * HOW: builds a throwaway repo in a temp dir (never this working tree) with a bare "origin"
 * holding main plus three fixture branches, copies the WORKING-TREE scripts/preflight.mjs into
 * it, runs it, and reads its output:
 *   content   — ahead of main, tree differs        → must be counted UNMERGED and listed
 *   identical — ahead of main, tree equals main's  → must NOT be counted UNMERGED; listed
 *                                                    as tree-identical with the shared tree
 *   merged    — an ancestor of main                → merged, as before
 * Tree equality is the only test (`<ref>^{tree}` vs `origin/main^{tree}`), never a subject line.
 *
 * BUG-313: a shallow clone read a merged branch as real unmerged work. One fixture per way the
 * clone can be shaped (SC-103), all cloned from the same throwaway origin:
 *   full clone                                  → the assertions above
 *   --depth 1, all branches, deepen works       → merged-fixture counted merged
 *   --depth 1, all branches, deepen refused     → nothing counted UNMERGED; both listed as
 *                                                 cannot-tell; tree-identical still listed
 *   --depth 1 single branch (merged-fixture),
 *   so no origin/main ref, deepen works         → origin/main is fetched; merged-fixture merged,
 *                                                 the other branches stay "unfetched"
 *   the same, deepen refused                    → still merged (fetching main reaches the tip;
 *                                                 a yes from a shallow clone is reliable)
 * DOES NOT COVER: partial (--filter) clones, or the ahead/behind counts preflight prints for
 * HEAD in a clone that stays shallow.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const tmp = mkdtempSync(join(tmpdir(), 'preflight-smoke-'));
const env = { ...process.env, GIT_AUTHOR_NAME: 'smoke', GIT_AUTHOR_EMAIL: 'smoke@example.invalid',
  GIT_COMMITTER_NAME: 'smoke', GIT_COMMITTER_EMAIL: 'smoke@example.invalid', GIT_CONFIG_NOSYSTEM: '1', HOME: tmp };
const g = (cwd, ...a) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const fails = [];
try {
  const origin = join(tmp, 'origin.git'), work = join(tmp, 'work');
  g(tmp, 'init', '-q', '--bare', '-b', 'main', origin);
  g(tmp, 'clone', '-q', origin, work);
  g(work, 'checkout', '-q', '-b', 'main');
  writeFileSync(join(work, 'a.txt'), 'one\n'); g(work, 'add', '.'); g(work, 'commit', '-q', '-m', 'base');
  g(work, 'branch', 'merged-fixture');                                   // ancestor of main
  writeFileSync(join(work, 'a.txt'), 'two\n'); g(work, 'commit', '-q', '-am', 'main advances');
  g(work, 'commit', '-q', '--allow-empty', '-m', 'main advances again, so --depth 1 cannot see the base');
  g(work, 'push', '-q', 'origin', 'main', 'merged-fixture');
  g(work, 'checkout', '-q', '-b', 'identical-fixture');
  g(work, 'commit', '-q', '--allow-empty', '-m', 'restore everything (subject says content, tree says none)');
  g(work, 'push', '-q', 'origin', 'identical-fixture');
  g(work, 'checkout', '-q', '-b', 'content-fixture', 'main');
  writeFileSync(join(work, 'b.txt'), 'real work\n'); g(work, 'add', '.'); g(work, 'commit', '-q', '-m', 'real work');
  g(work, 'push', '-q', 'origin', 'content-fixture');
  g(work, 'checkout', '-q', 'main');
  g(work, 'fetch', '-q', 'origin');
  const mainTree = g(work, 'rev-parse', 'origin/main^{tree}');

  mkdirSync(join(work, 'scripts'));
  copyFileSync(join(root, 'scripts', 'preflight.mjs'), join(work, 'scripts', 'preflight.mjs'));
  const out = execFileSync('node', [join(work, 'scripts', 'preflight.mjs'), '--branches'],
    { cwd: work, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

  const triage = (out.match(/branch triage — ([^\n]+)/) || [])[1] || '';
  const unmergedN = Number((triage.match(/(\d+) UNMERGED/) || [])[1]);
  const banner = (out.match(/remote branch\(es\) carry commits NOT on main[\s\S]*?Check these before/) || [''])[0];
  if (!triage) fails.push('no "branch triage" line in preflight output');
  if (unmergedN !== 1) fails.push(`expected exactly 1 UNMERGED (content-fixture), triage says: "${triage}"`);
  if (!banner.includes('content-fixture')) fails.push('content-fixture is not listed under the unmerged-work banner');
  if (banner.includes('identical-fixture')) fails.push('identical-fixture (tree-identical to main) is listed as real unmerged work');
  if (banner.includes('merged-fixture')) fails.push('merged-fixture (an ancestor of main) is listed as unmerged');
  const identLine = out.split('\n').find(l => l.includes('identical-fixture')) || '';
  if (!identLine) fails.push('identical-fixture is not reported at all (it should be listed as tree-identical)');
  else if (!identLine.includes(mainTree.slice(0, 7))) fails.push(`identical-fixture line does not show the shared tree ${mainTree.slice(0, 7)}: "${identLine.trim()}"`);
  if (!/tree-identical/.test(triage)) fails.push(`triage line does not count tree-identical branches: "${triage}"`);

  // ── BUG-313: shallow clone shapes ──
  const shim = join(tmp, 'shim');
  mkdirSync(shim);
  const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
  writeFileSync(join(shim, 'git'), `#!/bin/sh\nfor a in "$@"; do [ "$a" = "--unshallow" ] && { echo "fatal: refused" >&2; exit 128; }; done\nexec "${real}" "$@"\n`);
  chmodSync(join(shim, 'git'), 0o755);
  const noDeepen = { PATH: `${shim}${delimiter}${process.env.PATH}` };
  const shape = (name, cloneArgs, extraEnv) => {
    const dir = join(tmp, name);
    g(tmp, 'clone', '-q', '--depth', '1', ...cloneArgs, `file://${origin}`, dir);
    if (g(dir, 'rev-parse', '--is-shallow-repository') !== 'true') throw new Error(`${name}: fixture clone is not shallow`);
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(root, 'scripts', 'preflight.mjs'), join(dir, 'scripts', 'preflight.mjs'));
    const o = execFileSync('node', [join(dir, 'scripts', 'preflight.mjs'), '--branches'],
      { cwd: dir, env: { ...env, ...extraEnv }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const t = (o.match(/branch triage — ([^\n]+)/) || [])[1] || '';
    const n = label => Number((t.match(new RegExp(`(\\d+) ${label}`)) || [0, 0])[1]);
    const block = start => (o.match(new RegExp(`${start}[\\s\\S]*?(?=\\n    •|\\n  Rule:|$)`)) || [''])[0];
    return { t, n, unmergedBlock: block('carry commits NOT on main'), unknownBlock: block('could not be checked against main') };
  };
  const want = (id, ok, r) => { if (!ok) fails.push(`${id} — triage: "${r.t}"`); };

  let r = shape('deepens', ['--no-single-branch']);
  want('shallow that deepens: merged-fixture must count as merged', r.n('merged') === 1 && r.n('UNMERGED') === 1 && r.n('cannot tell') === 0
    && r.unmergedBlock.includes('content-fixture') && !r.unmergedBlock.includes('merged-fixture'), r);

  r = shape('stuck', ['--no-single-branch'], noDeepen);
  want('shallow that cannot deepen: nothing may count as UNMERGED', r.n('UNMERGED') === 0 && r.n('cannot tell') === 2 && r.n('tree-identical') === 1
    && r.unknownBlock.includes('merged-fixture') && r.unknownBlock.includes('content-fixture') && !r.unmergedBlock, r);

  r = shape('single', ['--branch', 'merged-fixture']);
  want('single-branch shallow clone, deepen works: merged-fixture merged, the rest unfetched', r.n('merged') === 1 && r.n('UNMERGED') === 0
    && r.n('unfetched') === 2 && r.n('cannot tell') === 0, r);

  r = shape('single-stuck', ['--branch', 'merged-fixture'], noDeepen);
  // Here the fetch of main itself reaches the branch tip, and a yes from a shallow clone is reliable.
  want('single-branch shallow clone, deepen refused: a tip main\'s fetch reaches is still merged', r.n('merged') === 1 && r.n('UNMERGED') === 0, r);
} catch (e) {
  fails.push(`harness error: ${String(e && e.message || e).split('\n')[0]}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log('PREFLIGHT BRANCH CLASSIFICATION (BUG-241): content-bearing vs tree-identical vs merged, in a throwaway repo');
if (fails.length) { console.log(`FAIL — ${fails.length} problem(s):`); fails.forEach(f => console.log('  ' + f)); process.exit(1); }
console.log('PASS — only the content-bearing branch is counted UNMERGED, and a shallow clone never reports a branch as unmerged on history it does not have.');
