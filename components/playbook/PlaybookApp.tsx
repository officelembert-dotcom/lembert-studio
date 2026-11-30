'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { runDiagnostic, realityCalcs } from '@/lib/diagnostic'
import type { PlaybookContent } from '@/lib/playbook'
import {
  ACTIVITY_CONSISTENCY,
  AFFORDABILITY_ISSUE,
  AVOIDANCE_ISSUE,
  CLIENT_SOURCE,
  CONTEXT_FIELDS,
  CURRENCIES,
  CURRENT_GAME,
  EXPERIMENT_FREQUENCY,
  GAME_FIELDS,
  MAX_ORIGINS,
  MAX_REVIEWS,
  METRIC_FIELDS,
  PRACTICE_STATUS,
  PRIMARY_CHANNEL,
  RATING_FIELDS,
  RELATIONSHIP_LENGTH,
  RESPONSE_ISSUE,
  REVIEW_ANSWERS,
  REVIEW_OUTCOME,
  REVIEW_QUESTIONS,
  emptyAnswers,
  emptyOrigin,
  emptyReview,
  type ConversationReview,
  type Numeric,
  type PlaybookAnswers,
} from '@/lib/playbook-schema'
import {
  clearSession,
  downloadAnswers,
  loadSession,
  saveSession,
  type StoredSession,
} from '@/lib/playbook-storage'
import Roadmap from './Roadmap'
import {
  Aside,
  Checkbox,
  ChoiceField,
  NumberField,
  PrimaryButton,
  Prose,
  QuietButton,
  ScaleField,
  SectionLabel,
  TextArea,
  TextInput,
  border,
} from './fields'

const STEPS = [
  'welcome',
  'game',
  'creation',
  'reality',
  'context',
  'conversations',
  'diagnostic',
  'roadmap',
  'experiment',
  'next',
] as const
type StepId = (typeof STEPS)[number]

