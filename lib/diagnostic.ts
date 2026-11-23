/**
 * The Practitioner Growth Playbook diagnostic.
 *
 * A pure, deterministic function. Same answers plus same version always give
 * the same result, which is why the result can be recomputed on the server
 * rather than trusted from the browser.
 *
 * It diagnoses a STAGE of client creation, never a personality. Where the
 * evidence is thin it says so, and where contradictory evidence exists it
 * reports that too rather than hiding it.
 */

import {
  PLAYBOOK_DIAGNOSTIC_VERSION,
  THRESHOLDS as T,
  UPSTREAM_ORDER,
  type ResultKey,
} from './diagnostic-config'
import type { ConversationReview, Numeric, PlaybookAnswers, ReviewAnswer } from './playbook-schema'

export type Strength = 'weak' | 'moderate' | 'strong'

export interface EvidenceRow {
  stage: string
  signal: string
  evidence: string
  strength: Strength
}

export interface DiagnosticResult {
  version: string
  primary: ResultKey
  secondary: ResultKey | null
  /** Human-readable observations behind the primary result. */
  evidence: EvidenceRow[]
  /** What the answers could not establish. */
  unknowns: string[]
  /** Evidence that points somewhere other than the primary result. */
  contradictions: string[]
}

const known = (n: Numeric): n is number => typeof n === 'number'

/* ── Conversation review helpers ──────────────────────────────────────── */

type ReviewField = 'buyer_relevance' | 'buyer_capacity' | 'discovery' | 'relevance' | 'invitation'

/** A review counts as usable once at least three of its stages are answered. */
function isUsableReview(r: ConversationReview): boolean {
  const fields: ReviewAnswer[] = [
    r.buyer_relevance,
    r.buyer_capacity,
    r.discovery,
    r.relevance,
    r.invitation,
    r.follow_through,
  ]
  return fields.filter((v) => v === 'yes' || v === 'partly' || v === 'no').length >= 3
}

interface Pattern {
  /** Reviews where this stage was actually answered yes/partly/no. */
  eligible: number
  /** Of those, how many were no or partly. */
  negative: number
  ratio: number
  /** True when there is enough to treat the stage as a hypothesis. */
  flagged: boolean
}

function patternFor(reviews: ConversationReview[], field: ReviewField): Pattern {
  const answers = reviews
    .map((r) => r[field])
    .filter((v): v is 'yes' | 'partly' | 'no' => v === 'yes' || v === 'partly' || v === 'no')
  const eligible = answers.length
  const negative = answers.filter((v) => v === 'no' || v === 'partly').length
  const ratio = eligible > 0 ? negative / eligible : 0
  return {
    eligible,
    negative,
    ratio,
    flagged: eligible >= T.MIN_REVIEWS_FOR_PATTERN && ratio >= T.PATTERN_THRESHOLD,
  }
}

/* ── The engine ───────────────────────────────────────────────────────── */

