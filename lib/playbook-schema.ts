/**
 * The Practitioner Growth Playbook: types, field definitions and validation.
 *
 * Field definitions live here rather than in content/playbook.json because
 * their ids are coupled to the diagnostic engine. Prose copy lives in the
 * JSON so it can be edited without touching logic.
 */

export const SCHEMA_VERSION = 'playbook-schema-1.0'

/** A numeric answer. `null` means "I do not know", which is not the same as 0. */
export type Numeric = number | null

export type ReviewAnswer = 'yes' | 'partly' | 'no' | 'unknown' | 'na'

export interface Option {
  value: string
  label: string
}

export interface FieldDef {
  id: string
  label: string
  help?: string
  type: 'textarea' | 'number' | 'choice' | 'scale'
  options?: Option[]
  /** Numeric upper bound, used by both the input and the server validator. */
  max?: number
  /** Numeric fields that are money rather than counts. */
  money?: boolean
  optional?: boolean
}

/* ── Option sets ──────────────────────────────────────────────────────── */

export const CURRENCIES: Option[] = [
  { value: 'CHF', label: 'CHF' },
  { value: 'EUR', label: 'EUR' },
  { value: 'USD', label: 'USD' },
  { value: 'GBP', label: 'GBP' },
]

export const CURRENT_GAME: Option[] = [
  { value: 'surviving', label: 'Surviving' },
  { value: 'maintaining', label: 'Maintaining' },
  { value: 'growing', label: 'Growing' },
  { value: 'expanding', label: 'Expanding' },
  { value: 'unsure', label: 'Not sure' },
]

export const PRACTICE_STATUS: Option[] = [
  { value: 'building', label: 'Building from zero' },
  { value: 'growing', label: 'Growing, with spare capacity' },
  { value: 'at_capacity', label: 'At capacity' },
  { value: 'rebuilding', label: 'Rebuilding or changing direction' },
]

export const PRIMARY_CHANNEL: Option[] = [
  { value: 'warm_outreach', label: 'Warm outreach' },
  { value: 'cold_outreach', label: 'Cold or researched outreach' },
  { value: 'content', label: 'Organic content' },
  { value: 'referrals', label: 'Referrals' },
  { value: 'events', label: 'Events' },
  { value: 'paid', label: 'Paid' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'none', label: 'None yet' },
]

export const ACTIVITY_CONSISTENCY: Option[] = [
  { value: '0', label: '0 weeks' },
  { value: '1', label: '1 week' },
  { value: '2', label: '2 weeks' },
  { value: '3', label: '3 weeks' },
  { value: '4', label: '4 weeks' },
  { value: 'no_plan', label: 'I had no plan' },
]

export const RESPONSE_ISSUE: Option[] = [
  { value: 'usually', label: 'Usually' },
  { value: 'sometimes', label: 'Sometimes' },
  { value: 'rarely', label: 'Rarely' },
  { value: 'na', label: 'Not applicable' },
  { value: 'unknown', label: 'I do not know' },
]

export const AFFORDABILITY_ISSUE: Option[] = [
  { value: 'often', label: 'Often' },
  { value: 'sometimes', label: 'Sometimes' },
  { value: 'rarely', label: 'Rarely' },
  { value: 'no_evidence', label: 'No evidence either way' },
]

export const AVOIDANCE_ISSUE: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'Unsure' },
]

export const CLIENT_SOURCE: Option[] = [
  { value: 'referral', label: 'Referral' },
  { value: 'existing', label: 'Existing relationship' },
  { value: 'outreach', label: 'Direct outreach' },
  { value: 'content', label: 'Content' },
  { value: 'event', label: 'Event' },
  { value: 'paid', label: 'Paid ad' },
  { value: 'other', label: 'Other' },
  { value: 'unknown', label: 'I do not know' },
]

