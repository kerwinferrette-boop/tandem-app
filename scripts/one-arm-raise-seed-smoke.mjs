#!/usr/bin/env node
// BUG-279 (Kerwin, decision card bug-279-load, option A, 2026-12-25): a one-arm cable lateral
// raise starts at the weight the app already uses for Cable Lateral Raise (15 male / 7.5 female),
// not at the generic cable floor (35 / 20). Kerwin's ruling, not a research number.
//
// NOT COVERED: the Single-Leg Curl half of the same ruling (it needs a database row first), and
// the other one-sided lifts, which the ruling did not name.
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../programs.js', import.meta.url), 'utf8')
  + ';globalThis.X={EXERCISE_BANK,seedWeight}', ctx);
const { EXERCISE_BANK, seedWeight } = ctx.X;

const ONE = 'single-arm-cable-lateral-raise';
const fails = [];
for (const [sex, want] of [['M', 15], ['F', 7.5], ['male', 15], ['female', 7.5]]) {
  const got = seedWeight(EXERCISE_BANK[ONE], { sex });
  if (got !== want) fails.push(`[a] ${sex}: one-arm raise starts at ${got}, want ${want}`);
  const two = seedWeight(EXERCISE_BANK['cable-lateral-raise'], { sex });
  if (two !== want) fails.push(`[b] ${sex}: Cable Lateral Raise starts at ${two}, want ${want}`);
}

if (fails.length) {
  console.error('✗ one-arm raise starting weight');
  fails.forEach(f => console.error('  ' + f));
  process.exit(1);
}
console.log('✓ one-arm cable lateral raise starts at 15 / 7.5');