export function runDiagnostic(a: PlaybookAnswers): DiagnosticResult {
  const m = a.metrics
  const evidence: EvidenceRow[] = []
  const unknowns: string[] = []
  const contradictions: string[] = []

  const usableReviews = a.reviews.filter(isUsableReview)
  const reviewCount = usableReviews.length

  const activityFields = [
    'outreach_30d',
    'meaningful_conversations_30d',
    'invitations_30d',
    'offers_30d',
    'new_sales_30d',
    'revenue_90d',
    'new_clients_90d',
  ]
  const hasUsableActivity = activityFields.some((f) => known(m[f]))

  const missing = activityFields.filter((f) => !known(m[f]))
  if (missing.length > 0) {
    unknowns.push(
      `You left ${missing.length} of the ${activityFields.length} core activity numbers as unknown, so parts of this picture are inferred from fewer signals than ideal.`
    )
  }
  if (reviewCount < T.MIN_REVIEWS_FOR_PATTERN) {
    unknowns.push(
      `You reviewed ${reviewCount} ${reviewCount === 1 ? 'conversation' : 'conversations'} in enough detail to read. Patterns inside conversations need at least ${T.MIN_REVIEWS_FOR_PATTERN}, so nothing here is concluded from what happens in the room.`
    )
  }

  const result = (primary: ResultKey, secondary: ResultKey | null = null): DiagnosticResult => ({
    version: PLAYBOOK_DIAGNOSTIC_VERSION,
    primary,
    secondary: secondary === primary ? null : secondary,
    evidence,
    unknowns,
    contradictions,
  })

  /* 1. Not enough evidence to say anything ---------------------------- */
  if (!hasUsableActivity && reviewCount < T.MIN_REVIEWS_FOR_PATTERN) {
    evidence.push({
      stage: 'Evidence',
      signal: 'No usable activity counts and fewer than three reviewed conversations',
      evidence: 'There is nothing here yet that could locate a constraint.',
      strength: 'strong',
    })
    return result('insufficient_evidence')
  }

  const spareCapacity = ['building', 'growing', 'rebuilding'].includes(a.practice_status)
  const atCapacity = a.practice_status === 'at_capacity'

  /* Commercial ceiling, used by the at-capacity branch and by step 8. */
  const avg = m.avg_engagement
  const capacity = m.client_capacity
  const goal = m.annual_goal
  const ceiling = known(avg) && known(capacity) ? avg * capacity : null
  const ceilingBelowGoal = ceiling !== null && known(goal) && goal > 0 && ceiling < goal
  const affordabilityProblem = a.affordability_issue === 'often'

  /* Patterns inside conversations. */
  const pRelevanceOfBuyer = patternFor(usableReviews, 'buyer_relevance')
  const pCapacityOfBuyer = patternFor(usableReviews, 'buyer_capacity')
  const pDiscovery = patternFor(usableReviews, 'discovery')
  const pValue = patternFor(usableReviews, 'relevance')
  const pInvitation = patternFor(usableReviews, 'invitation')

  /* Cross-cutting: an interpretation may be in play. */
  const knowledgeRatings = [a.ratings.know_who, a.ratings.know_what, a.ratings.know_how].filter(
    known
  )
  const knowledgeMean =
    knowledgeRatings.length > 0
      ? knowledgeRatings.reduce((s, n) => s + n, 0) / knowledgeRatings.length
      : null
  const avoidanceReported = a.avoidance_issue === 'yes'
  const avoidanceArticulated = avoidanceReported && a.avoidance_explanation.trim().length > 0
  const knowledgeAdequate = knowledgeMean !== null && knowledgeMean >= T.ADEQUATE_KNOWLEDGE_MEAN
  const beingIsCandidate = avoidanceArticulated && knowledgeAdequate

  const beingAsSecondary = (): ResultKey | null => (avoidanceReported ? 'being' : null)

  if (avoidanceReported && !beingIsCandidate) {
    contradictions.push(
      'You report repeatedly avoiding an action you know you could take. That is not treated as the primary constraint here, because the stage evidence above is more specific, but it is worth watching whichever stage you work on.'
    )
  }

  /* 2. At capacity: low volume is not a deficiency ------------------- */
  if (atCapacity) {
    evidence.push({
      stage: 'Capacity',
      signal: 'Your practice is at capacity',
      evidence:
        'Low client creation volume is not read as a problem here. A full practice needs maintenance activity, not more of it.',
      strength: 'strong',
    })

    if (ceilingBelowGoal) {
      evidence.push({
        stage: 'Commercial model',
        signal: 'Your capacity ceiling sits below your revenue goal',
        evidence: `A typical engagement of ${fmt(avg)} across ${capacity} concurrent clients puts your ceiling near ${fmt(ceiling)}, against a goal of ${fmt(goal)}.`,
        strength: 'strong',
      })
      return result('economics', beingAsSecondary())
    }
    if (affordabilityProblem) {
      evidence.push({
        stage: 'Commercial model',
        signal: 'Price is often the main obstacle in relevant conversations',
        evidence:
          'With a full practice, that points at the structure of your offer rather than at your volume of activity.',
        strength: 'moderate',
      })
      return result('economics', beingAsSecondary())
    }
    if (!known(avg) || !known(capacity) || !known(goal)) {
      unknowns.push(
        'Without a typical engagement value, a realistic concurrent capacity and a revenue goal, the ceiling of your current model cannot be calculated. That calculation is the fastest way to know whether expansion needs a different structure.'
      )
    }
    evidence.push({
      stage: 'Overall',
      signal: 'A full practice with no single visible constraint',
      evidence:
        'The next move here is a choice about what to expand, not a repair of something broken.',
      strength: 'moderate',
    })
    return result('mixed', ceiling !== null || affordabilityProblem ? 'economics' : beingAsSecondary())
  }

  /* 3. Substantial outreach but almost no replies --------------------
     Checked before the activity rule, so that someone doing 200 attempts a
     month is never told to do more. */
  const outreach = m.outreach_30d
  if (
    known(outreach) &&
    outreach >= T.SUBSTANTIAL_OUTREACH_30D &&
    a.response_issue === 'rarely'
  ) {
    evidence.push({
      stage: 'Access and relevance',
      signal: 'High outreach volume with rare replies',
      evidence: `${outreach} outreach attempts in 30 days and replies described as rare. The volume is not the constraint.`,
      strength: 'strong',
    })
    if (outreach >= T.STRONG_OUTREACH_30D) {
      evidence.push({
        stage: 'Access and relevance',
        signal: 'Volume is already high',
        evidence:
          'At this level, adding attempts is unlikely to change the result. The audience, the message or the channel is what to test.',
        strength: 'moderate',
      })
    }
    return result('buyer_fit', beingAsSecondary())
  }

  /* 4. Insufficient activity ------------------------------------------ */
  const outreachIsChannel = ['warm_outreach', 'cold_outreach', 'mixed'].includes(a.primary_channel)
  const altChannel = ['content', 'referrals', 'events', 'paid'].includes(a.primary_channel)
  const altChannelWorking =
    altChannel && ((known(m.new_sales_30d) && m.new_sales_30d > 0) || (known(m.new_clients_90d) && m.new_clients_90d > 0))

  const lowOutreach = outreachIsChannel && known(outreach) && outreach < T.LOW_OUTREACH_30D
  const convos = m.meaningful_conversations_30d
  const lowConversations =
    known(convos) && convos < T.LOW_CONVERSATIONS_30D && !altChannelWorking

  if (spareCapacity && (lowOutreach || lowConversations)) {
    if (lowOutreach) {
      evidence.push({
        stage: 'Activity',
        signal: 'Outreach below the level that produces learning',
        evidence: `${outreach} relevant outreach attempts in 30 days, with outreach as your main channel and capacity to take on more clients.`,
        strength: 'strong',
      })
    }
    if (lowConversations) {
      evidence.push({
        stage: 'Activity',
        signal: 'Few meaningful conversations',
        evidence: `${convos} meaningful conversations with potential buyers in 30 days.`,
        strength: 'strong',
      })
    }
    if (a.activity_consistency === '0' || a.activity_consistency === 'no_plan') {
      evidence.push({
        stage: 'Activity',
        signal: 'No consistent client creation week',
        evidence:
          a.activity_consistency === 'no_plan'
            ? 'You had no intended client creation activity in the last four weeks.'
            : 'You completed your intended client creation activity in none of the last four weeks.',
        strength: 'moderate',
      })
    }

    /* A deliberate low-volume, high-value model is a real alternative. */
    if (
      known(avg) &&
      avg >= T.HIGH_VALUE_ENGAGEMENT &&
      known(m.new_sales_30d) &&
      m.new_sales_30d > 0
    ) {
      contradictions.push(
        `Your typical engagement is ${fmt(avg)} and you agreed ${m.new_sales_30d} new ${m.new_sales_30d === 1 ? 'engagement' : 'engagements'} in the last 30 days. A deliberately low-volume, high-value practice can look like low activity while working perfectly well. If that is your model, treat the volume target below as optional and watch the conversation quality instead.`
      )
    }
    if (ceilingBelowGoal) {
      contradictions.push(
        `Your current fees and capacity top out near ${fmt(ceiling)} against a goal of ${fmt(goal)}. More conversations will help, and on their own they will not close that gap.`
      )
    }

    return result('activity', ceilingBelowGoal ? 'economics' : beingAsSecondary())
  }

  /* 5. Access and relevance ------------------------------------------- */
  if (pRelevanceOfBuyer.flagged || pCapacityOfBuyer.flagged) {
    if (pRelevanceOfBuyer.flagged) {
      evidence.push({
        stage: 'Access and relevance',
        signal: 'The people you spoke with did not have a pressing reason to act',
        evidence: `In ${pRelevanceOfBuyer.negative} of ${pRelevanceOfBuyer.eligible} reviewed conversations, the person had no clear problem or opportunity that mattered to them, or only partly.`,
        strength: pRelevanceOfBuyer.eligible >= 4 ? 'strong' : 'moderate',
      })
    }
    if (pCapacityOfBuyer.flagged) {
      evidence.push({
        stage: 'Access and relevance',
        signal: 'Little evidence the people you spoke with could engage at your fees',
        evidence: `In ${pCapacityOfBuyer.negative} of ${pCapacityOfBuyer.eligible} reviewed conversations, there was no clear evidence of the means or the authority to proceed.`,
        strength: pCapacityOfBuyer.eligible >= 4 ? 'strong' : 'moderate',
      })
    }
    return result('buyer_fit', ceilingBelowGoal ? 'economics' : beingAsSecondary())
  }

  /* 6. Discovery ------------------------------------------------------ */
  if (pDiscovery.flagged) {
    evidence.push({
      stage: 'Discovery',
      signal: 'Conversations are not surfacing what the person is dealing with',
      evidence: `In ${pDiscovery.negative} of ${pDiscovery.eligible} reviewed conversations, you did not come away understanding what they wanted and why it mattered, or only partly.`,
      strength: pDiscovery.eligible >= 4 ? 'strong' : 'moderate',
    })
    return result('discovery', beingAsSecondary())
  }

  /* 7. Value relevance ------------------------------------------------ */
  if (pValue.flagged) {
    evidence.push({
      stage: 'Value relevance',
      signal: 'Your experience is not connecting to their situation',
      evidence: `Discovery is holding up, and in ${pValue.negative} of ${pValue.eligible} reviewed conversations you could not connect your actual experience to the specific situation, or only partly.`,
      strength: pValue.eligible >= 4 ? 'strong' : 'moderate',
    })
    return result('value', beingAsSecondary())
  }

  /* 8. Invitations ---------------------------------------------------- */
  const invitations = m.invitations_30d
  const lowInvitationRatio =
    known(invitations) &&
    known(convos) &&
    convos >= T.MIN_INVITATION_DENOMINATOR &&
    invitations / convos < T.LOW_INVITATION_RATIO

  if (pInvitation.flagged || lowInvitationRatio) {
    if (pInvitation.flagged) {
      evidence.push({
        stage: 'Invitations',
        signal: 'Relevant conversations are ending without a next step',
        evidence: `In ${pInvitation.negative} of ${pInvitation.eligible} reviewed conversations, no clear invitation or next step was made where one would have been appropriate, or only partly.`,
        strength: pInvitation.eligible >= 4 ? 'strong' : 'moderate',
      })
    }
    if (lowInvitationRatio) {
      evidence.push({
        stage: 'Invitations',
        signal: 'Few invitations relative to your conversations',
        evidence: `${invitations} explicit invitations against ${convos} meaningful conversations in 30 days. Not every conversation should end in an offer, and this gap is wide enough to look at.`,
        strength: 'moderate',
      })
    }
    return result('invitation', beingAsSecondary())
  }

  /* 9. Commercial model ----------------------------------------------- */
  if (ceilingBelowGoal || affordabilityProblem) {
    if (ceilingBelowGoal) {
      evidence.push({
        stage: 'Commercial model',
        signal: 'Your current structure cannot reach your goal',
        evidence: `A typical engagement of ${fmt(avg)} across ${capacity} concurrent clients puts your ceiling near ${fmt(ceiling)}, against a goal of ${fmt(goal)}. Your activity and your conversations are not the limit here.`,
        strength: 'strong',
      })
    }
    if (affordabilityProblem) {
      evidence.push({
        stage: 'Commercial model',
        signal: 'Price is often the main obstacle',
        evidence:
          'Among people who are otherwise relevant, affordability is the recurring sticking point. Raising fees is not automatically the answer, and the structure is worth modelling.',
        strength: 'moderate',
      })
    }
    return result('economics', beingAsSecondary())
  }

  /* 10. An interpretation is constraining action ---------------------- */
  if (beingIsCandidate) {
    evidence.push({
      stage: 'Way of being',
      signal: 'A known action, repeatedly avoided, with an explanation attached',
      evidence: `You rate your knowledge of who to reach, what to do and how to do it at an average of ${knowledgeMean!.toFixed(1)} out of 5, and you report repeatedly avoiding a specific action anyway. The gap is not knowledge.`,
      strength: 'moderate',
    })
    contradictions.push(
      'This is read from what you reported about your own avoidance, not diagnosed from your writing. If the action you avoid turns out to be genuinely unwise, that is worth more than any interpretation about it.'
    )
    return result('being')
  }

  /* 11. Nothing clearly emerges --------------------------------------- */
  evidence.push({
    stage: 'Overall',
    signal: 'No stage stands out as the constraint',
    evidence:
      'Your activity, the relevance of the people you reach, your conversations and your invitations all hold up against what you reported. Either the process is working, or the constraint is somewhere these questions did not reach.',
    strength: 'moderate',
  })
  return result('mixed', beingAsSecondary())
}