export const RELATIONSHIP_LENGTH: Option[] = [
  { value: 'first', label: 'First interaction' },
  { value: 'under_1m', label: 'Under 1 month' },
  { value: '1_6m', label: '1 to 6 months' },
  { value: '6_24m', label: '6 to 24 months' },
  { value: 'over_2y', label: 'Over 2 years' },
  { value: 'unknown', label: 'I do not know' },
]

export const REVIEW_ANSWERS: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'partly', label: 'Partly' },
  { value: 'no', label: 'No' },
  { value: 'unknown', label: 'Do not know' },
  { value: 'na', label: 'N/A' },
]

export const REVIEW_OUTCOME: Option[] = [
  { value: 'no_fit', label: 'No fit' },
  { value: 'ongoing', label: 'Ongoing relationship' },
  { value: 'next_agreed', label: 'Next conversation agreed' },
  { value: 'offer_made', label: 'Offer made' },
  { value: 'enrolled', label: 'Client enrolled' },
  { value: 'unknown', label: 'I do not know' },
]

export const EXPERIMENT_FREQUENCY: Option[] = [
  { value: 'daily', label: 'Daily' },
  { value: '3x', label: '3x per week' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'custom', label: 'Something else' },
]

/* ── Field definitions ────────────────────────────────────────────────── */

export const GAME_FIELDS: FieldDef[] = [
  {
    id: 'current_game',
    label: 'Which description is closest to your current experience?',
    type: 'choice',
    options: CURRENT_GAME,
  },
  {
    id: 'desired_game',
    label: 'What would you genuinely like to create in the next 12 months?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'current_actions',
    label:
      'If someone watched how you spent your working hours last week, what would they conclude you were committed to?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'avoided_action',
    label: 'What action have you been postponing that might make a difference?',
    type: 'textarea',
    optional: true,
  },
]

export const CONTEXT_FIELDS: FieldDef[] = [
  {
    id: 'contact_occur',
    label:
      'When you imagine contacting someone you would love to work with, how does that person occur to you?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'self_occur',
    label: 'How do you imagine you occur to them?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'sales_assumption',
    label: 'What do you assume might happen if you reach out?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'supporting_facts',
    label: 'What observable facts support that assumption?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'alternative_context',
    label: 'What other interpretation could be equally consistent with those facts?',
    type: 'textarea',
    optional: true,
  },
  {
    id: 'new_action',
    label: 'If you acted from that alternative interpretation, what would you do differently?',
    type: 'textarea',
    optional: true,
  },
]

export const METRIC_FIELDS: FieldDef[] = [
  {
    id: 'revenue_90d',
    label: 'Revenue received from your practice in the last 90 days',
    type: 'number',
    money: true,
    max: 100_000_000,
  },
  {
    id: 'active_clients_90d',
    label: 'Paying clients served in the last 90 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'new_clients_90d',
    label: 'New paying clients enrolled in the last 90 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'outreach_30d',
    label: 'Individual, relevant outreach attempts you initiated in the last 30 days',
    help: 'Count attempts, not people reached. Exclude mass automated sends.',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'new_connections_30d',
    label: 'New relevant professional connections established in the last 30 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'meaningful_conversations_30d',
    label: 'Meaningful two-way conversations with potential buyers in the last 30 days',
    help: 'Conversations where their situation or a possible engagement was genuinely explored.',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'invitations_30d',
    label: 'Explicit invitations to a next conversation or session in the last 30 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'offers_30d',
    label: 'Specific proposals or offers to work together made in the last 30 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'new_sales_30d',
    label: 'New paying engagements agreed in the last 30 days',
    type: 'number',
    max: 100_000,
  },
  {
    id: 'marketing_hours_week',
    label: 'Average hours per week spent on client creation in the last 30 days',
    type: 'number',
    max: 168,
  },
  {
    id: 'content_hours_week',
    label: 'Average hours per week producing and distributing content in the last 30 days',
    type: 'number',
    max: 168,
  },
  {
    id: 'avg_engagement',
    label: 'Typical total fee per new engagement',
    type: 'number',
    money: true,
    max: 100_000_000,
    optional: true,
  },
  {
    id: 'client_capacity',
    label: 'Active clients you could realistically serve at one time',
    type: 'number',
    max: 100_000,
    optional: true,
  },
  {
    id: 'annual_goal',
    label: 'Desired annual practice revenue',
    type: 'number',
    money: true,
    max: 100_000_000,
  },
]

