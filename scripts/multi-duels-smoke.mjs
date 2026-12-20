#!/usr/bin/env node
/**
 * multi-duels-smoke.mjs — multiple simultaneous duels (migrations/0030). Static + vm, no browser.
 *
 * Kerwin, 2026-11-15: "Would also like 'duel' feature to have multiple duels at once
 * available, so if I have multiple friends on the app, can go against them all at once."
 * His rulings, 2026-11-15 .. 2026-12-20: separate score per duel; everyone equal; the pair
 * sets the length; invite by a texted link; Accept / Decline / Remove; long duels show
 * weeks won AND total points ("Show both"), weeks won decides ("Weeks won"), points break a
 * tie; Home shows the closest race large, then two more, then "See all"; a workout logged
 * late counts for a 24-hour grace period ("24-hour grace period"); "Build it".
 *
 *   [M1] duelView() maps the server's challenger/opponent answer to me/them from BOTH seats.
 *   [M2] rankDuels(): active duels only, closest first (weeks-won gap on long duels, then
 *        points gap, then the earlier end date).
 *   [M3] boardView(): day dots from the server's days, 'both' when both trained; PRs keep
 *        whose they are; both people's streak inputs are keyed by user id for duelStreak().
 *   [M4] Home: the card shows the closest race (homeBoard) and #dashDuelMore holds the next
 *        two plus "See all"; the Duel tab opens the list, a row opens that duel's sheet.
 *   [M5] the client never scores a duel: no new points literal, and it reads only the
 *        six 0030 calls for duels, never competition_leaderboard.
 *   [M6] migrations/0030: ONE scoring rule (private.duel_points) that the leaderboard view
 *        also reads; skips and abandons never score; writes only through SECURITY DEFINER
 *        calls (the FOR ALL write policy is dropped and table writes revoked); weeks won
 *        decides and points break a tie; the 24-hour grace; frozen final_scores; repeating
 *        duels roll forward; existing mutual pairs get a weekly duel; no account id.
 *   [M7] a texted ?duel= link is read once, answered only when signed in, then cleared.
 * This gate CANNOT see Postgres. That 0030 was applied, and that its functions behave, is
 * checked live (the rolled-back trial recorded in the PR), not here.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'tandem.html'), 'utf8');
const code = html.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
const fails = [];
const check = (id, ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${msg}`); if (!ok) fails.push(id); };
const fn = (name) => { const m = html.match(new RegExp(`(?:async )?function ${name}\\([\\s\\S]*?\\n\\}`)); if (!m) throw new Error(`could not locate ${name}`); return m[0]; };
const slice = (name) => { const at = code.indexOf(`function ${name}(`); return at === -1 ? '' : code.slice(at, code.indexOf('\nfunction ', at + 1)); };

const ctx = { Date, Math, String, Number, Array, dashboardData: {} };
vm.createContext(ctx);
vm.runInContext(['localDateStr', 'ymdToDate', 'duelView', 'boardView', 'rankDuels', 'duelBlockNumber'].map(fn).join('\n'), ctx);

const summary = {
  total_weeks: 2,
  challenger: { points: 70, weeks_won: 1, sessions: 4, prs: 2, steps_points: 0, avg_steps: 3000 },
  opponent:   { points: 40, weeks_won: 0, sessions: 4, prs: 0, steps_points: 0, avg_steps: 9000 },
  weeks: [{ n: 1, from: '2026-12-01', to: '2026-12-07', decided: true, leader: 'challenger',
            challenger: { points: 50 }, opponent: { points: 20 } }],
};
{ // [M1]
  const asC = ctx.duelView({ id: 'x', status: 'active', you_are: 'challenger', start_date: '2026-12-01', end_date: '2026-12-14', summary });
  const asO = ctx.duelView({ id: 'x', status: 'active', you_are: 'opponent', start_date: '2026-12-01', end_date: '2026-12-14', summary });
  check('[M1]', asC.mine.points === 70 && asC.theirs.points === 40 && asC.weeks[0].leader === 'me'
    && asO.mine.points === 40 && asO.theirs.points === 70 && asO.weeks[0].leader === 'them'
    && asO.mine.weeksWon === 0 && asO.theirs.weeksWon === 1 && asC.totalWeeks === 2,
    `challenger seat ${asC.mine.points}-${asC.theirs.points} (week 1 ${asC.weeks[0].leader}), opponent seat ${asO.mine.points}-${asO.theirs.points} (week 1 ${asO.weeks[0].leader})`);
}
{ // [M2]
  const mk = (id, status, mp, tp, mw, tw, tot, end) => ({ id, status, end, totalWeeks: tot,
    mine: { points: mp, weeksWon: mw }, theirs: { points: tp, weeksWon: tw } });
  const ranked = ctx.rankDuels([
    mk('blowout', 'active', 100, 10, 0, 0, 1, '2026-12-27'),
    mk('invite', 'invited', 0, 0, 0, 0, 1, '2026-12-27'),
    mk('close', 'active', 40, 35, 0, 0, 1, '2026-12-30'),
    mk('tieSoon', 'active', 40, 35, 0, 0, 1, '2026-12-22'),
    mk('longLopsided', 'active', 50, 50, 3, 0, 4, '2027-01-10'),
    mk('done', 'finished', 1, 1, 0, 0, 1, '2026-12-01'),
  ]).map(d => d.id);
  check('[M2]', ranked.join(',') === 'tieSoon,close,blowout,longLopsided',
    `closest first, active only: ${ranked.join(', ')}`);
}
{ // [M3]
  const b = ctx.boardView({
    id: 'x', status: 'active', you_are: 'opponent', start_date: '2026-12-14', end_date: '2026-12-20', summary,
    week: { from: '2026-12-14', to: '2026-12-20' }, today: '2026-12-16',
    people: { challenger: { id: 'A', name: 'Ana', theme_color: '#111111', streak: { current_streak_days: 3, last_session_date: '2026-12-15' } },
              opponent:   { id: 'B', name: 'Bo',  theme_color: '#222222', streak: { current_streak_days: 1, last_session_date: '2026-12-16' } } },
    days: [{ date: '2026-12-14', side: 'challenger' }, { date: '2026-12-14', side: 'opponent' }, { date: '2026-12-15', side: 'opponent' }],
    prs: [{ side: 'challenger', exercise_name: 'bench' }, { side: 'opponent', exercise_name: 'squat' }],
  });
  check('[M3]', b.dailyWins['2026-12-14'] === 'both' && b.dailyWins['2026-12-15'] === 'mine'
    && b.them.name === 'Ana' && b.people.me.id === 'B' && b.prs[0].mine === false && b.prs[1].mine === true
    && b.streakRows.A.current_streak_days === 3 && b.streakRows.B.current_streak_days === 1
    && ctx.duelBlockNumber({ start: '2026-12-01', end: '2026-12-28', today: '2026-12-16' }) === 3,
    `dots ${JSON.stringify(b.dailyWins)}, opponent=${b.them.name}, PR sides ${b.prs.map(p => p.mine).join('/')}, block 3 of the 4-week duel`);
}
{ // [M4]
  const dash = slice('renderDashboard');
  const more = slice('renderDuelMore');
  const card = /id="dashDuelCard" onclick="openHomeDuel\(\)"/.test(html);
  const homeIsClosest = /const hd = dashboardData\.homeBoard/.test(dash) && /rankDuels\(dashboardData\.duels\)\[0\]/.test(slice('loadDuels'));
  const twoMore = /ranked\.slice\(1, 3\)/.test(more) && /See all duels/.test(more) && /renderDuelMore\(\)/.test(dash);
  const tab = /tab === 'duel'\) openModal\('duels'\)/.test(code) && /name === 'duels'\)\s+renderDuelList\(\)/.test(code);
  const rowOpens = /row\.onclick = \(\) => openDuel\(d\.id\)/.test(slice('duelRowEl'));
  check('[M4]', card && homeIsClosest && twoMore && tab && rowOpens,
    `card opens the closest duel=${card}, home=closest=${homeIsClosest}, next two + See all=${twoMore}, Duel tab -> list=${tab}, row -> sheet=${rowOpens}`);
}
{ // [M5]
  const duelFns = ['loadDuels', 'loadDuelBoard', 'duelView', 'boardView', 'rankDuels', 'renderDuelSheet', 'renderDuelMore', 'duelRowEl', 'renderDuelList']
    .map(slice).join('\n');
  const rpcs = [...code.matchAll(/sb\.rpc\('([a-z_]+)'/g)].map(m => m[1]).filter(n => /duel/.test(n));
  const allowed = ['my_duels', 'duel_scoreboard', 'create_duel', 'duel_invite_preview', 'respond_to_duel', 'remove_duel'];
  const noView = !/competition_leaderboard'\)/.test(code);
  const noLiteralScoring = !/\*\s*(10|15)\b|8000/.test(duelFns);
  check('[M5]', rpcs.length >= 6 && rpcs.every(r => allowed.includes(r)) && noView && noLiteralScoring,
    `duel calls ${[...new Set(rpcs)].join(', ')}; leaderboard view read=${!noView}; scoring literal in duel code=${!noLiteralScoring}`);
}
{ // [M6]
  const m = readFileSync(join(root, 'migrations', '0030_multi_duels.sql'), 'utf8').replace(/--.*$/gm, '');
  const pts = (m.match(/function private\.duel_points[\s\S]*?\$\$;/) || [''])[0];
  const oneRule = /\* 10/.test(pts) && /\* 15/.test(pts) && /8000\.0/.test(pts)
    && (m.match(/8000/g) || []).length === 1 && (m.match(/\* 15\b/g) || []).length === 2;
  const voidOut = /completed = true/.test(pts) && /not in \('skipped', 'abandoned'\)/.test(pts);
  const view = /create or replace view public\.competition_leaderboard[\s\S]*?private\.duel_points\(u\.id, w\.start_date, w\.start_date \+ 6\)/.test(m)
    && /with \(security_invoker = on\)/.test(m) && /dp\.points::bigint as total_points/.test(m);
  const writes = /drop policy if exists challenges_write_own on public\.challenges/.test(m)
    && /revoke insert, update, delete, truncate on public\.challenges from anon, authenticated/.test(m);
  const fin = (m.match(/function private\.finalize_due_duels[\s\S]*?\$\$;/) || [''])[0];
  const decides = /when a_w > b_w then c\.challenger_id\s+when b_w > a_w then c\.opponent_id\s+when a_p > b_p then c\.challenger_id\s+when b_p > a_p then c\.opponent_id/.test(fin);
  const grace = /now\(\) >= \(\(end_date \+ 1\)::timestamp at time zone time_zone\) \+ interval '24 hours'/.test(fin);
  const frozen = /final_scores = s/.test(fin) && /if c\.final_scores is not null then return c\.final_scores/.test(m);
  const rolls = /if c\.repeat_weekly then[\s\S]*?c\.end_date \+ 1, c\.end_date \+ 7/.test(fin);
  const pairs = /join public\.users p on p\.id = u\.partner_id and p\.partner_id = u\.id/.test(m) && /'active', now\(\), true/.test(m);
  const definer = ['create_duel', 'duel_invite_preview', 'respond_to_duel', 'remove_duel', 'my_duels', 'duel_scoreboard']
    .every(f => new RegExp(`function public\\.${f}\\([\\s\\S]*?security definer`).test(m)
      && new RegExp(`revoke all on function public\\.${f}\\([^)]*\\)\\s+from public, anon;`).test(m));
  const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(m);
  check('[M6]', oneRule && voidOut && view && writes && decides && grace && frozen && rolls && pairs && definer && !uuid,
    `one rule=${oneRule}, skips never score=${voidOut}, view reads it=${view}, writes locked=${writes}, weeks then points=${decides}, 24h grace=${grace}, frozen=${frozen}, weekly rolls=${rolls}, pairs migrated=${pairs}, definer+revoked=${definer}, no account id=${!uuid}`);
}
{ // [M7]
  const check1 = slice('checkPendingDuelInvite');
  const reads = /new URLSearchParams\(window\.location\.search\)\.get\('duel'\)/.test(code) && /\[0-9a-f\]\{32,128\}/.test(code);
  const signedIn = /!token \|\| !currentUser/.test(check1);
  const cleared = /clearPendingDuel\(\)/.test(slice('answerDuelInvite')) && /searchParams\.delete\('duel'\)/.test(slice('clearPendingDuel'));
  const hooked = /checkPendingDuelInvite\(\)/.test(slice('loadDashboard'));
  check('[M7]', reads && signedIn && cleared && hooked,
    `link read + shape-checked=${reads}, answered only when signed in=${signedIn}, cleared after=${cleared}, retried on dashboard load=${hooked}`);
}

if (fails.length) { console.log(`\nmulti-duels smoke FAILED: ${fails.join(' ')}`); process.exit(1); }
console.log('\nmulti-duels smoke: all assertions hold');