/** Forwards to an analytics provider if one ever appears. Never sends answers. */
function track(event: string, payload?: Record<string, string>) {
  if (typeof window === 'undefined') return
  const w = window as any
  try {
    if (typeof w.va === 'function') w.va('event', { name: event, ...payload })
    else if (typeof w.plausible === 'function') w.plausible(event, { props: payload })
    else if (typeof w.gtag === 'function') w.gtag('event', event, payload)
  } catch {
    /* analytics must never break the flow */
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** randomUUID needs a secure context, which localhost and https both are. */
function newUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    /* fall through */
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0
    const v = ch === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export default function PlaybookApp({
  content,
  startAt,
}: {
  content: PlaybookContent
  startAt?: StepId
}) {
  const [hydrated, setHydrated] = useState(false)
  const [answers, setAnswers] = useState<PlaybookAnswers>(emptyAnswers)
  const [stepIndex, setStepIndex] = useState(0)
  const [submissionId, setSubmissionId] = useState<string | undefined>()
  const topRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)

  /* ── Load whatever is in this browser ─────────────────────────────── */
  useEffect(() => {
    const stored = loadSession()
    if (stored) {
      setAnswers(stored.answers)
      setSubmissionId(stored.submissionId)
      const target = startAt ? STEPS.indexOf(startAt) : stored.stepIndex
      setStepIndex(Math.min(Math.max(target, 0), STEPS.length - 1))
    } else if (startAt) {
      setStepIndex(STEPS.indexOf(startAt))
    }
    setHydrated(true)
    track('playbook_start')
  }, [startAt])

  /* ── Autosave ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!hydrated) return
    saveSession({ answers, stepIndex, submissionId })
  }, [answers, stepIndex, submissionId, hydrated])

  /* ── Scroll to the top of the step, but not on first paint ────────── */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [stepIndex])

  const step = STEPS[stepIndex]
  const result = useMemo(() => runDiagnostic(answers), [answers])
  const calcs = useMemo(() => realityCalcs(answers), [answers])

  const set = useCallback(<K extends keyof PlaybookAnswers>(key: K, value: PlaybookAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
  }, [])

  const setMetric = (id: string, v: Numeric) =>
    setAnswers((prev) => ({ ...prev, metrics: { ...prev.metrics, [id]: v } }))
  const setRating = (id: string, v: Numeric) =>
    setAnswers((prev) => ({ ...prev, ratings: { ...prev.ratings, [id]: v } }))

  const goNext = () => {
    /* Entering the experiment step, seed any blank field from the result. */
    if (step === 'roadmap') {
      const suggestion = content.results[result.primary].experiment
      setAnswers((prev) => ({
        ...prev,
        experiment: {
          ...prev.experiment,
          hypothesis: prev.experiment.hypothesis || suggestion.hypothesis,
          action: prev.experiment.action || suggestion.action,
          frequency: prev.experiment.frequency || suggestion.frequency,
          metric: prev.experiment.metric || suggestion.metric,
          learning: prev.experiment.learning || suggestion.learning,
        },
      }))
    }
    if (step === 'diagnostic') {
      track('diagnostic_complete', { result: result.primary })
    }
    track('section_complete', { section: step })
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
  }
  const goBack = () => setStepIndex((i) => Math.max(i - 1, 0))

  const reset = () => {
    if (!window.confirm('Clear every answer in this browser? This cannot be undone.')) return
    clearSession()
    setAnswers(emptyAnswers())
    setSubmissionId(undefined)
    setStepIndex(0)
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-page px-6 md:px-10" style={{ paddingTop: '8rem', minHeight: '60vh' }}>
        <p className="font-inter" style={{ fontSize: '12px', opacity: 0.4 }}>
          Loading your workbook…
        </p>
      </div>
    )
  }

  const s = content.steps[step]

  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <div ref={topRef} style={{ height: '6.5rem', scrollMarginTop: '0' }} />

      <Progress steps={STEPS} content={content} current={stepIndex} onJump={setStepIndex} />

      <main style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
        <h1
          className="font-fraunces font-normal text-birch"
          style={{
            fontSize: 'clamp(1.625rem, 4.5vw, 2.5rem)',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            maxWidth: '680px',
          }}
        >
          {s.heading}
        </h1>

        <div style={{ paddingTop: '2.5rem', maxWidth: '620px' }}>
          {/* ══ Welcome ══════════════════════════════════════════════ */}
          {step === 'welcome' && (
            <>
              <Prose paragraphs={s.body} />
              <div style={{ paddingTop: '3rem' }}>
                <TextArea
                  label="What would make the next 30 minutes genuinely valuable for you?"
                  value={answers.intention}
                  onChange={(v) => set('intention', v)}
                  optional
                />
              </div>
            </>
          )}

          {/* ══ The game ═════════════════════════════════════════════ */}
          {step === 'game' && (
            <>
              <Prose paragraphs={s.body} />
              <div style={{ paddingTop: '3rem' }}>
                <Aside label={s.storyLabel}>
                  <Prose paragraphs={s.story} />
                </Aside>
              </div>
              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.exerciseLabel}</SectionLabel>
                <div className="mt-8 space-y-10">
                  <ChoiceField
                    label={GAME_FIELDS[0].label}
                    options={CURRENT_GAME}
                    value={answers.current_game}
                    onChange={(v) => set('current_game', v)}
                  />
                  {GAME_FIELDS.slice(1).map((f) => (
                    <TextArea
                      key={f.id}
                      label={f.label}
                      value={(answers as any)[f.id]}
                      onChange={(v) => set(f.id as any, v as any)}
                      optional={f.optional}
                    />
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: '3.5rem' }}>
                <Aside>
                  <p
                    className="font-fraunces text-birch m-0"
                    style={{ fontSize: '1.0625rem', lineHeight: 1.8 }}
                  >
                    {s.teaching}
                  </p>
                </Aside>
              </div>
            </>
          )}

          {/* ══ Client creation ══════════════════════════════════════ */}
          {step === 'creation' && (
            <>
              <Prose paragraphs={s.body} />
              <figure className="m-0" style={{ paddingTop: '3rem' }}>
                <blockquote className="m-0 p-0">
                  <p
                    className="font-fraunces font-normal text-birch m-0"
                    style={{ fontSize: 'clamp(1.375rem, 3.5vw, 1.75rem)', lineHeight: 1.4 }}
                  >
                    {s.pullQuote}
                  </p>
                </blockquote>
                <figcaption
                  className="font-inter mt-4"
                  style={{ fontSize: '12.5px', opacity: 0.45 }}
                >
                  {s.pullQuoteNote}
                </figcaption>
              </figure>
              <div style={{ paddingTop: '3rem' }}>
                <Prose paragraphs={s.bodyAfter} />
              </div>
              <div style={{ paddingTop: '3rem' }}>
                <Aside label={s.distinctionLabel}>
                  <p
                    className="font-fraunces text-birch m-0"
                    style={{ fontSize: '1.0625rem', lineHeight: 1.8 }}
                  >
                    {s.distinction}
                  </p>
                </Aside>
              </div>
              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.storyLabel}</SectionLabel>
                <div className="mt-6">
                  <Prose paragraphs={s.story} />
                </div>
              </div>

              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.exerciseLabel}</SectionLabel>
                <p
                  className="font-inter mt-3"
                  style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
                >
                  {s.exerciseHelp}
                </p>
                <div className="mt-8 space-y-8">
                  {answers.clientOrigins.map((o, i) => (
                    <div key={i} style={{ borderTop: border, paddingTop: '1.75rem' }}>
                      <div className="flex items-center justify-between mb-6">
                        <SectionLabel>Client {i + 1}</SectionLabel>
                        {answers.clientOrigins.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              set(
                                'clientOrigins',
                                answers.clientOrigins.filter((_, j) => j !== i)
                              )
                            }
                            className="font-inter"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--birch)',
                              opacity: 0.4,
                              fontSize: '11.5px',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              textUnderlineOffset: '3px',
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="space-y-7">
                        <ChoiceField
                          compact
                          label="Where did this client come from?"
                          options={CLIENT_SOURCE}
                          value={o.client_source}
                          onChange={(v) => updateOrigin(i, 'client_source', v)}
                        />
                        <ChoiceField
                          compact
                          label="How long had you known each other?"
                          options={RELATIONSHIP_LENGTH}
                          value={o.relationship_length}
                          onChange={(v) => updateOrigin(i, 'relationship_length', v)}
                        />
                        <TextInput
                          label="What built the trust?"
                          value={o.what_built_trust}
                          onChange={(v) => updateOrigin(i, 'what_built_trust', v)}
                        />
                        <TextInput
                          label="What prompted them to engage when they did?"
                          value={o.what_prompted_engagement}
                          onChange={(v) => updateOrigin(i, 'what_prompted_engagement', v)}
                        />
                      </div>
                    </div>
                  ))}
                  {answers.clientOrigins.length < MAX_ORIGINS && (
                    <QuietButton
                      onClick={() => set('clientOrigins', [...answers.clientOrigins, emptyOrigin()])}
                    >
                      Add another client
                    </QuietButton>
                  )}
                </div>
                <div style={{ paddingTop: '3rem' }}>
                  <TextArea
                    label="What patterns can you see? Which activities have actually produced clients, rather than merely kept you busy?"
                    value={answers.source_reflection}
                    onChange={(v) => set('source_reflection', v)}
                    optional
                    rows={4}
                  />
                </div>
              </div>
            </>
          )}

          {/* ══ Business reality ═════════════════════════════════════ */}
          {step === 'reality' && (
            <>
              <Prose paragraphs={s.body} />

              <div style={{ paddingTop: '2.5rem' }}>
                <Aside label={s.definitionsLabel}>
                  <p
                    className="font-fraunces text-birch m-0"
                    style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.85 }}
                  >
                    {s.definitions}
                  </p>
                </Aside>
              </div>

              <div style={{ paddingTop: '3.5rem' }} className="space-y-10">
                <ChoiceField
                  label="Where is your practice right now?"
                  options={PRACTICE_STATUS}
                  value={answers.practice_status}
                  onChange={(v) => set('practice_status', v)}
                />
                <ChoiceField
                  compact
                  label="Which currency are you answering in?"
                  options={CURRENCIES}
                  value={answers.currency}
                  onChange={(v) => set('currency', v)}
                />
                {METRIC_FIELDS.map((f) => (
                  <NumberField
                    key={f.id}
                    label={f.label}
                    help={f.help}
                    value={answers.metrics[f.id]}
                    onChange={(v) => setMetric(f.id, v)}
                    prefix={f.money ? answers.currency : undefined}
                    max={f.max}
                    optional={f.optional}
                  />
                ))}
              </div>

              {calcs.length > 0 && (
                <div style={{ paddingTop: '3.5rem' }}>
                  <SectionLabel>{s.calcLabel}</SectionLabel>
                  <dl className="m-0 mt-6">
                    {calcs.map((c, i) => (
                      <div
                        key={c.label}
                        style={{
                          borderTop: i === 0 ? border : undefined,
                          borderBottom: border,
                          paddingTop: '0.9rem',
                          paddingBottom: '0.9rem',
                        }}
                        className="flex items-baseline justify-between gap-6"
                      >
                        <div>
                          <dt
                            className="font-fraunces text-birch"
                            style={{ fontSize: '0.9375rem', lineHeight: 1.5, opacity: 0.75 }}
                          >
                            {c.label}
                          </dt>
                          {c.note && (
                            <p
                              className="font-inter m-0 mt-1"
                              style={{ fontSize: '11.5px', lineHeight: 1.55, opacity: 0.4 }}
                            >
                              {c.note}
                            </p>
                          )}
                        </div>
                        <dd
                          className="font-fraunces text-birch m-0 shrink-0"
                          style={{ fontSize: '1.0625rem' }}
                        >
                          {c.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p
                    className="font-inter mt-5"
                    style={{ fontSize: '11.5px', lineHeight: 1.7, opacity: 0.4 }}
                  >
                    {s.calcCaveat}
                  </p>
                </div>
              )}

              <div style={{ paddingTop: '3.5rem' }} className="space-y-10">
                <TextArea
                  label="Which number surprised you?"
                  value={answers.numbers_surprise}
                  onChange={(v) => set('numbers_surprise', v)}
                  optional
                />
                <TextArea
                  label="Which number do you not know yet?"
                  value={answers.unknown_metric}
                  onChange={(v) => set('unknown_metric', v)}
                  optional
                />
              </div>
            </>
          )}

          {/* ══ Context ══════════════════════════════════════════════ */}
          {step === 'context' && (
            <>
              <Prose paragraphs={s.body} />
              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.exerciseLabel}</SectionLabel>
                <div className="mt-8 space-y-10">
                  {CONTEXT_FIELDS.map((f) => (
                    <TextArea
                      key={f.id}
                      label={f.label}
                      value={(answers as any)[f.id]}
                      onChange={(v) => set(f.id as any, v as any)}
                      optional={f.optional}
                    />
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: '3.5rem' }}>
                <Aside label={s.teachingLabel}>
                  <p
                    className="font-fraunces text-birch m-0"
                    style={{ fontSize: '1.0625rem', lineHeight: 1.8 }}
                  >
                    {s.teaching}
                  </p>
                </Aside>
              </div>
            </>
          )}

          {/* ══ Conversations ════════════════════════════════════════ */}
          {step === 'conversations' && (
            <>
              <Prose paragraphs={s.body} />
              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.exerciseLabel}</SectionLabel>
                <p
                  className="font-inter mt-3"
                  style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
                >
                  {s.exerciseHelp}
                </p>
                <div className="mt-8 space-y-10">
                  {answers.reviews.map((r, i) => (
                    <div key={i} style={{ borderTop: border, paddingTop: '1.75rem' }}>
                      <div className="flex items-center justify-between mb-6">
                        <SectionLabel>Conversation {i + 1}</SectionLabel>
                        {answers.reviews.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              set('reviews', answers.reviews.filter((_, j) => j !== i))
                            }
                            className="font-inter"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--birch)',
                              opacity: 0.4,
                              fontSize: '11.5px',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              textUnderlineOffset: '3px',
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="space-y-7">
                        {REVIEW_QUESTIONS.map((q) => (
                          <ChoiceField
                            key={q.id}
                            compact
                            label={q.label}
                            options={REVIEW_ANSWERS}
                            value={r[q.id] as string}
                            onChange={(v) => updateReview(i, q.id, v as any)}
                          />
                        ))}
                        <ChoiceField
                          compact
                          label="How did it end?"
                          options={REVIEW_OUTCOME}
                          value={r.outcome}
                          onChange={(v) => updateReview(i, 'outcome', v as any)}
                        />
                      </div>
                    </div>
                  ))}
                  {answers.reviews.length < MAX_REVIEWS && (
                    <QuietButton
                      onClick={() => set('reviews', [...answers.reviews, emptyReview()])}
                    >
                      Add another conversation
                    </QuietButton>
                  )}
                </div>
              </div>

              <div style={{ paddingTop: '3.5rem' }} className="space-y-10">
                <TextArea
                  label="What tends to happen at the point where your conversations stop progressing?"
                  value={answers.conversation_pattern}
                  onChange={(v) => set('conversation_pattern', v)}
                  optional
                />
                <TextArea
                  label="What might you need to learn or practise?"
                  value={answers.conversation_learning}
                  onChange={(v) => set('conversation_learning', v)}
                  optional
                />
              </div>

              <div style={{ paddingTop: '3.5rem' }}>
                <Aside label={s.noteLabel}>
                  <p
                    className="font-fraunces text-birch m-0"
                    style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.85 }}
                  >
                    {s.note}
                  </p>
                </Aside>
              </div>
            </>
          )}

          {/* ══ Diagnostic inputs ════════════════════════════════════ */}
          {step === 'diagnostic' && (
            <>
              <Prose paragraphs={s.body} />
              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.ratingsLabel}</SectionLabel>
                <p
                  className="font-inter mt-3"
                  style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
                >
                  {s.ratingsHelp}
                </p>
                <div className="mt-8 space-y-9">
                  {RATING_FIELDS.map((f) => (
                    <ScaleField
                      key={f.id}
                      label={f.label}
                      value={answers.ratings[f.id]}
                      onChange={(v) => setRating(f.id, v)}
                    />
                  ))}
                </div>
              </div>

              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.gatingLabel}</SectionLabel>
                <div className="mt-8 space-y-10">
                  <ChoiceField
                    label="What is your main way of creating clients right now?"
                    options={PRIMARY_CHANNEL}
                    value={answers.primary_channel}
                    onChange={(v) => set('primary_channel', v)}
                  />
                  <ChoiceField
                    compact
                    label="In the last four weeks, how many weeks did you complete your intended client creation activity?"
                    options={ACTIVITY_CONSISTENCY}
                    value={answers.activity_consistency}
                    onChange={(v) => set('activity_consistency', v)}
                  />
                  <ChoiceField
                    compact
                    label="If you have made substantial relevant outreach, are you getting responses?"
                    options={RESPONSE_ISSUE}
                    value={answers.response_issue}
                    onChange={(v) => set('response_issue', v)}
                  />
                  <ChoiceField
                    compact
                    label="In relevant conversations, how often is price or ability to pay the main obstacle?"
                    options={AFFORDABILITY_ISSUE}
                    value={answers.affordability_issue}
                    onChange={(v) => set('affordability_issue', v)}
                  />
                  <ChoiceField
                    compact
                    label="Is there an important client creation action you know you could take, but repeatedly avoid?"
                    options={AVOIDANCE_ISSUE}
                    value={answers.avoidance_issue}
                    onChange={(v) => set('avoidance_issue', v)}
                  />
                  {answers.avoidance_issue === 'yes' && (
                    <TextArea
                      label="What explanation do you give yourself?"
                      value={answers.avoidance_explanation}
                      onChange={(v) => set('avoidance_explanation', v)}
                      optional
                    />
                  )}
                </div>
              </div>
            </>
          )}

          {/* ══ Roadmap ══════════════════════════════════════════════ */}
          {step === 'roadmap' && (
            <>
              <Roadmap
                result={result}
                copy={content.results}
                labels={content.steps.roadmap}
                experiment={answers.experiment}
              />
              <div style={{ paddingTop: '3.5rem' }} className="no-print">
                <SectionLabel>{s.saveLabel}</SectionLabel>
                <p
                  className="font-inter mt-3"
                  style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
                >
                  {s.saveHelp}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <QuietButton
                    onClick={() => {
                      track('results_export', { kind: 'print' })
                      window.print()
                    }}
                  >
                    {s.printButton}
                  </QuietButton>
                  <QuietButton
                    onClick={() => {
                      track('results_export', { kind: 'json' })
                      const session: StoredSession = {
                        storageVersion: 1,
                        answers,
                        stepIndex,
                        updatedAt: new Date().toISOString(),
                        submissionId,
                      }
                      downloadAnswers(session, 'practitioner-growth-playbook.json')
                    }}
                  >
                    {s.exportButton}
                  </QuietButton>
                </div>
              </div>
            </>
          )}

          {/* ══ Experiment ═══════════════════════════════════════════ */}
          {step === 'experiment' && (
            <>
              <Prose paragraphs={s.body} />
              <p
                className="font-inter mt-6"
                style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
              >
                {s.prefillNote}
              </p>
              <div style={{ paddingTop: '2.5rem' }} className="space-y-10">
                <TextArea
                  label="My working hypothesis is…"
                  value={answers.experiment.hypothesis}
                  onChange={(v) => setExperiment('hypothesis', v)}
                />
                <TextArea
                  label="For the next 14 days I will…"
                  value={answers.experiment.action}
                  onChange={(v) => setExperiment('action', v)}
                />
                <ChoiceField
                  compact
                  label="I will do it"
                  options={EXPERIMENT_FREQUENCY}
                  value={answers.experiment.frequency}
                  onChange={(v) => setExperiment('frequency', v)}
                />
                <TextArea
                  label="I will measure…"
                  value={answers.experiment.metric}
                  onChange={(v) => setExperiment('metric', v)}
                />
                <TextArea
                  label="Evidence that would challenge my current assumption would be…"
                  value={answers.experiment.learning}
                  onChange={(v) => setExperiment('learning', v)}
                />
                <TextInput
                  label="Starting on"
                  type="date"
                  value={answers.experiment.start_date}
                  onChange={(v) => setExperiment('start_date', v)}
                />
                <TextArea
                  label="What do I want to remember when this becomes uncomfortable?"
                  value={answers.experiment.reflection}
                  onChange={(v) => setExperiment('reflection', v)}
                  optional
                />
              </div>

              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.trackerLabel}</SectionLabel>
                <p
                  className="font-inter mt-3"
                  style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}
                >
                  {s.trackerHelp}
                </p>
                {answers.tracker.length === 0 ? (
                  <div className="mt-6">
                    <QuietButton onClick={startTracker}>Create my 14-day tracker</QuietButton>
                  </div>
                ) : (
                  <Tracker
                    rows={answers.tracker}
                    onChange={(rows) => set('tracker', rows)}
                    onClear={() => set('tracker', [])}
                  />
                )}
              </div>

              <div style={{ paddingTop: '3.5rem' }}>
                <SectionLabel>{s.closingLabel}</SectionLabel>
                <div className="mt-8 space-y-10">
                  <TextArea
                    label={s.closingQuestions[0]}
                    value={answers.closing_happened}
                    onChange={(v) => set('closing_happened', v)}
                    optional
                  />
                  <TextArea
                    label={s.closingQuestions[1]}
                    value={answers.closing_learned}
                    onChange={(v) => set('closing_learned', v)}
                    optional
                  />
                  <TextArea
                    label={s.closingQuestions[2]}
                    value={answers.closing_next}
                    onChange={(v) => set('closing_next', v)}
                    optional
                  />
                </div>
              </div>
            </>
          )}

          {/* ══ The next game ════════════════════════════════════════ */}
          {step === 'next' && (
            <>
              <Prose paragraphs={s.body} />

              <div style={{ paddingTop: '3.5rem' }}>
                <Aside label={s.inviteLabel}>
                  <Prose paragraphs={s.invite} />
                </Aside>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={content.meta.programHref}
                    onClick={() => track('program_cta_click')}
                    className="inline-block font-inter font-medium uppercase no-underline playbook-primary"
                    style={{
                      backgroundColor: 'var(--amber)',
                      color: 'var(--surface)',
                      padding: '0.8rem 2rem',
                      fontSize: '12.5px',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {s.inviteCta}
                  </Link>
                  <QuietButton onClick={() => setStepIndex(STEPS.indexOf('roadmap'))}>
                    {s.secondaryCta}
                  </QuietButton>
                </div>
              </div>

              <div style={{ paddingTop: '4rem' }}>
                <ConsentPanel
                  content={content}
                  answers={answers}
                  submissionId={submissionId}
                  onSubmitted={setSubmissionId}
                />
              </div>
            </>
          )}
        </div>

        {/* ── Navigation ─────────────────────────────────────────── */}
        <nav
          className="no-print flex flex-wrap items-center gap-3"
          style={{ paddingTop: '4rem', maxWidth: '620px' }}
          aria-label="Workbook navigation"
        >
          {stepIndex > 0 && <QuietButton onClick={goBack}>Back</QuietButton>}
          {stepIndex < STEPS.length - 1 && (
            <PrimaryButton onClick={goNext}>
              {s.cta ?? (step === 'roadmap' ? content.steps.roadmap.cta : 'Continue')}
            </PrimaryButton>
          )}
        </nav>

        <div style={{ paddingTop: '4rem', maxWidth: '620px' }} className="no-print">
          <div style={{ borderTop: border, paddingTop: '1.5rem' }} className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-inter m-0" style={{ fontSize: '11.5px', lineHeight: 1.6, opacity: 0.4 }}>
              Saved in this browser only. Nothing has been sent.{' '}
              <Link
                href="/practitioner-growth-playbook/privacy"
                style={{ color: 'var(--birch)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
              >
                How this works
              </Link>
            </p>
            <button
              type="button"
              onClick={reset}
              className="font-inter"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--birch)',
                opacity: 0.4,
                fontSize: '11.5px',
                cursor: 'pointer',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              Clear my answers
            </button>
          </div>
        </div>
      </main>
    </div>
  )

  /* ── Local helpers that need the closure ──────────────────────────── */

  function updateOrigin(i: number, key: string, v: string) {
    setAnswers((prev) => {
      const next = [...prev.clientOrigins]
      next[i] = { ...next[i], [key]: v }
      return { ...prev, clientOrigins: next }
    })
  }

  function updateReview(i: number, key: keyof ConversationReview, v: string) {
    setAnswers((prev) => {
      const next = [...prev.reviews]
      next[i] = { ...next[i], [key]: v } as ConversationReview
      return { ...prev, reviews: next }
    })
  }

  function setExperiment(key: string, v: string) {
    setAnswers((prev) => ({ ...prev, experiment: { ...prev.experiment, [key]: v } }))
  }

  function startTracker() {
    const start = answers.experiment.start_date
      ? new Date(answers.experiment.start_date)
      : new Date()
    const rows = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      return {
        date: Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10),
        completed: false,
        contacts: null,
        conversations: null,
        invitations: null,
        offers: null,
        notes: '',
      }
    })
    set('tracker', rows)
  }
}

