import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { pageAlternates } from '@/lib/seo'
import RegisteredTracking from './RegisteredTracking'

interface RegisteredContent {
  registeredLabel: string
  registeredTitle: string
  registeredBody: string[]
  calendarCta: string
  registeredNext: string
  playbookTitle: string
  playbookCta: string
  playbookHref: string
  programTitle: string
  programCta: string
  programHref: string
}

const content: RegisteredContent = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'workshop.json'), 'utf-8')
)

export const metadata = {
  alternates: pageAlternates('/the-practitioner-game/workshop/registered'),
  title: 'You are registered — Build a Thriving Practice in 2027',
  description: 'Your place in the workshop on 20 January 2027 is confirmed.',
  // A confirmation page has nothing to offer a searcher, and indexing it would
  // let people reach it without registering, inflating the conversion count.
  robots: { index: false, follow: false },
}

const border = '1px solid rgba(227,217,189,0.12)'

/**
 * A calendar file built from the same facts as the page, so there is one place
 * to change the date. Served as a data URI: no route, no file to forget.
 */
const ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Lembert Studio//Workshop//EN',
  'CALSCALE:GREGORIAN',
  'BEGIN:VEVENT',
  'UID:thriving-practice-workshop-2027-01-20@lembertstudio.com',
  'DTSTAMP:20261231T000000Z',
  // 18:30 CET is 17:30 UTC; CET is UTC+1 and Switzerland is not on summer
  // time in January.
  'DTSTART:20270120T173000Z',
  'DTEND:20270120T190000Z',
  'SUMMARY:Build a Thriving Practice in 2027 — live workshop',
  'DESCRIPTION:Your personal Zoom joining link is in the confirmation email from Zoom.',
  'LOCATION:Zoom',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n')

const ICS_HREF = `data:text/calendar;charset=utf-8,${encodeURIComponent(ICS)}`

export default function Registered() {
  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <RegisteredTracking />
      <div style={{ height: '7rem' }} />

      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', color: 'var(--amber)' }}
      >
        {content.registeredLabel}
      </p>

      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(2rem, 5.5vw, 3.25rem)',
          lineHeight: 1.1,
          letterSpacing: '-0.025em',
          maxWidth: '680px',
        }}
      >
        {content.registeredTitle}
      </h1>

      <div className="space-y-6 mt-9" style={{ maxWidth: '600px' }}>
        {content.registeredBody.map((p, i) => (
          <p
            key={i}
            className="font-fraunces font-normal text-birch m-0"
            style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
          >
            {p}
          </p>
        ))}
      </div>

      <div className="mt-10">
        <a
          href={ICS_HREF}
          download="thriving-practice-workshop.ics"
          className="inline-block font-inter font-medium uppercase no-underline transition-all duration-300 hover:-translate-y-px"
          style={{
            backgroundColor: 'var(--amber)',
            color: 'var(--surface)',
            padding: '1rem 2.25rem',
            fontSize: '13px',
            letterSpacing: '0.08em',
          }}
        >
          {content.calendarCta}
        </a>
      </div>

      <div style={{ height: '5rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Prepare ───────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '9rem', maxWidth: '620px' }}>
        <p
          className="font-fraunces font-normal text-birch mb-9"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.8, maxWidth: '560px' }}
        >
          {content.registeredNext}
        </p>

        <h2
          className="font-fraunces font-normal text-birch mb-6"
          style={{ fontSize: 'clamp(1.375rem, 3vw, 1.75rem)', lineHeight: 1.3 }}
        >
          {content.playbookTitle}
        </h2>
        <Link
          href={content.playbookHref}
          className="inline-block font-inter font-medium uppercase tracking-label transition-all duration-300 hover:-translate-y-px"
          style={{
            fontSize: '11px',
            color: 'var(--amber)',
            borderBottom: '1px solid var(--amber)',
            paddingBottom: '0.35rem',
          }}
        >
          {content.playbookCta}
        </Link>

        <div style={{ height: '3.5rem' }} />

        <Link
          href={content.programHref}
          className="inline-block font-inter font-medium uppercase tracking-label transition-opacity duration-300 hover:opacity-100"
          style={{
            fontSize: '11px',
            opacity: 0.45,
            borderBottom: '1px solid rgba(227,217,189,0.25)',
            paddingBottom: '0.35rem',
          }}
        >
          {content.programCta} · {content.programTitle}
        </Link>
      </section>
    </div>
  )
}