export const RATING_FIELDS: FieldDef[] = [
  {
    id: 'know_who',
    label: 'I know which kinds of people I can genuinely help, and where to find them.',
    type: 'scale',
  },
  {
    id: 'know_what',
    label: 'I know which client creation activities are worth prioritising.',
    type: 'scale',
  },
  { id: 'know_how', label: 'I know how to initiate and develop relevant conversations.', type: 'scale' },
  {
    id: 'know_when',
    label: 'I have protected time for client creation in my working week.',
    type: 'scale',
  },
  { id: 'know_frequency', label: 'I act consistently enough to learn what works.', type: 'scale' },
  {
    id: 'being',
    label:
      'I can notice interpretations about myself, money or other people without automatically treating them as facts.',
    type: 'scale',
  },
]

export const REVIEW_QUESTIONS: { id: keyof ConversationReview; label: string; short: string }[] = [
  {
    id: 'buyer_relevance',
    short: 'Mattered to them',
    label: 'Did this person have a problem, aspiration or opportunity that mattered to them?',
  },
  {
    id: 'buyer_capacity',
    short: 'Means to engage',
    label:
      'Was there reasonable evidence that they had the means or the authority to engage at your fees?',
  },
  {
    id: 'discovery',
    short: 'You understood',
    label: 'Did you understand what they wanted, what was happening now, and why it mattered?',
  },
  {
    id: 'relevance',
    short: 'You connected',
    label: 'Could you connect your actual experience to their specific situation?',
  },
  {
    id: 'invitation',
    short: 'You invited',
    label: 'Where appropriate, did you make a clear invitation or propose a next step?',
  },
  {
    id: 'follow_through',
    short: 'You followed up',
    label: 'Did you follow through on any agreed next step?',
  },
]

/* ── Answer shapes ────────────────────────────────────────────────────── */

export interface ClientOrigin {
  client_source: string
  relationship_length: string
  what_built_trust: string
  what_prompted_engagement: string
}

export interface ConversationReview {
  buyer_relevance: ReviewAnswer
  buyer_capacity: ReviewAnswer
  discovery: ReviewAnswer
  relevance: ReviewAnswer
  invitation: ReviewAnswer
  follow_through: ReviewAnswer
  outcome: string
}

export interface ExperimentPlan {
  hypothesis: string
  action: string
  frequency: string
  metric: string
  learning: string
  start_date: string
  reflection: string
}

export interface TrackerRow {
  date: string
  completed: boolean
  contacts: Numeric
  conversations: Numeric
  invitations: Numeric
  offers: Numeric
  notes: string
}

export interface PlaybookAnswers {
  intention: string

  current_game: string
  desired_game: string
  current_actions: string
  avoided_action: string

  clientOrigins: ClientOrigin[]
  source_reflection: string

  currency: string
  metrics: Record<string, Numeric>
  practice_status: string
  numbers_surprise: string
  unknown_metric: string

  contact_occur: string
  self_occur: string
  sales_assumption: string
  supporting_facts: string
  alternative_context: string
  new_action: string

  reviews: ConversationReview[]
  conversation_pattern: string
  conversation_learning: string

  ratings: Record<string, Numeric>
  primary_channel: string
  activity_consistency: string
  response_issue: string
  affordability_issue: string
  avoidance_issue: string
  avoidance_explanation: string

  experiment: ExperimentPlan
  tracker: TrackerRow[]
  closing_happened: string
  closing_learned: string
  closing_next: string
}

export function emptyReview(): ConversationReview {
  return {
    buyer_relevance: 'unknown',
    buyer_capacity: 'unknown',
    discovery: 'unknown',
    relevance: 'unknown',
    invitation: 'unknown',
    follow_through: 'unknown',
    outcome: 'unknown',
  }
}

