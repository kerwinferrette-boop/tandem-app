# Pre-ship council — BUG-287 calf why strings (2026-11-30, scheduled Builder)

**Format note, stated honestly:** five advisors ran independently and in parallel (sonnet sub-agents,
each given only the framed question below). The anonymized peer-review round and a separate chairman
agent were NOT run; the advisors converged on one defect without a split, so the Builder wrote the
synthesis below itself. Treat it as a converged advisor round, not a full Karpathy-style council.

## Question (framed)
Should commit 16cb834 ship? Copy-only replacement of uncited calf why strings ("slow-twitch dominant",
"only respond to volume / high reps 15-25") with Kinoshita et al. 2023, Front Physiol 14:1272106,
PMC10753835 (12-wk within-subject MRI, n=14 untrained; lateral gastroc +12.4% standing vs +1.7% seated,
medial +9.2% vs +0.6%; soleus +2.1% vs +2.9%, P=0.410). Leg-press cue "calves are built with volume" and
a standing why "Calves respond to volume" were left unedited as outside the scope lock.

## Advisor verdicts
- **Contrarian — DO NOT SHIP.** The app contradicts itself on screen; grep and fix every instance in this
  commit; soften "far more"/"main builder" to what n=14 untrained supports; r:20 now rests on a removed
  rationale (separate row); confirm a deleted cue leaves no empty-field problem.
- **First Principles — SHIP with changes.** Net uncited claims go down and new text matches the numbers;
  "stays the main calf builder" is the one inference past the data — soften to "standing raises are the
  priority"; leftovers acceptable only if tracked; note the seed apply.
- **Expansionist — SHIP with changes.** Cited whys are a differentiator; make the pattern structural;
  name leftovers as follow-ups; r:20 is now unexplained, flag for research, don't change here.
- **Outsider — DO NOT SHIP as written.** A lay user sees "volume doesn't matter much" next to "calves
  are built with volume" and stops trusting all of them; say "a small study of untrained adults".
- **Executor — DO NOT SHIP as it stands.** A row scope lock is a tracker convention and does not outrank
  "fix the mechanism"; fix the leftovers, extend the guard, gates green, file the rep-band question.

## Synthesis
- **Agreement (5/5):** the leftover volume claims cannot stay on screen beside the new text.
- **Clash:** fix-in-commit (Contrarian, Outsider, Executor) vs track-as-follow-up (First Principles,
  Expansionist). Resolved toward fix-in-commit: it is the same claim, copy-only, one guard covers it,
  and CLAUDE.md's fix-the-mechanism rule outranks the row's scope lock.
- **Caught:** the leftovers were 5 lines, not 2 (the Builder's sweep was truncated — SC-75).
- **Recommendation: SHIP after** (1) removing the claim from every calf line, (2) "small 12-week trial
  in untrained adults" + "standing raises are the priority", (3) extending the guard, (4) green gates
  and an independent verifier on the new sha. r:20 is NOT changed (rep prescription, D10/PHASES).
- Done in cd96369.
