/**
 * Scenario tests for the Practitioner Growth Playbook diagnostic.
 *
 * No test runner is installed in this project, so these compile with the
 * repo's own TypeScript and run on plain Node:
 *
 *   npx tsc -p scripts/tsconfig.test.json && node .test-build/scripts/diagnostic.test.js
 *
 * Every scenario here comes from section 7 of the implementation brief.
 */

import { runDiagnostic } from '../lib/diagnostic'
import {
  coerceAnswers,
  emptyAnswers,
  emptyReview,
  type ConversationReview,
  type PlaybookAnswers,
  type ReviewAnswer,
} from '../lib/playbook-schema'
import { sanitiseCell } from '../lib/google-sheets'

let passed = 0
const failures: string[] = []

function check(name: string, condition: boolean, detail = '') {
  if (condition) {
    passed++
    console.log(`  ok   ${name}`)
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

function expectResult(name: string, answers: PlaybookAnswers, expected: string) {
  const r = runDiagnostic(answers)
  check(name, r.primary === expected, `got "${r.primary}", expected "${expected}"`)
  return r
}

/** Build reviews where one stage is consistently negative. */
function reviews(
  count: number,
  overrides: Partial<Record<keyof ConversationReview, ReviewAnswer[]>>,
  base: ReviewAnswer = 'yes'
): ConversationReview[] {
  return Array.from({ length: count }, (_, i) => {
    const r: ConversationReview = {
      ...emptyReview(),
      buyer_relevance: base,
      buyer_capacity: base,
      discovery: base,
      relevance: base,
      invitation: base,
      follow_through: base,
      outcome: 'no_fit',
    }
    for (const [key, values] of Object.entries(overrides)) {
      if (values && values[i] !== undefined) {
        ;(r as any)[key] = values[i]
      }
    }
    return r
  })
}

const no5: ReviewAnswer[] = ['no', 'no', 'no', 'no', 'yes']

console.log('\nScenario 1: low outreach, spare capacity, few conversations')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 6
  a.metrics.meaningful_conversations_30d = 2
  a.activity_consistency = '1'
  expectResult('→ activity', a, 'activity')
}

console.log('\nScenario 2: substantial outreach, replies rare (must not be "activity")')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'cold_outreach'
  a.metrics.outreach_30d = 200
  a.metrics.meaningful_conversations_30d = 2
  a.response_issue = 'rarely'
  const r = expectResult('→ buyer_fit', a, 'buyer_fit')
  check(
    'volume is named as adequate, not the constraint',
    r.evidence.some((e) => /volume is not the constraint|volume is already high/i.test(e.evidence)),
  )
}

console.log('\nScenario 3: plenty of conversations, people did not have a reason to act')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 12
  a.reviews = reviews(5, { buyer_relevance: no5 })
  expectResult('→ buyer_fit', a, 'buyer_fit')
}

console.log('\nScenario 4: relevant buyers, discovery failing in 4 of 5')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 12
  a.reviews = reviews(5, { discovery: no5 })
  expectResult('→ discovery', a, 'discovery')
}

console.log('\nScenario 5: strong discovery, weak relevance')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 12
  a.reviews = reviews(5, { relevance: no5 })
  expectResult('→ value', a, 'value')
}

console.log('\nScenario 6: strong discovery and relevance, no invitations')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 12
  a.reviews = reviews(5, { invitation: no5 })
  expectResult('→ invitation', a, 'invitation')
}

console.log('\nScenario 6b: invitations far below conversations, no reviews at all')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 1
  expectResult('→ invitation', a, 'invitation')
}

console.log('\nScenario 7: at capacity, fees too low for the goal')
{
  const a = emptyAnswers()
  a.practice_status = 'at_capacity'
  a.primary_channel = 'referrals'
  a.metrics.outreach_30d = 1
  a.metrics.revenue_90d = 30_000
  a.metrics.avg_engagement = 2_000
  a.metrics.client_capacity = 10
  a.metrics.annual_goal = 200_000
  const r = expectResult('→ economics', a, 'economics')
  check(
    'low outreach is explicitly not held against a full practice',
    r.evidence.some((e) => /not read as a problem/i.test(e.evidence)),
  )
}

