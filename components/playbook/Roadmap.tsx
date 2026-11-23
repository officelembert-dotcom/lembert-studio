'use client'

import type { DiagnosticResult } from '@/lib/diagnostic'
import type { ResultKey } from '@/lib/diagnostic-config'
import type { ResultCopy } from '@/lib/playbook'
import { Aside, SectionLabel, border } from './fields'

export interface RoadmapLabels {
  heading: string
  primaryLabel: string
  whyLabel: string
  unknownsLabel: string
  contradictionsLabel: string
  distinctionLabel: string
  secondaryLabel: string
  experimentLabel: string
}

export default function Roadmap({
  result,
  copy,
  labels,
  experiment,
}: {
  result: DiagnosticResult
  copy: Record<ResultKey, ResultCopy>
  labels: RoadmapLabels
  /** The reader's own plan, once they have edited it. Falls back to the
   *  suggestion attached to the result. */
  experiment?: {
    hypothesis: string
    action: string
    frequency: string
    metric: string
    learning: string
    start_date?: string
  }
}) {
  const primary = copy[result.primary]
  const secondary = result.secondary ? copy[result.secondary] : null
  const plan = {
    hypothesis: experiment?.hypothesis?.trim() || primary.experiment.hypothesis,
    action: experiment?.action?.trim() || primary.experiment.action,
    frequency: experiment?.frequency?.trim() || primary.experiment.frequency,
    metric: experiment?.metric?.trim() || primary.experiment.metric,
    learning: experiment?.learning?.trim() || primary.experiment.learning,
    start_date: experiment?.start_date?.trim() || '',
  }

  return (
    <div className="playbook-print">
      {/* ── Primary result ──────────────────────────────────────────── */}
      <SectionLabel>{labels.primaryLabel}</SectionLabel>
      <h2
        className="font-fraunces font-normal text-birch mt-5"
        style={{
          fontSize: 'clamp(1.5rem, 4vw, 2.125rem)',
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          maxWidth: '620px',
        }}
      >
        {primary.title}
      </h2>
      <p
        className="font-fraunces font-normal text-birch mt-6"
        style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85, maxWidth: '600px' }}
      >
        {primary.explanation}
      </p>

      {/* ── Why this appeared ──────────────────────────────────────── */}
      {result.evidence.length > 0 && (
        <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
          <SectionLabel>{labels.whyLabel}</SectionLabel>
          <ul className="list-none m-0 p-0 mt-6" role="list">
            {result.evidence.map((e, i) => (
              <li
                key={i}
                style={{
                  borderTop: i === 0 ? border : undefined,
                  borderBottom: border,
                  paddingTop: '1.25rem',
                  paddingBottom: '1.25rem',
                }}
              >
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <p
                    className="font-fraunces font-normal text-birch m-0"
                    style={{ fontSize: '1rem', lineHeight: 1.5 }}
                  >
                    {e.signal}
                  </p>
                  <span
                    className="font-inter font-medium uppercase tracking-label shrink-0"
                    style={{
                      fontSize: '9.5px',
                      opacity: e.strength === 'strong' ? 0.75 : e.strength === 'moderate' ? 0.5 : 0.35,
                    }}
                  >
                    {e.strength}
                  </span>
                </div>
                <p
                  className="font-fraunces font-normal text-birch m-0"
                  style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.6 }}
                >
                  {e.evidence}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── What we cannot conclude ────────────────────────────────── */}
      {result.unknowns.length > 0 && (
        <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
          <SectionLabel>{labels.unknownsLabel}</SectionLabel>
          <ul className="list-none m-0 p-0 mt-6 space-y-4" role="list">
            {result.unknowns.map((u, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="font-inter shrink-0"
                  style={{ opacity: 0.25, marginTop: '0.3rem', fontSize: '0.9rem' }}
                  aria-hidden="true"
                >
                  ·
                </span>
                <span
                  className="font-fraunces font-normal text-birch"
                  style={{ fontSize: '0.9375rem', lineHeight: 1.75, opacity: 0.6 }}
                >
                  {u}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Contradictory evidence, shown rather than hidden ────────── */}
      {result.contradictions.length > 0 && (
        <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
          <SectionLabel>{labels.contradictionsLabel}</SectionLabel>
          <div className="mt-6 space-y-5">
            {result.contradictions.map((c, i) => (
              <p
                key={i}
                className="font-fraunces font-normal text-birch m-0"
                style={{ fontSize: '0.9375rem', lineHeight: 1.8, opacity: 0.65 }}
              >
                {c}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* ── A distinction ──────────────────────────────────────────── */}
      <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
        <Aside label={labels.distinctionLabel}>
          <p
            className="font-fraunces font-normal text-birch m-0"
            style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.9 }}
          >
            {primary.distinction}
          </p>
        </Aside>
      </section>

      {/* ── Secondary ──────────────────────────────────────────────── */}
      {secondary && (
        <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
          <SectionLabel>{labels.secondaryLabel}</SectionLabel>
          <p
            className="font-fraunces font-normal text-birch mt-5 mb-3"
            style={{ fontSize: '1.125rem', lineHeight: 1.4 }}
          >
            {secondary.shortName}
          </p>
          <p
            className="font-fraunces font-normal text-birch m-0"
            style={{ fontSize: '0.9375rem', lineHeight: 1.8, opacity: 0.6 }}
          >
            {secondary.explanation}
          </p>
        </section>
      )}

      {/* ── The experiment ─────────────────────────────────────────── */}
      <section style={{ paddingTop: '3.5rem', maxWidth: '620px' }}>
        <SectionLabel>{labels.experimentLabel}</SectionLabel>
        <dl className="m-0 mt-6">
          {[
            ['My working hypothesis', plan.hypothesis],
            ['For the next 14 days I will', plan.action],
            ['How often', frequencyLabel(plan.frequency)],
            ['I will measure', plan.metric],
            ['Evidence that would challenge my assumption', plan.learning],
            ...(plan.start_date ? ([['Starting', plan.start_date]] as [string, string][]) : []),
          ].map(([k, v], i) => (
            <div
              key={k}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '1.1rem',
                paddingBottom: '1.1rem',
              }}
            >
              <dt
                className="font-inter font-medium uppercase tracking-label mb-2"
                style={{ fontSize: '9.5px', opacity: 0.45 }}
              >
                {k}
              </dt>
              <dd
                className="font-fraunces font-normal text-birch m-0"
                style={{ fontSize: '1rem', lineHeight: 1.7, opacity: 0.88 }}
              >
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p
        className="font-inter mt-10 print-only"
        style={{ fontSize: '10px', opacity: 0.5 }}
      >
        The Practitioner Growth Playbook · Lembert Studio · lembertstudio.com · result{' '}
        {result.primary} · {result.version}
      </p>
    </div>
  )
}

function frequencyLabel(v: string): string {
  switch (v) {
    case 'daily':
      return 'Daily'
    case '3x':
      return 'Three times a week'
    case 'weekly':
      return 'Weekly'
    case 'custom':
      return 'A rhythm of my own'
    default:
      return v || 'Not set'
  }
}
