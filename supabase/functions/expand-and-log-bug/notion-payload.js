// Builds the Bug & QA Log page for one in-app report, from the report alone.
//
// Plain JavaScript on purpose: index.ts imports it under Deno, and
// scripts/bug-intake-raw-smoke.mjs imports the SAME file under Node 20 (CI's
// version, which cannot load TypeScript), so the gate tests the code that ships.
//
// 2026-12-14: this used to be filled from a paid language-model call that
// rewrote the report into steps / expected / actual / severity. That account ran
// out of credit, the call threw, and every report stopped at 'sync_failed' with
// no Notion page (Nov 30 and Dec 14 reports). Kerwin chose not to top it up, so
// intake now costs nothing: the page carries the reporter's own words, the
// reporter, the time, the report id and the screenshot, and leaves Severity,
// steps and expected behaviour BLANK for triage to fill. Blank is deliberate:
// a severity guessed from one sentence would be a fabricated value.

// The marker written to user_bug_reports.expanded_description once the raw page
// exists. It is how triage finds pages that still need expanding:
//   select id, notion_page_url from user_bug_reports where expanded_description = '<RAW_MARKER>'
// Whoever expands a page overwrites this column with the expansion.
export const RAW_MARKER = '[raw: awaiting triage]'

export const BUG_LOG_DATA_SOURCE_ID = 'caaf2179-c4e4-4ce1-9a32-eb46ffdbd6a0'

export const KNOWN_REPORTERS = {
  '3a6e34b7-d197-47b4-bedb-de49bbe552fb': 'Dani',
  'e636007d-194f-4440-a2cc-9bc514957c64': 'Kerwin'
}

// Notion rejects a rich_text text object over 2000 characters, and a block over
// 100 rich_text items. A long report must be split, never truncated silently.
export const NOTION_TEXT_LIMIT = 2000
const NOTION_RICH_TEXT_ITEMS = 100
const TITLE_MAX = 100

export function chunkText (text, size = NOTION_TEXT_LIMIT) {
  const s = String(text ?? '')
  if (s.length === 0) return ['']
  const out = []
  for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size))
  return out
}

function richText (text) {
  const chunks = chunkText(text)
  const kept = chunks.slice(0, NOTION_RICH_TEXT_ITEMS)
  if (chunks.length > kept.length) kept[kept.length - 1] = kept[kept.length - 1].slice(0, NOTION_TEXT_LIMIT - 40) + ' [report cut here, see Supabase]'
  return kept.map(content => ({ type: 'text', text: { content } }))
}

function paragraph (text) {
  return { object: 'block', type: 'paragraph', paragraph: { rich_text: richText(text) } }
}

export function titleFor (description) {
  const firstLine = String(description ?? '').split(/\r?\n/).map(l => l.trim()).find(l => l.length > 0) ?? ''
  const oneLine = firstLine.replace(/\s+/g, ' ')
  const body = oneLine.length === 0
    ? 'In-app report (no description)'
    : oneLine.length > TITLE_MAX ? oneLine.slice(0, TITLE_MAX - 1) + '…' : oneLine
  return 'IN-APP · ' + body
}

export function reporterFor (userId) {
  return KNOWN_REPORTERS[userId] ?? null
}

// report: a user_bug_reports row (id, user_id, description, screenshot_url, created_at)
export function buildNotionPage (report) {
  const reporter = reporterFor(report.user_id)
  const properties = {
    'Bug Title': { title: [{ type: 'text', text: { content: titleFor(report.description) } }] },
    'Status': { select: { name: 'New' } }
  }
  // An unknown reporter is left blank rather than filed under Kerwin.
  if (reporter) properties['Reported By'] = { select: { name: reporter } }

  const meta = [
    `Reported by: ${reporter ?? 'unknown user ' + String(report.user_id ?? '').slice(0, 8)}`,
    `Reported at: ${report.created_at ?? 'unknown'}`,
    `Report ID: ${report.id}`,
    `Screenshot: ${report.screenshot_url ? 'attached below' : 'none'}`
  ].join('\n')

  const children = [
    paragraph('Raw in-app report, logged exactly as written. Not triaged yet: Severity, steps and expected behaviour are blank until someone expands it.'),
    { object: 'block', type: 'quote', quote: { rich_text: richText(report.description ?? '') } },
    paragraph(meta)
  ]

  if (typeof report.screenshot_url === 'string' && /^https:\/\//.test(report.screenshot_url)) {
    children.push({ object: 'block', type: 'image', image: { type: 'external', external: { url: report.screenshot_url } } })
  }

  return { parent: { data_source_id: BUG_LOG_DATA_SOURCE_ID }, properties, children }
}