console.log('\nScenario 7b: at capacity with no commercial data (must not be "activity")')
{
  const a = emptyAnswers()
  a.practice_status = 'at_capacity'
  a.primary_channel = 'referrals'
  a.metrics.outreach_30d = 0
  a.metrics.revenue_90d = 40_000
  a.affordability_issue = 'rarely'
  const r = expectResult('→ mixed', a, 'mixed')
  check(
    'the missing ceiling calculation is named as an unknown',
    r.unknowns.some((u) => /ceiling of your current model/i.test(u)),
  )
}

console.log('\nScenario 8: a known action, avoided, with adequate knowledge')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 50
  a.metrics.meaningful_conversations_30d = 10
  a.metrics.invitations_30d = 5
  a.response_issue = 'sometimes'
  a.affordability_issue = 'rarely'
  a.reviews = reviews(3, {})
  a.ratings.know_who = 4
  a.ratings.know_what = 4
  a.ratings.know_how = 4
  a.avoidance_issue = 'yes'
  a.avoidance_explanation = 'They will think I am desperate.'
  const r = expectResult('→ being', a, 'being')
  check(
    'it is framed as reported, not psychologically diagnosed',
    r.contradictions.some((c) => /not diagnosed from your writing/i.test(c)),
  )
}

console.log('\nScenario 8b: avoidance reported but knowledge is low (must not be "being")')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 50
  a.metrics.meaningful_conversations_30d = 10
  a.metrics.invitations_30d = 5
  a.response_issue = 'sometimes'
  a.affordability_issue = 'rarely'
  a.reviews = reviews(3, {})
  a.ratings.know_who = 2
  a.ratings.know_what = 2
  a.ratings.know_how = 1
  a.avoidance_issue = 'yes'
  a.avoidance_explanation = 'I do not know where to start.'
  const r = expectResult('→ mixed', a, 'mixed')
  check('avoidance is carried as a secondary signal', r.secondary === 'being')
}

console.log('\nScenario 9: no metrics and no reviews')
{
  const a = emptyAnswers()
  const r = expectResult('→ insufficient_evidence', a, 'insufficient_evidence')
  check('no secondary is invented', r.secondary === null)
}

console.log('\nScenario 10: a process that holds up')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 80
  a.metrics.meaningful_conversations_30d = 12
  a.metrics.invitations_30d = 8
  a.metrics.offers_30d = 4
  a.metrics.new_sales_30d = 2
  a.response_issue = 'usually'
  a.affordability_issue = 'rarely'
  a.avoidance_issue = 'no'
  a.reviews = reviews(4, {})
  expectResult('→ mixed', a, 'mixed')
}

console.log('\nUnknown is not zero')
{
  const zero = emptyAnswers()
  zero.practice_status = 'growing'
  zero.primary_channel = 'warm_outreach'
  zero.metrics.outreach_30d = 0
  expectResult('outreach of 0 reads as too little activity', zero, 'activity')

  const unknown = emptyAnswers()
  unknown.practice_status = 'growing'
  unknown.primary_channel = 'warm_outreach'
  unknown.metrics.outreach_30d = null
  unknown.metrics.revenue_90d = 20_000
  unknown.affordability_issue = 'rarely'
  const r = runDiagnostic(unknown)
  check(
    'unknown outreach does not read as too little activity',
    r.primary !== 'activity',
    `got "${r.primary}"`,
  )
  check('the gap is reported as an unknown', r.unknowns.length > 0)
}

