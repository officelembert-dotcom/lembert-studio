import Link from 'next/link'
import { getPlaybook } from '@/lib/playbook'
import StartButtons from '@/components/playbook/StartButtons'
import { pageAlternates } from '@/lib/seo'

const content = getPlaybook()

export const metadata = {
  alternates: pageAlternates('/practitioner-growth-playbook'),
  title: 'The Practitioner Growth Playbook',
  description:
    'A free interactive workbook for coaches, consultants and independent practitioners. Look at how you create clients, find the most plausible constraint, and design a 14-day experiment.',
  // Unlisted for now, in line with the rest of the practitioner work. Remove
  // this block and add the route to app/sitemap.ts to make it public.
  robots: { index: false, follow: false },
  openGraph: {
    title: 'The Practitioner Growth Playbook',
    description:
      'Discover what is limiting your practice. Learn how to create more clients. Build your next breakthrough.',
  },
}

const border = '1px solid rgba(227,217,189,0.12)'

export default function PlaybookLanding() {
  const { meta, landing } = content

  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <div style={{ height: '7rem' }} />

      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', opacity: 0.55 }}
      >
        {meta.eyebrow}
      </p>

      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(2rem, 5.5vw, 3.25rem)',
          lineHeight: 1.08,
          letterSpacing: '-0.025em',
          maxWidth: '740px',
        }}
      >
        {meta.title}
      </h1>

      <p
        className="font-fraunces italic text-birch mt-6"
        style={{ fontSize: '1.25rem', lineHeight: 1.6, opacity: 0.6, maxWidth: '560px' }}
      >
        {meta.promise}
      </p>

      <div style={{ height: '3.5rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      <div className="space-y-6" style={{ maxWidth: '620px', paddingTop: '3.5rem' }}>
        {landing.intro.map((p, i) => (
          <p
            key={i}
            className="font-fraunces font-normal text-birch"
            style={{ fontSize: '1.125rem', lineHeight: 1.85, opacity: 0.88 }}
          >
            {p}
          </p>
        ))}
      </div>

      <div style={{ paddingTop: '2.5rem' }}>
        <StartButtons startLabel={landing.startButton} resumeLabel={landing.resumeButton} />
        <p className="font-inter text-birch mt-5" style={{ fontSize: '12.5px', opacity: 0.45 }}>
          {meta.timeEstimate}
        </p>
      </div>

      {/* ── What you will leave with ──────────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {landing.takeawaysLabel}
        </p>
        <ul className="list-none m-0 p-0 space-y-4" role="list">
          {landing.takeaways.map((item) => (
            <li key={item} className="flex items-start gap-4">
              <span
                className="shrink-0"
                style={{
                  width: '5px',
                  height: '5px',
                  marginTop: '0.75rem',
                  backgroundColor: 'var(--amber)',
                  borderRadius: '50%',
                }}
                aria-hidden="true"
              />
              <span
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.75, opacity: 0.85 }}
              >
                {item}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div style={{ height: '4.5rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Who it is for ─────────────────────────────────────────── */}
      <Block label={landing.audienceLabel} paragraphs={landing.audience} />

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── The approach ──────────────────────────────────────────── */}
      <Block label={landing.approachLabel} paragraphs={landing.approach} />

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── About the author ──────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {landing.authorLabel}
        </p>
        <div
          className="space-y-5"
          style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
        >
          {landing.author.map((p, i) => (
            <p
              key={i}
              className="font-fraunces font-normal text-birch"
              style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.9 }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Closing ───────────────────────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', paddingBottom: '9rem' }}>
        <p
          className="font-fraunces font-normal text-birch mb-4"
          style={{ fontSize: 'clamp(1.375rem, 3.5vw, 1.75rem)', lineHeight: 1.4 }}
        >
          {landing.closingTitle}
        </p>
        <p
          className="font-fraunces font-normal text-birch mb-10"
          style={{ fontSize: '1.0625rem', lineHeight: 1.75, opacity: 0.6, maxWidth: '480px' }}
        >
          {landing.closingText}
        </p>

        <StartButtons startLabel={landing.startButton} resumeLabel={landing.resumeButton} />

        <p
          className="font-inter text-birch mt-8"
          style={{ fontSize: '11.5px', lineHeight: 1.75, opacity: 0.4, maxWidth: '480px' }}
        >
          {landing.privacyNote}{' '}
          <Link
            href="/practitioner-growth-playbook/privacy"
            style={{ color: 'var(--birch)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
          >
            See the privacy details
          </Link>
          .
        </p>
      </section>
    </div>
  )
}

function Block({ label, paragraphs }: { label: string; paragraphs: string[] }) {
  return (
    <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', opacity: 0.55 }}
      >
        {label}
      </p>
      <div className="space-y-5">
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className="font-fraunces font-normal text-birch"
            style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
          >
            {p}
          </p>
        ))}
      </div>
    </section>
  )
}