/* ── Progress ─────────────────────────────────────────────────────────── */

function Progress({
  steps,
  content,
  current,
  onJump,
}: {
  steps: readonly string[]
  content: PlaybookContent
  current: number
  onJump: (i: number) => void
}) {
  return (
    <div className="no-print">
      <p className="font-inter font-medium uppercase tracking-label" style={{ fontSize: '10px', opacity: 0.4 }}>
        Stage {current + 1} of {steps.length} · {content.steps[steps[current]].nav}
      </p>
      <ol className="list-none m-0 p-0 mt-4 flex gap-1.5" role="list">
        {steps.map((id, i) => {
          const reached = i <= current
          return (
            <li key={id} style={{ flex: 1 }}>
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={i === current ? 'step' : undefined}
                title={content.steps[id].nav}
                style={{
                  display: 'block',
                  width: '100%',
                  height: '3px',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  background:
                    i === current
                      ? 'var(--amber)'
                      : reached
                        ? 'rgba(184,133,58,0.4)'
                        : 'rgba(227,217,189,0.12)',
                }}
              >
                <span className="sr-only">
                  Go to stage {i + 1}, {content.steps[id].nav}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ── 14-day tracker ───────────────────────────────────────────────────── */

function Tracker({
  rows,
  onChange,
  onClear,
}: {
  rows: PlaybookAnswers['tracker']
  onChange: (rows: PlaybookAnswers['tracker']) => void
  onClear: () => void
}) {
  const update = (i: number, key: string, v: unknown) => {
    const next = [...rows]
    next[i] = { ...next[i], [key]: v } as any
    onChange(next)
  }
  const num = (v: string): Numeric => {
    if (v === '') return null
    const n = Number(v)
    return Number.isFinite(n) && n >= 0 ? n : null
  }
  const cols: [string, string][] = [
    ['contacts', 'Contacts'],
    ['conversations', 'Convos'],
    ['invitations', 'Invites'],
    ['offers', 'Offers'],
  ]

  return (
    <div className="mt-6">
      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'collapse', minWidth: '560px' }}>
          <caption className="sr-only">
            Fourteen-day client creation tracker. One row per day.
          </caption>
          <thead>
            <tr>
              {['Day', 'Done', ...cols.map((c) => c[1]), 'Notes'].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="font-inter font-medium uppercase tracking-label text-left"
                  style={{
                    fontSize: '9.5px',
                    opacity: 0.45,
                    borderBottom: border,
                    padding: '0 0.5rem 0.6rem 0',
                    fontWeight: 500,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th
                  scope="row"
                  className="font-inter text-left"
                  style={{
                    fontSize: '11.5px',
                    opacity: 0.55,
                    borderBottom: border,
                    padding: '0.5rem 0.5rem 0.5rem 0',
                    whiteSpace: 'nowrap',
                    fontWeight: 400,
                  }}
                >
                  {r.date || `Day ${i + 1}`}
                </th>
                <td style={{ borderBottom: border, padding: '0.5rem 0.5rem 0.5rem 0' }}>
                  <input
                    type="checkbox"
                    checked={r.completed}
                    onChange={(e) => update(i, 'completed', e.target.checked)}
                    aria-label={`Completed on ${r.date || `day ${i + 1}`}`}
                    style={{ accentColor: 'var(--amber)', width: '15px', height: '15px', cursor: 'pointer' }}
                  />
                </td>
                {cols.map(([key, label]) => (
                  <td key={key} style={{ borderBottom: border, padding: '0.35rem 0.5rem 0.35rem 0' }}>
                    <input
                      type="number"
                      min={0}
                      value={(r as any)[key] === null ? '' : String((r as any)[key])}
                      onChange={(e) => update(i, key, num(e.target.value))}
                      aria-label={`${label} on ${r.date || `day ${i + 1}`}`}
                      className="font-fraunces playbook-field"
                      style={{
                        width: '58px',
                        background: 'rgba(227,217,189,0.03)',
                        border,
                        color: 'var(--birch)',
                        padding: '0.35rem 0.4rem',
                        fontSize: '13px',
                      }}
                    />
                  </td>
                ))}
                <td style={{ borderBottom: border, padding: '0.35rem 0' }}>
                  <input
                    type="text"
                    value={r.notes}
                    maxLength={600}
                    onChange={(e) => update(i, 'notes', e.target.value)}
                    aria-label={`Notes for ${r.date || `day ${i + 1}`}`}
                    className="font-fraunces playbook-field"
                    style={{
                      width: '100%',
                      minWidth: '120px',
                      background: 'rgba(227,217,189,0.03)',
                      border,
                      color: 'var(--birch)',
                      padding: '0.35rem 0.5rem',
                      fontSize: '13px',
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="font-inter mt-4"
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--birch)',
          opacity: 0.4,
          fontSize: '11.5px',
          cursor: 'pointer',
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
        }}
      >
        Remove the tracker
      </button>
    </div>
  )
}

/* ── Consent and submission ───────────────────────────────────────────── */

function ConsentPanel({
  content,
  answers,
  submissionId,
  onSubmitted,
}: {
  content: PlaybookContent
  answers: PlaybookAnswers
  submissionId?: string
  onSubmitted: (id: string) => void
}) {
  const c = content.consent
  const [share, setShare] = useState(false)
  const [email, setEmail] = useState('')
  const [marketing, setMarketing] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>(
    submissionId ? 'done' : 'idle'
  )
  const [emailError, setEmailError] = useState(false)
  /** Bots fill hidden fields. Humans do not see this one. */
  const [honeypot, setHoneypot] = useState('')
  /** Reused across retries, so a dropped response cannot create two rows. */
  const idempotencyKey = useRef<string>('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!share) return
    if (!idempotencyKey.current) idempotencyKey.current = newUuid()
    const trimmed = email.trim()
    if (trimmed !== '' && !EMAIL_RE.test(trimmed)) {
      setEmailError(true)
      return
    }
    setEmailError(false)
    setState('sending')

    // Fired before the submission and deliberately not awaited. The two are
    // separate promises the reader made: one to join the list, one to share
    // their answers. Chaining the subscribe to a successful Sheets write
    // meant a storage outage silently cost a subscriber too.
    if (marketing && trimmed) {
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, language: 'en' }),
        keepalive: true,
      }).catch(() => {})
    }

    try {
      const res = await fetch('/api/playbook-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          email: trimmed || undefined,
          marketingOptIn: marketing,
          consentToSubmit: true,
          consentTextVersion: c.version,
          idempotencyKey: idempotencyKey.current,
          honeypot,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json?.ok && typeof json.submissionId === 'string') {
        onSubmitted(json.submissionId)
        setState('done')
        track('submission_success')
      } else {
        setState('failed')
        track('submission_failure')
      }
    } catch {
      setState('failed')
      track('submission_failure')
    }
  }

  if (state === 'done') {
    return (
      <div style={{ borderTop: border, paddingTop: '2.5rem' }}>
        <SectionLabel>{c.successHeading}</SectionLabel>
        <p
          className="font-fraunces text-birch mt-5"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.85 }}
        >
          {c.successBody}
        </p>
        {submissionId && (
          <p className="font-inter mt-4" style={{ fontSize: '12px', opacity: 0.5 }}>
            Submission ID: <code style={{ opacity: 0.8 }}>{submissionId}</code>
          </p>
        )}
        <p className="font-inter mt-4" style={{ fontSize: '11.5px', lineHeight: 1.7, opacity: 0.4 }}>
          {c.deletionNote}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} style={{ borderTop: border, paddingTop: '2.5rem' }}>
      <SectionLabel>{c.heading}</SectionLabel>
      <div className="mt-6">
        <Prose paragraphs={c.body} />
      </div>

      <div className="grid gap-8 sm:grid-cols-2 mt-8">
        <div>
          <SectionLabel>{c.collectedLabel}</SectionLabel>
          <ul className="list-none m-0 p-0 mt-4 space-y-2.5" role="list">
            {c.collected.map((i) => (
              <li
                key={i}
                className="font-fraunces text-birch"
                style={{ fontSize: '0.9375rem', lineHeight: 1.65, opacity: 0.7 }}
              >
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionLabel>{c.notCollectedLabel}</SectionLabel>
          <ul className="list-none m-0 p-0 mt-4 space-y-2.5" role="list">
            {c.notCollected.map((i) => (
              <li
                key={i}
                className="font-fraunces text-birch"
                style={{ fontSize: '0.9375rem', lineHeight: 1.65, opacity: 0.45 }}
              >
                {i}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 space-y-6">
        <Checkbox label={c.shareLabel} checked={share} onChange={setShare} />

        {share && (
          <div className="space-y-6" style={{ paddingLeft: '1.75rem' }}>
            <TextInput
              label={c.emailLabel}
              help={c.emailHelp}
              type="email"
              value={email}
              onChange={setEmail}
            />
            {emailError && (
              <p className="font-inter" style={{ fontSize: '12px', color: 'var(--amber)' }} role="alert">
                That does not look like an email address. Leave it blank if you would rather not share it.
              </p>
            )}
            <Checkbox
              label={c.marketingLabel}
              help={c.marketingHelp}
              checked={marketing}
              onChange={setMarketing}
            />
          </div>
        )}

        {/* Honeypot: hidden from people, visible to naive bots. */}
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
          <label htmlFor="pb-website">Website</label>
          <input
            id="pb-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {state === 'failed' && (
          <div role="alert">
            <p className="font-fraunces text-birch" style={{ fontSize: '1rem', lineHeight: 1.7 }}>
              <strong style={{ fontWeight: 400 }}>{c.failureHeading}</strong> {c.failureBody}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <PrimaryButton type="submit" disabled={!share || state === 'sending'}>
            {state === 'sending' ? 'Sending…' : c.submitButton}
          </PrimaryButton>
          <p className="font-inter m-0" style={{ fontSize: '11.5px', opacity: 0.4 }}>
            {share ? c.deletionNote : c.skipButton}
          </p>
        </div>
      </div>
    </form>
  )
}