console.log('\nA deliberate low-volume, high-value practice is contradicted, not overruled')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 8
  a.metrics.meaningful_conversations_30d = 3
  a.metrics.avg_engagement = 40_000
  a.metrics.new_sales_30d = 1
  const r = expectResult('→ activity', a, 'activity')
  check(
    'the high-value alternative explanation is shown',
    r.contradictions.some((c) => /low-volume, high-value/i.test(c)),
  )
}

console.log('\nThin review evidence never produces a conversation-stage verdict')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.metrics.invitations_30d = 12
  a.affordability_issue = 'rarely'
  /* Two negative reviews is below the minimum for a pattern. */
  a.reviews = reviews(2, { discovery: ['no', 'no'] })
  const r = runDiagnostic(a)
  check('two reviews do not reach "discovery"', r.primary !== 'discovery', `got "${r.primary}"`)
  check(
    'the shortfall is named',
    r.unknowns.some((u) => /at least 3/i.test(u)),
  )
}

console.log('\nReproducibility')
{
  const a = emptyAnswers()
  a.practice_status = 'growing'
  a.primary_channel = 'warm_outreach'
  a.metrics.outreach_30d = 60
  a.metrics.meaningful_conversations_30d = 20
  a.reviews = reviews(5, { relevance: no5 })
  const first = runDiagnostic(a)
  const second = runDiagnostic(coerceAnswers(JSON.parse(JSON.stringify(a))))
  check(
    'same answers give an identical result after a round trip through storage',
    JSON.stringify(first) === JSON.stringify(second),
  )
  check('the result carries its version', first.version.startsWith('diagnostic-'))
}

console.log('\nMalformed input cannot break the engine')
{
  const junk = coerceAnswers({
    metrics: { outreach_30d: 'not a number', revenue_90d: -5, annual_goal: 1e99 },
    ratings: { know_who: 99, being: 'three' },
    reviews: 'nope',
    clientOrigins: [{ client_source: '=HYPERLINK("evil")' }],
    practice_status: 'wat',
    experiment: { frequency: 'hourly' },
  })
  check('a non-numeric count becomes unknown', junk.metrics.outreach_30d === null)
  check('a negative count becomes unknown', junk.metrics.revenue_90d === null)
  check('an out-of-range goal is clamped', junk.metrics.annual_goal === 100_000_000)
  check('an out-of-range rating becomes unknown', junk.ratings.know_who === null)
  check('a non-numeric rating becomes unknown', junk.ratings.being === null)
  check('reviews fall back to three blanks', junk.reviews.length === 3)
  check('an unrecognised choice is dropped', junk.practice_status === '')
  check('an unrecognised frequency is dropped', junk.experiment.frequency === '')
  check('an unrecognised source becomes unknown', junk.clientOrigins[0].client_source === 'unknown')
  const r = runDiagnostic(junk)
  check('the engine still returns a result', typeof r.primary === 'string')
}

console.log('\nFormula-like input is neutralised before it reaches a spreadsheet')
{
  check('a leading = is escaped', sanitiseCell('=1+1') === "'=1+1")
  check('a leading + is escaped', sanitiseCell('+44 79 123') === "'+44 79 123")
  check('a leading - is escaped', sanitiseCell('-5 clients') === "'-5 clients")
  check('a leading @ is escaped', sanitiseCell('@everyone') === "'@everyone")
  check('a leading newline is escaped', sanitiseCell('\n=BAD()') === "'\n=BAD()")
  check('ordinary text is untouched', sanitiseCell('I avoid calling people') === 'I avoid calling people')
  check('null becomes empty', sanitiseCell(null) === '')
  check('a boolean becomes yes or no', sanitiseCell(true) === 'yes')
}

/* ── Summary ──────────────────────────────────────────────────────────── */

console.log(`\n${'─'.repeat(60)}`)
if (failures.length === 0) {
  console.log(`All ${passed} checks passed.`)
  process.exit(0)
} else {
  console.log(`${passed} passed, ${failures.length} FAILED:`)
  for (const f of failures) console.log(`  · ${f}`)
  process.exit(1)
}
