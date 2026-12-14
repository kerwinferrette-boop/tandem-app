import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { buildNotionPage, RAW_MARKER } from "./notion-payload.js"

// BUG-90: the browser sends a CORS preflight (OPTIONS) before the real POST.
// Without these headers and an explicit OPTIONS branch, the preflight itself
// throws inside the handler (await req.json() on an empty body) and returns
// a 500 with no CORS headers, so the browser blocks the real POST before it's
// ever sent. That is why every report was stuck at status='submitted' forever
// with notion_page_url=null, tandem.html's fire-and-forget .catch(() => {})
// silently ate the resulting network error.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  let supabase: ReturnType<typeof createClient> | null = null
  let report_id: string | undefined

  try {
    ({ report_id } = await req.json())

    supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Step 1: Fetch the report
    const { data: report, error: reportError } = await supabase
      .from('user_bug_reports')
      .select('*')
      .eq('id', report_id)
      .single()

    if (reportError || !report) {
      return new Response(JSON.stringify({ error: 'Report not found' }), { status: 404, headers: corsHeaders })
    }

    // Already logged (a retry, a double tap, or a backfill that got here
    // first): hand back the existing page rather than filing a duplicate.
    if (report.notion_page_url) {
      return new Response(
        JSON.stringify({ ok: true, notion_url: report.notion_page_url, already_logged: true }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Step 2: Create the Notion page in the Bug & QA Log straight from the
    // report. No language-model call on this path, so nothing here can fail
    // for lack of API credit (2026-12-14, see notion-payload.js).
    //
    // caaf2179-c4e4-4ce1-9a32-eb46ffdbd6a0 is the Bug & QA Log's DATA SOURCE id
    // (collection://...), not the database page's own id (56397626-...). The
    // old 2022-06-28 API's `database_id` parent predates Notion's data-source
    // model and doesn't resolve a data-source id — every call 404'd with
    // "Could not find database", which reads exactly like a sharing/permission
    // problem but never was one. Bumped to the data-source-aware API version
    // and parent type so the id we actually have matches what we send.
    const notionRes = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('NOTION_TOKEN')}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03'
      },
      body: JSON.stringify(buildNotionPage(report))
    })

    const notionData = await notionRes.json()
    if (!notionRes.ok) {
      throw new Error(`Notion API ${notionRes.status}: ${JSON.stringify(notionData).slice(0, 500)}`)
    }
    const notionUrl: string | null = notionData.url ?? null

    // Step 3: Point the report at its page and mark it raw, so triage can
    // find it (expanded_description = RAW_MARKER) and the QA badge stops
    // counting it. If this write fails the page already exists: the error
    // names its URL so whoever retries links it instead of filing it again.
    const { error: updateError } = await supabase
      .from('user_bug_reports')
      .update({
        expanded_description: RAW_MARKER,
        notion_page_url: notionUrl,
        status: 'logged_to_notion'
      })
      .eq('id', report_id)
    if (updateError) {
      throw new Error(`Notion page created (${notionUrl}) but the report row was not updated: ${updateError.message}`)
    }

    return new Response(
      JSON.stringify({ ok: true, notion_url: notionUrl }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    // Previously a failure here (bad token, API error, etc.) left the row
    // looking untouched at status='submitted' forever — indistinguishable
    // from "never ran." Mark it failed with the reason so it's visible in
    // the QA feed instead of silently unmeasurable (the actual BUG-90 defect,
    // not just its CORS trigger).
    if (supabase && report_id) {
      await supabase
        .from('user_bug_reports')
        .update({
          status: 'sync_failed',
          expanded_description: `[sync error] ${String(err).slice(0, 500)}`
        })
        .eq('id', report_id)
        .then(() => {}, () => {})
    }
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
