'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { runDiagnostic, type DiagnosticResult } from '@/lib/diagnostic'
import type { PlaybookContent } from '@/lib/playbook'
import { downloadAnswers, loadSession, type StoredSession } from '@/lib/playbook-storage'
import Roadmap from './Roadmap'
import { QuietButton, SectionLabel, border } from './fields'

/**
 * Reads the roadmap back out of this browser's stored session. Personal
 * answers are never put in the URL, so a direct visit with nothing stored
 * shows an empty state rather than an error.
 */
export default function ResultsView({ content }: { content: PlaybookContent }) {
  const [state, setState] = useState<'loading' | 'empty' | 'ready'>('loading')
  const [session, setSession] = useState<StoredSession | null>(null)
  const [result, setResult] = useState<DiagnosticResult | null>(null)

  useEffect(() => {
    const stored = loadSession()
    if (!stored) {
      setState('empty')
      return
    }
    setSession(stored)
    setResult(runDiagnostic(stored.answers))
    setState('ready')
  }, [])

  if (state === 'loading') {
    return (
      <p className="font-inter" style={{ fontSize: '12px', opacity: 0.4 }}>
        Looking for your saved answers…
      </p>
    )
  }

  if (state === 'empty' || !session || !result) {
    return (
      <div style={{ maxWidth: '560px' }}>
        <p
          className="font-fraunces font-normal text-birch"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
        >
          There are no saved answers in this browser. Your results live on your own device, so they
          will not appear on another computer or in a different browser.
        </p>
        <div className="mt-8">
          <Link
            href="/practitioner-growth-playbook/workbook"
            className="inline-block font-inter font-medium uppercase no-underline playbook-primary"
            style={{
              backgroundColor: 'var(--amber)',
              color: 'var(--surface)',
              padding: '0.8rem 2rem',
              fontSize: '12.5px',
              letterSpacing: '0.08em',
            }}
          >
            Open the workbook
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Roadmap
        result={result}
        copy={content.results}
        labels={content.steps.roadmap}
        experiment={session.answers.experiment}
      />

      <div style={{ paddingTop: '3.5rem', maxWidth: '620px' }} className="no-print">
        <div style={{ borderTop: border, paddingTop: '2rem' }}>
          <SectionLabel>{content.steps.roadmap.saveLabel}</SectionLabel>
          <p className="font-inter mt-3" style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}>
            {content.steps.roadmap.saveHelp}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuietButton onClick={() => window.print()}>
              {content.steps.roadmap.printButton}
            </QuietButton>
            <QuietButton
              onClick={() => downloadAnswers(session, 'practitioner-growth-playbook.json')}
            >
              {content.steps.roadmap.exportButton}
            </QuietButton>
            <Link
              href="/practitioner-growth-playbook/workbook"
              className="font-inter font-medium uppercase no-underline playbook-quiet"
              style={{
                color: 'var(--birch)',
                padding: '0.8rem 1.5rem',
                fontSize: '12.5px',
                letterSpacing: '0.08em',
                border,
                opacity: 0.7,
              }}
            >
              Back to the workbook
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
