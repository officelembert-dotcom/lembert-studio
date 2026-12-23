import Link from 'next/link'
import { getPlaybook } from '@/lib/playbook'
import { pageAlternates } from '@/lib/seo'

const content = getPlaybook()

export const metadata = {
  alternates: pageAlternates('/practitioner-growth-playbook/privacy'),
  title: 'The Practitioner Growth Playbook: your data',
  description:
    'What this workbook stores, what is sent only if you choose to send it, and how to have it deleted.',
  robots: { index: false, follow: false },
}

const border = '1px solid rgba(227,217,189,0.12)'

export default function PlaybookPrivacy() {
  const p = content.privacyPage

  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <div style={{ height: '7rem' }} />

      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', opacity: 0.55 }}
      >
        {p.label}
      </p>

      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(1.75rem, 4.5vw, 2.5rem)',
          lineHeight: 1.12,
          letterSpacing: '-0.02em',
          maxWidth: '680px',
        }}
      >
        {p.title}
      </h1>

      <p
        className="font-fraunces italic text-birch mt-6"
        style={{ fontSize: '1.125rem', lineHeight: 1.6, opacity: 0.6, maxWidth: '560px' }}
      >
        {p.standfirst}
      </p>

      <div style={{ height: '3.5rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {p.sections.map((section) => (
        <section
          key={section.heading}
          style={{ paddingTop: '3.5rem', paddingBottom: '3.5rem', maxWidth: '620px' }}
        >
          <h2
            className="font-fraunces font-normal text-birch mb-6"
            style={{ fontSize: 'clamp(1.125rem, 2.5vw, 1.375rem)', lineHeight: 1.35 }}
          >
            {section.heading}
          </h2>
          <div className="space-y-5">
            {section.body.map((b, i) => (
              <p
                key={i}
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
              >
                {b}
              </p>
            ))}
          </div>
        </section>
      ))}

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      <section style={{ paddingTop: '3rem', paddingBottom: '9rem' }}>
        <div className="flex flex-wrap gap-6">
          <Link
            href="/practitioner-growth-playbook"
            className="font-inter font-medium uppercase no-underline"
            style={{
              color: 'var(--birch)',
              fontSize: '11px',
              letterSpacing: '0.26em',
              opacity: 0.6,
            }}
          >
            Back to the playbook
          </Link>
          <Link
            href="/impressum"
            className="font-inter font-medium uppercase no-underline"
            style={{
              color: 'var(--birch)',
              fontSize: '11px',
              letterSpacing: '0.26em',
              opacity: 0.4,
            }}
          >
            Impressum & site privacy
          </Link>
        </div>
      </section>
    </div>
  )
}
