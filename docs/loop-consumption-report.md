# Loop consumption report (BUG-224) — method and limits

`scripts/loop-consumption-report.mjs` is a read-only measurement of what the feature loop's queue
turned into on `main`. It was authorized by Kerwin on 2026-10-02 (Decision Queue card
`loop_throughput` = `file_it_as_its_own_row`) after BUG-85, BUG-108 and BUG-109 sat for weeks with
authored Claude Code Prompts while every sweep called them "stalls needing a loop cycle".

## What it can measure, and what it cannot

**Git records outputs, not invocations.** A loop cycle that fired and produced nothing is
indistinguishable, in git, from a cycle that never fired. So this report **cannot** tell whether the
loop ran. Nothing in the repo records that; a cycle log would, and none is kept in the repo. The
report measures the thing git does record: what landed on the ref, on which day, and which ids each
landing's commit messages cite.

**No throughput target is defined.** None is cited anywhere, and inventing one is the failure this
project polices. The report prints counts and ages; what is acceptable is Kerwin's call.

## Method

1. **Landings.** Each first-parent commit of the ref is one landing. A merge carries every commit it
   brought onto the ref, so a side-branch commit is dated by the merge that landed it, not by its own
   date. The day is the UTC calendar day of the landing commit's **committer** date.
2. **Cited ids.** `BUG-n` and `EPIC-n` are tracker rows and are joined. `SC-n` and `Dn` are
   self-corrections and doctrine invariants: reported on their own line, never joined, because they
   can never be authored tracker rows. Spellings handled: leading zeros (`BUG-018` = `BUG-18`), an
   EPIC letter suffix kept (`EPIC-8a`), a BUG letter suffix folded into its row (`BUG-119b` cites
   `BUG-119`, because Bug IDs are integers), a hyphenated word tail dropped (`EPIC-27-WAVE`), slash
   lists (`BUG-59/60`) and comma lists with no space (`BUG-273,274,275`).
3. **Uncited landings** (no id of any kind) are their own bucket. An uncited landing is a
   traceability signal, not noise.
4. **The join** needs an input file, because the tracker is not in the repo. The file lists the rows
   that were authored and available on one date (`as_of`), each with its Bug ID, prompt length, Date
   Reported, Status Changed On (or null), and optionally a BUG-225 reset flag and the date it stopped
   being available. The window is `as_of` to `until` (default: the ref tip's day). Output:
   - **picked**: authored rows cited by a non-revert landing in the window, marked `subject` or
     `body` by where the citation sits;
   - **authored, never picked**: authored rows no landing in the window cites, with an age;
   - **landed, not authored**: tracker ids cited in the window that the input does not list.
5. **Ages.** `EXACT` is measured from Status Changed On. `FLOOR` is used when Status Changed On is
   empty (measured from Date Reported, as the BUG-224 row specifies) or when the input marks it as
   reset-suspected, and is always printed as `>= N days FLOOR`, never as a bare figure. BUG-225
   (2026-10-03) found Status Changed On reset on nine rows whose Status did not change; a reset moves
   the date later, so even an `EXACT` age can understate, and every `EXACT` line says so. If a row
   left the available set inside the window (for example, closed by a ruling with no citing commit),
   its age stops at `unavailable_from`.

The script never reads or writes Notion or Supabase and makes no network call. The input file is
produced by a human or by an already-authorized task.

## Known limits

- **Cited is not resolved.** "Related: BUG-129" cites BUG-129. The subject/body mark helps a reader
  weigh it; it does not prove the row's work was done.
- **Committer date is not push time.** A rebase rewrites it; a fast-forward push of old local
  commits lands later than its date. Git does not record when a commit reached `main`.
- **First-parent is the landing path only when merges go into main.** When a branch merges `main`
  into itself and `main` is then fast-forwarded to it, the first-parent chain runs through the
  branch, so that merge shows up as an uncited landing (seen on 2026-10-06 in real history).
- **Spellings not read:** a comma list with a space (`BUG-277, 288` cannot be told apart from
  `BUG-16, 2026`, so only the first id is read), lowercase or spaced forms (`bug290` in a branch
  name, `Bug 12`), and ids that appear only in a PR title. `Dn` is matched by shape, so a stray
  `D3` in prose counts as a doctrine id; it is reported apart from the join for that reason.
- **Reverts.** Only a git revert subject (`Revert "…"`) is treated as a revert. Its citations are
  listed and never count as picked. A subject like "Revert to the old flow" is an ordinary landing.
- **One snapshot.** The input describes one date. A row authored after `as_of` is not in it, and a
  row that leaves the set without `unavailable_from` keeps ageing to the window's end.
- **Shallow clones are refused** (exit 2), because history before the cut is missing. CI's default
  checkout is shallow (SC-53); run the report on a full clone or after `git fetch --unshallow`.

## Running it

```sh
node scripts/loop-consumption-report.mjs --ref origin/main --since 2026-12-01
node scripts/loop-consumption-report.mjs --ref origin/main --authored rows.json --json
node scripts/loop-consumption-report.mjs --self-test
```

Only `--self-test` is registered in `npm run verify`. It builds a throwaway git repository from
`scripts/fixtures/loop-consumption-selftest.json` with fixed dates and checks a known answer: one
row authored and cited, rows authored and never cited (EXACT and FLOOR ages), ids cited but not
authored, an uncited landing, a revert, a merge whose side commit predates the window, a commit
whose local date and UTC date differ, malformed inputs, and a shallow clone. It needs `git` and a
temp directory, and nothing else. It never reads this repository's own history, so CI's shallow
clone does not affect it. The report on real history is not a gate: it needs a full clone and, for
the join, an input file.
