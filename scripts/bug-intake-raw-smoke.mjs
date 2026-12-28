#!/usr/bin/env node
/**
 * bug-intake-raw-smoke.mjs — the in-app bug report path must not depend on a
 * paid language-model API, and must file what the reporter wrote.
 *
 * WHY THIS EXISTS
 * ---------------
 * supabase/functions/expand-and-log-bug used to rewrite every report through a
 * paid model call before creating the Notion Bug Log page. When that API
 * account ran out of credit (first seen Nov 30, again Dec 14 2026) the call
 * threw, the Notion step never ran, and each report sat at 'sync_failed' with
 * no page. Kerwin chose not to fund the account ("I'm not adding money to it.
 * Please build a workaround", 2026-12-14). The page is now built from the raw
 * report by notion-payload.js, and this gate keeps it that way.
 *
 * WHAT IT RUNS
 * ------------
 * It imports the SAME notion-payload.js the edge function imports (plain JS, so
 * Node 20 in CI can load it; see SC-81) and runs buildNotionPage on sample rows.
 * The Deno handler itself (index.ts) is read statically: Node cannot run it.
 *
 * HARD (fails the gate):
 *   [A] no paid-model endpoint or key anywhere in the function's code
 *   [B] index.ts builds the page with buildNotionPage and marks the row RAW_MARKER
 *   [C] index.ts returns early when the report already has a Notion page (no duplicates)
 *   [D] the page carries the reporter's words verbatim, the report id, the time,
 *       the screenshot, Status New, the reporter, and NO guessed Severity
 *   [E] a report longer than Notion's 2000-char text limit is split, not lost
 *   [F] an unknown reporter is not filed under Kerwin
 *   [G] the QA feed counts sync_failed reports (a failed sync is never invisible)
 */
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const fnDir = join(root, 'supabase', 'functions', 'expand-and-log-bug');
const indexTs = fs.readFileSync(join(fnDir, 'index.ts'), 'utf8');
const payloadJs = fs.readFileSync(join(fnDir, 'notion-payload.js'), 'utf8');
const html = fs.readFileSync(join(root, 'tandem.html'), 'utf8');
const { buildNotionPage, RAW_MARKER, NOTION_TEXT_LIMIT, titleFor } =
  await import(pathToFileURL(join(fnDir, 'notion-payload.js')).href);

let failed = 0;
const check = (name, ok, detail) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${name}${ok || !detail ? '' : `\n        ${detail}`}`);
  if (!ok) failed++;
};
// Whole-line // comments are prose, not calls; strip them before scanning.
const code = s => s.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');

// [A]
const paid = /api\.anthropic\.com|ANTHROPIC_API_KEY|api\.openai\.com|OPENAI_API_KEY|\/v1\/messages/;
check('[A] no paid model endpoint or key in index.ts or notion-payload.js',
  !paid.test(code(indexTs)) && !paid.test(code(payloadJs)),
  `matched: ${(code(indexTs).match(paid) || code(payloadJs).match(paid) || [''])[0]}`);

// [B]
check('[B] index.ts imports and sends buildNotionPage(report), and writes RAW_MARKER',
  /import\s*\{[^}]*buildNotionPage[^}]*\}\s*from\s*["']\.\/notion-payload\.js["']/.test(indexTs) &&
  /body:\s*JSON\.stringify\(\s*buildNotionPage\(\s*report\s*\)\s*\)/.test(code(indexTs)) &&
  /expanded_description:\s*RAW_MARKER/.test(code(indexTs)),
  'the Notion request body or the row update no longer goes through notion-payload.js');

// [C] the already-logged guard must come before the Notion POST
const guardAt = code(indexTs).search(/if\s*\(\s*report\.notion_page_url\s*\)\s*\{\s*return/);
const postAt = code(indexTs).indexOf("fetch('https://api.notion.com/v1/pages'");
check('[C] a report that already has a Notion page returns before any new page is created',
  guardAt !== -1 && postAt !== -1 && guardAt < postAt,
  `guard at ${guardAt}, Notion POST at ${postAt}`);

// [D]
const KERWIN = 'e636007d-194f-4440-a2cc-9bc514957c64';
const row = {
  id: '3dc52fe0-0000-4000-8000-000000000001', user_id: KERWIN,
  description: 'Description says dumbbells, name is cable\nsecond line',
  screenshot_url: 'https://example.supabase.co/storage/v1/object/sign/x.png?token=t',
  created_at: '2026-12-14 18:39:30+00'
};
const page = buildNotionPage(row);
const allText = JSON.stringify(page.children);
const quote = page.children.find(b => b.type === 'quote');
const quoted = quote ? quote.quote.rich_text.map(t => t.text.content).join('') : null;
check('[D] Bug Log page: reporter words verbatim, id, time, screenshot, Status New, reporter, no Severity',
  page.parent.data_source_id === 'caaf2179-c4e4-4ce1-9a32-eb46ffdbd6a0' &&
  quoted === row.description &&
  allText.includes(row.id) && allText.includes(row.created_at) &&
  page.children.some(b => b.type === 'image' && b.image.external.url === row.screenshot_url) &&
  page.properties['Status']?.select?.name === 'New' &&
  page.properties['Reported By']?.select?.name === 'Kerwin' &&
  !('Severity' in page.properties) &&
  page.properties['Bug Title'].title[0].text.content === 'IN-APP · Description says dumbbells, name is cable',
  JSON.stringify(page.properties));

// [E]
const long = 'x'.repeat(NOTION_TEXT_LIMIT * 2 + 37);
const longPage = buildNotionPage({ ...row, description: long });
const lq = longPage.children.find(b => b.type === 'quote').quote.rich_text;
const everyBlockFits = longPage.children.every(b => (b[b.type].rich_text || []).every(t => t.text.content.length <= NOTION_TEXT_LIMIT));
check('[E] a long report is split into <=2000-char pieces that rejoin to the original',
  lq.length === 3 && lq.map(t => t.text.content).join('') === long && everyBlockFits &&
  titleFor(long).length <= 'IN-APP · '.length + 100,
  `pieces=${lq.length} rejoins=${lq.map(t => t.text.content).join('') === long} fits=${everyBlockFits}`);

// [F]
const stranger = buildNotionPage({ ...row, user_id: '00000000-0000-4000-8000-000000000000' });
check('[F] an unknown reporter is left blank, not filed as Kerwin',
  !('Reported By' in stranger.properties) && JSON.stringify(stranger.children).includes('unknown user'),
  JSON.stringify(stranger.properties['Reported By']));

// [G]
const decl = code(html).match(/const\s+QA_BUG_OPEN\s*=\s*\[([^\]]*)\]/);
check("[G] QA_BUG_OPEN includes 'sync_failed' (and still 'submitted')",
  !!decl && /'sync_failed'/.test(decl[1]) && /'submitted'/.test(decl[1]),
  decl ? decl[0] : 'QA_BUG_OPEN not found');

check('[*] RAW_MARKER is the documented triage marker', RAW_MARKER === '[raw: awaiting triage]', RAW_MARKER);

console.log(failed === 0 ? '\nbug-intake-raw-smoke: PASS' : `\nbug-intake-raw-smoke: ${failed} FAILURE(S)`);
process.exit(failed === 0 ? 0 : 1);