export function emptyOrigin(): ClientOrigin {
  return {
    client_source: 'unknown',
    relationship_length: 'unknown',
    what_built_trust: '',
    what_prompted_engagement: '',
  }
}

export function emptyAnswers(): PlaybookAnswers {
  const metrics: Record<string, Numeric> = {}
  for (const f of METRIC_FIELDS) metrics[f.id] = null
  const ratings: Record<string, Numeric> = {}
  for (const f of RATING_FIELDS) ratings[f.id] = null

  return {
    intention: '',
    current_game: '',
    desired_game: '',
    current_actions: '',
    avoided_action: '',
    clientOrigins: [emptyOrigin()],
    source_reflection: '',
    currency: 'CHF',
    metrics,
    practice_status: '',
    numbers_surprise: '',
    unknown_metric: '',
    contact_occur: '',
    self_occur: '',
    sales_assumption: '',
    supporting_facts: '',
    alternative_context: '',
    new_action: '',
    reviews: [emptyReview(), emptyReview(), emptyReview()],
    conversation_pattern: '',
    conversation_learning: '',
    ratings,
    primary_channel: '',
    activity_consistency: '',
    response_issue: '',
    affordability_issue: '',
    avoidance_issue: '',
    avoidance_explanation: '',
    experiment: {
      hypothesis: '',
      action: '',
      frequency: '',
      metric: '',
      learning: '',
      start_date: '',
      reflection: '',
    },
    tracker: [],
    closing_happened: '',
    closing_learned: '',
    closing_next: '',
  }
}

/* ── Validation (shared by client and server) ─────────────────────────── */

export const MAX_SHORT_TEXT = 600
export const MAX_LONG_TEXT = 4000
export const MAX_ORIGINS = 5
export const MAX_REVIEWS = 5
export const MAX_TRACKER_ROWS = 14

const optionValues = (opts: Option[]) => opts.map((o) => o.value)

function str(v: unknown, max: number): string {
  if (typeof v !== 'string') return ''
  return v.slice(0, max)
}

function enumOr(v: unknown, opts: Option[], fallback = ''): string {
  return typeof v === 'string' && optionValues(opts).includes(v) ? v : fallback
}

function numeric(v: unknown, max: number): Numeric {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.min(Math.round(n * 100) / 100, max)
}

/**
 * A 1 to 5 rating. Out-of-range values become unknown rather than being
 * clamped: clamping 99 to 5 would invent an answer nobody gave.
 */
function rating(v: unknown): Numeric {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return null
  const r = Math.round(n)
  return r >= 1 && r <= 5 ? r : null
}

/**
 * Coerce arbitrary input into a valid PlaybookAnswers. Never throws: unknown
 * and malformed values become `null` or empty strings. Used on the server so
 * nothing from the client is trusted, and on load so an older stored payload
 * cannot break the workbook.
 */
