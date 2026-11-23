import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { runDiagnostic } from '@/lib/diagnostic'
import { coerceAnswers, SCHEMA_VERSION } from '@/lib/playbook-schema'
import { appendRows, sheetsConfigured } from '@/lib/google-sheets'

export const runtime = 'nodejs'

/** Anything larger than this is not a person filling in a workbook. */
const MAX_BODY_BYTES = 200_000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/* ── Rate limiting ────────────────────────────────────────────────────────
   In-memory, so it resets when a serverless instance recycles and is not
   shared between instances. It stops a single client hammering one instance,
   which is all this endpoint needs. Anything stronger belongs at the edge. */

const RATE_LIMIT = 5
const RATE_WINDOW_MS = 10 * 60 * 1000
const hits = new Map<string, number[]>()

function rateLimited(key: string): boolean {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (recent.length >= RATE_LIMIT) {
    hits.set(key, recent)
    return true
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return false
}

/* ── Idempotency ──────────────────────────────────────────────────────────
   Maps a client-supplied key to the submission it already produced, so a
   retry after a dropped response does not write a second row. Also in-memory
   and therefore best effort: under concurrency across instances a duplicate
   is still possible, and Google Sheets cannot enforce uniqueness itself.
   Deduplicate on submission_id in the sheet if that ever matters. */

const seen = new Map<string, { submissionId: string; at: number }>()
const SEEN_TTL_MS = 60 * 60 * 1000

function rememberedSubmission(key: string): string | null {
  const hit = seen.get(key)
  if (!hit) return null
  if (Date.now() - hit.at > SEEN_TTL_MS) {
    seen.delete(key)
    return null
  }
  return hit.submissionId
}

/* ── Handler ──────────────────────────────────────────────────────────── */

export async function POST(request: Request) {
  /* Never log the request body: it holds free text about the reader's
     business, and in places about their state of mind. */

  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: 'too large' }, { status: 413 })
  }

  const text = await request.text().catch(() => '')
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: 'too large' }, { status: 413 })
  }

  let body: any
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 })
  }

  /* Consent is the whole basis for storing any of this. */
  if (body?.consentToSubmit !== true) {
    return NextResponse.json({ ok: false, error: 'consent required' }, { status: 400 })
  }

  /* A filled honeypot means a bot. Answer as if accepted and write nothing. */
  if (typeof body?.honeypot === 'string' && body.honeypot.trim() !== '') {
    return NextResponse.json({ ok: true, submissionId: crypto.randomUUID(), stored: false })
  }

  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  const ipKey = forwarded.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ipKey)) {
    return NextResponse.json({ ok: false, error: 'too many requests' }, { status: 429 })
  }

  const idempotencyKey =
    typeof body?.idempotencyKey === 'string' && UUID_RE.test(body.idempotencyKey)
      ? body.idempotencyKey
      : null
  if (idempotencyKey) {
    const already = rememberedSubmission(idempotencyKey)
    if (already) {
      return NextResponse.json({ ok: true, submissionId: already, duplicate: true })
    }
  }

  if (!sheetsConfigured()) {
    console.error(
      'playbook-submit: Google Sheets is not configured, so a consented submission could not be stored. See docs/playbook-setup.md.'
    )
    return NextResponse.json({ ok: false, error: 'storage unavailable' }, { status: 503 })
  }

  /* Nothing from the browser is trusted: answers are coerced back into the
     schema and the diagnostic is recomputed here. */
  const answers = coerceAnswers(body.answers)
  const result = runDiagnostic(answers)

  const rawEmail = typeof body?.email === 'string' ? body.email.trim().slice(0, 320) : ''
  const email = rawEmail && EMAIL_RE.test(rawEmail) ? rawEmail : ''
  const marketingOptIn = body?.marketingOptIn === true && email !== ''
  const consentTextVersion =
    typeof body?.consentTextVersion === 'string' ? body.consentTextVersion.slice(0, 64) : ''

  const submissionId = idempotencyKey ?? crypto.randomUUID()
  const submittedAt = new Date().toISOString()
  const m = answers.metrics
  const r = answers.ratings

  const evidenceSummary = result.evidence.map((e) => `${e.stage}: ${e.signal} (${e.strength})`).join(' | ')

  const batches = [
    {
      tab: 'Submissions',
      rows: [
        [
          submissionId,
          submittedAt,
          SCHEMA_VERSION,
          result.version,
          'yes',
          consentTextVersion,
          email,
          marketingOptIn,
          answers.current_game,
          answers.practice_status,
          answers.primary_channel,
          result.primary,
          result.secondary ?? '',
          evidenceSummary,
          answers.experiment.action,
          answers.experiment.frequency,
          answers.experiment.metric,
        ],
      ],
    },
    {
      tab: 'Metrics',
      rows: [
        [
          submissionId,
          answers.currency,
          m.revenue_90d,
          m.active_clients_90d,
          m.new_clients_90d,
          m.outreach_30d,
          m.new_connections_30d,
          m.meaningful_conversations_30d,
          m.invitations_30d,
          m.offers_30d,
          m.new_sales_30d,
          m.marketing_hours_week,
          m.content_hours_week,
          m.avg_engagement,
          m.client_capacity,
          m.annual_goal,
          answers.activity_consistency,
          answers.response_issue,
          answers.affordability_issue,
          answers.avoidance_issue,
          r.know_who,
          r.know_what,
          r.know_how,
          r.know_when,
          r.know_frequency,
          r.being,
        ],
      ],
    },
    {
      tab: 'Reflections',
      rows: [
        [
          submissionId,
          answers.intention,
          answers.desired_game,
          answers.current_actions,
          answers.avoided_action,
          answers.source_reflection,
          answers.numbers_surprise,
          answers.unknown_metric,
          answers.contact_occur,
          answers.self_occur,
          answers.sales_assumption,
          answers.supporting_facts,
          answers.alternative_context,
          answers.new_action,
          answers.conversation_pattern,
          answers.conversation_learning,
          answers.avoidance_explanation,
          answers.experiment.hypothesis,
          answers.experiment.learning,
        ],
      ],
    },
    {
      tab: 'ConversationReviews',
      rows: answers.reviews.map((rev, i) => [
        submissionId,
        i + 1,
        rev.buyer_relevance,
        rev.buyer_capacity,
        rev.discovery,
        rev.relevance,
        rev.invitation,
        rev.follow_through,
        rev.outcome,
      ]),
    },
    {
      tab: 'ClientOrigins',
      rows: answers.clientOrigins.map((o, i) => [
        submissionId,
        i + 1,
        o.client_source,
        o.relationship_length,
        o.what_built_trust,
        o.what_prompted_engagement,
      ]),
    },
  ]

  const outcome = await appendRows(batches)

  if (!outcome.ok) {
    /* Log the failure reason, never the payload. */
    console.error('playbook-submit: sheet write failed', outcome.reason, outcome.detail ?? '')
    return NextResponse.json({ ok: false, error: 'storage failed' }, { status: 502 })
  }

  if (idempotencyKey) seen.set(idempotencyKey, { submissionId, at: Date.now() })

  /* Success is only reported once every append has been confirmed. */
  return NextResponse.json({ ok: true, submissionId, stored: true })
}
