'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { readConsent, writeConsent, captureAttribution } from '@/lib/tracking'

const border = '1px solid rgba(227,217,189,0.12)'

/**
 * Asks before any measurement cookie is set.
 *
 * Deliberately not a blocking overlay: it sits at the foot of the screen and
 * the page stays readable and usable behind it. Declining is one click, the
 * same size as accepting, because a banner that makes refusal harder is not
 * consent. Nothing is pre-selected and nothing loads until a choice is made.
 */
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    captureAttribution()
    if (readConsent() === 'unset') setVisible(true)
  }, [])

  if (!visible) return null

  function choose(value: 'granted' | 'denied') {
    writeConsent(value)
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Measurement consent"
      className="fixed bottom-0 left-0 right-0 z-[60]"
      style={{ backgroundColor: 'var(--surface)', borderTop: border }}
    >
      <div className="mx-auto max-w-page px-6 md:px-10 py-6 md:py-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
          <p
            className="font-fraunces font-normal text-birch m-0"
            style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.8, maxWidth: '620px' }}
          >
            I would like to measure which pages people find useful, which sets a cookie
            from Meta. Nothing is measured unless you agree.{' '}
            <Link
              href="/impressum"
              className="underline"
              style={{ textUnderlineOffset: '3px', opacity: 0.75 }}
            >
              Which services I use
            </Link>
          </p>

          <div className="flex items-center gap-7 shrink-0">
            <button
              type="button"
              onClick={() => choose('denied')}
              className="font-inter font-medium uppercase tracking-label transition-opacity duration-300 hover:opacity-100"
              style={{ fontSize: '11px', opacity: 0.55, background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--birch)' }}
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose('granted')}
              className="font-inter font-medium uppercase tracking-label transition-all duration-300 hover:-translate-y-px"
              style={{
                fontSize: '11px',
                color: 'var(--amber)',
                borderBottom: '1px solid var(--amber)',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                paddingBottom: '0.35rem',
                cursor: 'pointer',
              }}
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
