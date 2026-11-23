/**
 * Minimal Google Sheets append adapter using a service account.
 *
 * Deliberately dependency-free: it signs its own JWT with node:crypto and
 * talks to the REST API, so nothing new enters package.json.
 *
 * Credentials are read from the server environment and never reach the
 * browser. If they are absent, `appendRows` reports "not configured" rather
 * than pretending to have written anything.
 *
 * Required environment variables:
 *   GOOGLE_SHEETS_CLIENT_EMAIL   service account address
 *   GOOGLE_SHEETS_PRIVATE_KEY    its private key (literal \n sequences are fine)
 *   PLAYBOOK_SPREADSHEET_ID      the spreadsheet to append to
 */

import crypto from 'crypto'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/spreadsheets'

export type SheetsOutcome =
  | { ok: true }
  | { ok: false; reason: 'not_configured' | 'auth_failed' | 'write_failed'; detail?: string }

export function sheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_CLIENT_EMAIL &&
      process.env.GOOGLE_SHEETS_PRIVATE_KEY &&
      process.env.PLAYBOOK_SPREADSHEET_ID
  )
}

/**
 * Neutralise text that a spreadsheet might treat as a formula.
 *
 * Rows are written with valueInputOption=RAW, which already stores text
 * literally. This is a second layer, so that a later switch to USER_ENTERED
 * cannot turn a reader's answer into executable spreadsheet code.
 */
export function sanitiseCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  const s = String(value)
  if (s === '') return ''
  if (/^[=+\-@\t\r\n]/.test(s)) return `'${s}`
  return s
}

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token
  }

  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL
  const rawKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY
  if (!clientEmail || !rawKey) return null

  const privateKey = rawKey.includes('\\n') ? rawKey.replace(/\\n/g, '\n') : rawKey

  const now = Math.floor(Date.now() / 1000)
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const unsigned =
    b64({ alg: 'RS256', typ: 'JWT' }) +
    '.' +
    b64({
      iss: clientEmail,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })

  let signature: string
  try {
    signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(privateKey, 'base64url')
  } catch {
    return null
  }

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  })
  if (!res.ok) return null

  const json = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!json.access_token) return null

  cachedToken = {
    token: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
  }
  return cachedToken.token
}

/**
 * Append rows to several tabs. Returns ok only once every write has been
 * confirmed by the API, so the caller can refuse to report a false success.
 */
export async function appendRows(
  batches: { tab: string; rows: unknown[][] }[]
): Promise<SheetsOutcome> {
  if (!sheetsConfigured()) return { ok: false, reason: 'not_configured' }

  const spreadsheetId = process.env.PLAYBOOK_SPREADSHEET_ID!
  const token = await getAccessToken()
  if (!token) return { ok: false, reason: 'auth_failed' }

  for (const batch of batches) {
    if (batch.rows.length === 0) continue
    const range = encodeURIComponent(`${batch.tab}!A1`)
    const url =
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}` +
      `:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: batch.rows.map((row) => row.map(sanitiseCell)),
      }),
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      return {
        ok: false,
        reason: 'write_failed',
        detail: `${batch.tab}: ${res.status} ${detail.slice(0, 300)}`,
      }
    }
  }

  return { ok: true }
}

/** Header rows, so the spreadsheet can be created to match this code. */
export const SHEET_HEADERS: Record<string, string[]> = {
  Submissions: [
    'submission_id',
    'submitted_at',
    'schema_version',
    'diagnostic_version',
    'consent_to_submit',
    'consent_text_version',
    'email_if_supplied',
    'marketing_opt_in',
    'current_game',
    'practice_status',
    'primary_channel',
    'primary_result',
    'secondary_result',
    'result_evidence_summary',
    'experiment_action',
    'experiment_frequency',
    'experiment_metric',
  ],
  Metrics: [
    'submission_id',
    'currency',
    'revenue_90d',
    'active_clients_90d',
    'new_clients_90d',
    'outreach_30d',
    'new_connections_30d',
    'meaningful_conversations_30d',
    'invitations_30d',
    'offers_30d',
    'new_sales_30d',
    'marketing_hours_week',
    'content_hours_week',
    'avg_engagement',
    'client_capacity',
    'annual_goal',
    'activity_consistency',
    'response_issue',
    'affordability_issue',
    'avoidance_issue',
    'know_who',
    'know_what',
    'know_how',
    'know_when',
    'know_frequency',
    'being',
  ],
  Reflections: [
    'submission_id',
    'intention',
    'desired_game',
    'current_actions',
    'avoided_action',
    'source_reflection',
    'numbers_surprise',
    'unknown_metric',
    'contact_occur',
    'self_occur',
    'sales_assumption',
    'supporting_facts',
    'alternative_context',
    'new_action',
    'conversation_pattern',
    'conversation_learning',
    'avoidance_explanation',
    'experiment_hypothesis',
    'experiment_learning',
  ],
  ConversationReviews: [
    'submission_id',
    'review_index',
    'buyer_relevance',
    'buyer_capacity',
    'discovery',
    'relevance',
    'invitation',
    'follow_through',
    'outcome',
  ],
  ClientOrigins: [
    'submission_id',
    'origin_index',
    'client_source',
    'relationship_length',
    'what_built_trust',
    'what_prompted_engagement',
  ],
  DeletionRequests: ['submission_id', 'requested_at', 'completed_at', 'notes'],
}
