# Pre-ship council — BUG-261 (2026-12-09): false VOID_SESSION_TYPES comment + [M3]

One agent playing three advisors (Contrarian, First Principles, Executor). No peer-review or
chairman round. Read-only; mutation tests ran in a scratch copy.

## Change under review (commit 5b3a689)
- tandem.html, comments only: the block above `VOID_SESSION_TYPES` said both 'skipped' and
  'abandoned' are dropped from `workout_sessions_user_date_program_key` by migrations/0026,
  never hold the slot and are never resumed into. False for 'abandoned'. Rewritten to separate
  the two values; sibling false sentence above `isVoidHistoryRow()` corrected.
- scripts/skip-then-start-smoke.mjs: new [M3] — no migration may define the index exempting
  'abandoned'; fails closed on no definition.

## Contrarian — SHIP WITH CONDITIONS
1. The in-block [M3] comment described a keyword test ("fails if its text ... mentions
   'abandoned'") while the code judges meaning: a new false comment in a fix for a false comment.
2. The unrecognised-predicate failure was worded as "'abandoned' is exempted"; it should say
   "cannot verify".
3. tandem.html "is never a twin in _historyIsMidnightTwin()" overclaims: the guard only refuses
   void<->non-void pairs.
4. Optional: `claimTodaysProgramRow()`'s header "Every thrown error carries userMessage"
   contradicts the new "rethrown bare" text.

## First Principles — SHIP
The correction is true (0015 `<> 'oneoff'`; 0026 `not in ('oneoff','skipped')`; 0026's header
says 'abandoned' is left out on purpose). The failure scenario holds: exempting 'abandoned'
lets an abandoned row sit beside a completed one, the reopen UPDATE raises 23505, rethrown with
no userMessage. The local-history pairing ruling is accurate. The isVoidHistoryRow() widening is
a justified SC-60 sibling sweep. [M3] states its limits and avoids "judge the last definition".

## Executor — SHIP WITH CONDITIONS
Node 20 safe for the APIs used. No existing migration hits the unrecognised branch, but
Postgres's canonical form (`pg_indexes.indexdef`, pg_dump) is `<> ALL (ARRAY[...])`; a
regenerated baseline (0001 is a live-schema dump) would false-red with a message blaming
'abandoned'. Teach the parser that form, or at least word it "cannot verify".

## Synthesis — SHIP WITH CONDITIONS
Conditions: (1) rewrite the stale in-block [M3] comment; (2) separate "cannot verify" wording,
preferably parse `<> ALL (ARRAY[...])`; (3) "never a twin of a non-void row". Optional (4).

## Disposition (author)
All four applied in the follow-up commit, together with the independent verifier's round-1
findings (subdirectory scan, string-aware comment stripping, case-sensitive literals,
"'skipped' is slot-free once 0026 is applied").

## Verifier round 2 (after the conditions were applied) — FAIL, then fixed
The independent verifier passed every council/round-1 item but found two real-DDL shapes [M3]
missed (an E'..\'..' literal containing '/*' before an exempting definition; a `$q1$` dollar
tag with a digit) and three comment lines that still overclaimed (the "only the two shapes"
note after `<> ALL (ARRAY[...])` support was added; "stripped outside string literals"; the
"rewrite it as" hint). All fixed in the third commit: E'' backslash escapes, digit-bearing
dollar tags, nested block comments, run-time-assembled DDL added to Known limits.

## Verifier round 3 — FAIL, then fixed
Both round-2 misses confirmed fixed. New false PASS on applicable DDL: double-quoted
identifiers were not tracked, so `create policy "Users can't edit" ... using (path like '/*' ...)`
flipped the quote parity and swallowed a later exempting definition (also `"/*"` and `"x--y"`
identifiers). The stripper comment's "follows Postgres's lexer for the cases that can hide a
definition" was therefore false. Fixed in the fourth commit with a `"..."` branch (`""`
escapes); all 24 of round 3's fixtures re-run: b12, b13 and c3 now FAIL [M3]; b01 (`'x\'` in a
non-E string really does open a comment) and b09b (def inside an unclosed nested comment) PASS,
matching Postgres; 'ABANDONED' PASSes (case-sensitive literal).

## Verifier round 4 — FAIL, then fixed by failing closed
All round-3 fixtures held. New false PASSes on DDL Postgres would apply: n08 adjacent-literal
continuation (`'aband'` newline `'oned'` is ONE literal; the list regex's optional comma read it
as two values); n09 a non-ASCII dollar-quote tag; n10 `standard_conforming_strings = off`;
n11 an index name written as a `U&"..."` identifier; n14 an exclusion CONSTRAINT carrying the
index's name. Rather than extend a hand lexer further, the fifth commit requires commas between
list items (n08 now "cannot verify") and makes any file using one of the unmodelled forms fail
closed for the whole file. All 38 fixtures (fx3 + fx4) re-run: every one of the five now FAILs
[M3]; every earlier result unchanged.

## Verifier round 5 — FAIL; [M3] parked, comment half shipped alone
All 38 earlier fixtures held (35 FAIL, 3 correct PASS), real tree clean, tandem.html diff
comment-only. Five new false PASSes, confirmed by applying each to a real PostgreSQL 16 with
default settings: a ';' inside a literal or a quoted identifier truncates defRe's statement so it
reads as "no WHERE" (p01, p10); an identifier containing '$' or a non-ASCII letter before a '$'
is mistaken for a dollar-quote opener (p02, p04); a non-ASCII identifier ending in e/E is
mistaken for an E-string prefix (p05). Two [M3] comment sentences were false as a result.

DISPOSITION. Five verifier rounds against safety.max_fix_attempts_per_story = 2: a hand-written
SQL lexer is not converging. The tandem.html COMMENT correction — verified true by rounds 3-5
and comment-only by rounds 2-5 — ships to main alone, with the one sentence that cited [M3]
removed. [M3] (commits 5b3a689..034602f on branch claude/keen-lovelace-3gf1hf) is parked for
Kerwin with a decision card: ship the static guard with its residual limits listed, replace it
with a live pg_indexes assertion in the Production Gates integration job, or both.