export function coerceAnswers(input: unknown): PlaybookAnswers {
  const raw = (input ?? {}) as Record<string, any>
  const out = emptyAnswers()

  out.intention = str(raw.intention, MAX_LONG_TEXT)
  out.current_game = enumOr(raw.current_game, CURRENT_GAME)
  out.desired_game = str(raw.desired_game, MAX_LONG_TEXT)
  out.current_actions = str(raw.current_actions, MAX_LONG_TEXT)
  out.avoided_action = str(raw.avoided_action, MAX_LONG_TEXT)

  const origins = Array.isArray(raw.clientOrigins) ? raw.clientOrigins.slice(0, MAX_ORIGINS) : []
  out.clientOrigins = origins.length
    ? origins.map((o: any) => ({
        client_source: enumOr(o?.client_source, CLIENT_SOURCE, 'unknown'),
        relationship_length: enumOr(o?.relationship_length, RELATIONSHIP_LENGTH, 'unknown'),
        what_built_trust: str(o?.what_built_trust, MAX_SHORT_TEXT),
        what_prompted_engagement: str(o?.what_prompted_engagement, MAX_SHORT_TEXT),
      }))
    : [emptyOrigin()]
  out.source_reflection = str(raw.source_reflection, MAX_LONG_TEXT)

  out.currency = enumOr(raw.currency, CURRENCIES, 'CHF')
  for (const f of METRIC_FIELDS) {
    out.metrics[f.id] = numeric(raw.metrics?.[f.id], f.max ?? 100_000)
  }
  out.practice_status = enumOr(raw.practice_status, PRACTICE_STATUS)
  out.numbers_surprise = str(raw.numbers_surprise, MAX_LONG_TEXT)
  out.unknown_metric = str(raw.unknown_metric, MAX_LONG_TEXT)

  for (const f of CONTEXT_FIELDS) {
    ;(out as any)[f.id] = str(raw[f.id], MAX_LONG_TEXT)
  }

  const reviews = Array.isArray(raw.reviews) ? raw.reviews.slice(0, MAX_REVIEWS) : []
  out.reviews = reviews.length
    ? reviews.map((r: any) => ({
        buyer_relevance: enumOr(r?.buyer_relevance, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        buyer_capacity: enumOr(r?.buyer_capacity, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        discovery: enumOr(r?.discovery, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        relevance: enumOr(r?.relevance, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        invitation: enumOr(r?.invitation, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        follow_through: enumOr(r?.follow_through, REVIEW_ANSWERS, 'unknown') as ReviewAnswer,
        outcome: enumOr(r?.outcome, REVIEW_OUTCOME, 'unknown'),
      }))
    : [emptyReview(), emptyReview(), emptyReview()]
  out.conversation_pattern = str(raw.conversation_pattern, MAX_LONG_TEXT)
  out.conversation_learning = str(raw.conversation_learning, MAX_LONG_TEXT)

  for (const f of RATING_FIELDS) out.ratings[f.id] = rating(raw.ratings?.[f.id])
  out.primary_channel = enumOr(raw.primary_channel, PRIMARY_CHANNEL)
  out.activity_consistency = enumOr(raw.activity_consistency, ACTIVITY_CONSISTENCY)
  out.response_issue = enumOr(raw.response_issue, RESPONSE_ISSUE)
  out.affordability_issue = enumOr(raw.affordability_issue, AFFORDABILITY_ISSUE)
  out.avoidance_issue = enumOr(raw.avoidance_issue, AVOIDANCE_ISSUE)
  out.avoidance_explanation = str(raw.avoidance_explanation, MAX_LONG_TEXT)

  const e = (raw.experiment ?? {}) as Record<string, any>
  out.experiment = {
    hypothesis: str(e.hypothesis, MAX_LONG_TEXT),
    action: str(e.action, MAX_LONG_TEXT),
    frequency: enumOr(e.frequency, EXPERIMENT_FREQUENCY),
    metric: str(e.metric, MAX_LONG_TEXT),
    learning: str(e.learning, MAX_LONG_TEXT),
    start_date: str(e.start_date, 32),
    reflection: str(e.reflection, MAX_LONG_TEXT),
  }

  const tracker = Array.isArray(raw.tracker) ? raw.tracker.slice(0, MAX_TRACKER_ROWS) : []
  out.tracker = tracker.map((t: any) => ({
    date: str(t?.date, 32),
    completed: Boolean(t?.completed),
    contacts: numeric(t?.contacts, 10_000),
    conversations: numeric(t?.conversations, 10_000),
    invitations: numeric(t?.invitations, 10_000),
    offers: numeric(t?.offers, 10_000),
    notes: str(t?.notes, MAX_SHORT_TEXT),
  }))

  out.closing_happened = str(raw.closing_happened, MAX_LONG_TEXT)
  out.closing_learned = str(raw.closing_learned, MAX_LONG_TEXT)
  out.closing_next = str(raw.closing_next, MAX_LONG_TEXT)

  return out
}
