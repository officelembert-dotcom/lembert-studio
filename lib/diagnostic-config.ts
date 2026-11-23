/**
 * Versioned thresholds for the Practitioner Growth Playbook diagnostic.
 *
 * These are experimental heuristics informed by Moritz's experience of
 * building a practice. They are NOT validated population norms and must
 * never be presented to a user as benchmarks or standards.
 *
 * Bump PLAYBOOK_DIAGNOSTIC_VERSION whenever a threshold or a rule changes,
 * so that any stored or submitted result stays reproducible.
 */

export const PLAYBOOK_DIAGNOSTIC_VERSION = 'diagnostic-1.0.0'

export const THRESHOLDS = {
  /** Outreach in 30 days below which a practitioner with spare capacity who
   *  relies on outreach is probably not generating enough conversations. */
  LOW_OUTREACH_30D: 20,

  /** Meaningful conversations in 30 days below which an actively selling
   *  practitioner has too little to learn from. */
  LOW_CONVERSATIONS_30D: 4,

  /** Roughly 40 outreach attempts a week. Only meaningful if the outreach is
   *  relevant and personalised. */
  SUBSTANTIAL_OUTREACH_30D: 160,

  /** Roughly 50 a week. Above this, test quality before adding quantity. */
  STRONG_OUTREACH_30D: 200,

  /** Reviewed conversations needed before any pattern is even tentative. */
  MIN_REVIEWS_FOR_PATTERN: 3,

  /** Proportion of eligible reviewed conversations answered No or Partly at a
   *  stage before that stage is treated as a hypothesis. */
  PATTERN_THRESHOLD: 0.6,

  /** Invitations per meaningful conversation, only applied when there were at
   *  least MIN_INVITATION_DENOMINATOR conversations. Not every conversation
   *  should end in an offer. */
  LOW_INVITATION_RATIO: 0.25,
  MIN_INVITATION_DENOMINATOR: 5,

  /** Average engagement value above which a low-volume, high-value model is a
   *  plausible alternative explanation for low activity. */
  HIGH_VALUE_ENGAGEMENT: 10_000,

  /** Mean of the three knowledge ratings at or above which a practitioner is
   *  treated as knowing enough for avoidance to be the primary constraint. */
  ADEQUATE_KNOWLEDGE_MEAN: 3.5,
} as const

export type ResultKey =
  | 'activity'
  | 'buyer_fit'
  | 'discovery'
  | 'value'
  | 'invitation'
  | 'economics'
  | 'being'
  | 'insufficient_evidence'
  | 'mixed'

/** Upstream first. Used to break ties between equally supported signals. */
export const UPSTREAM_ORDER: ResultKey[] = [
  'activity',
  'buyer_fit',
  'discovery',
  'value',
  'invitation',
  'economics',
  'being',
]