function fmt(n: Numeric): string {
  if (!known(n)) return 'an unknown amount'
  return new Intl.NumberFormat('en-CH', { maximumFractionDigits: 0 }).format(n)
}

/* ── Descriptive calculations shown in Step 3 ─────────────────────────── */

export interface RealityCalc {
  label: string
  value: string
  note?: string
}

/**
 * Descriptions of what already happened. Deliberately NOT forecasts, and
 * deliberately not cross-period conversion rates.
 */
export function realityCalcs(a: PlaybookAnswers): RealityCalc[] {
  const m = a.metrics
  const c = a.currency
  const out: RealityCalc[] = []
  const money = (n: number) =>
    `${c} ${new Intl.NumberFormat('en-CH', { maximumFractionDigits: 0 }).format(n)}`

  if (known(m.revenue_90d)) {
    out.push({
      label: 'Last 90 days, annualised',
      value: money(m.revenue_90d * 4),
      note: 'Your last 90 days multiplied by four. A description of that quarter, not a prediction of the year.',
    })
  }
  if (known(m.revenue_90d) && known(m.annual_goal) && m.annual_goal > 0) {
    const pct = Math.round(((m.revenue_90d * 4) / m.annual_goal) * 100)
    out.push({
      label: 'That rate against your goal',
      value: `${pct}%`,
      note: `Your goal is ${money(m.annual_goal)}.`,
    })
  }
  if (known(m.avg_engagement) && known(m.client_capacity) && m.client_capacity > 0) {
    out.push({
      label: 'Ceiling of your current model',
      value: money(m.avg_engagement * m.client_capacity),
      note: 'Your typical engagement value across the number of clients you could hold at once.',
    })
  }

  const stages: [string, Numeric][] = [
    ['Outreach attempts', m.outreach_30d],
    ['Meaningful conversations', m.meaningful_conversations_30d],
    ['Invitations', m.invitations_30d],
    ['Offers', m.offers_30d],
    ['New engagements', m.new_sales_30d],
  ]
  for (const [label, v] of stages) {
    if (known(v)) out.push({ label: `${label}, last 30 days`, value: String(v) })
  }

  if (known(m.marketing_hours_week)) {
    out.push({
      label: 'Hours a week on client creation',
      value: String(m.marketing_hours_week),
      note: known(m.content_hours_week)
        ? `Of which ${m.content_hours_week} on producing content.`
        : undefined,
    })
  }

  return out
}
