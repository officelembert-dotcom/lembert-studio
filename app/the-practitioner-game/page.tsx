import fs from 'fs'
import path from 'path'
import Link from 'next/link'

interface PractitionerContent {
  label: string
  title: string
  standfirst: string
  opening: string[]
  promiseLabel: string
  promise: string[]
  storyLabel: string
  story: string[]
  gamesLabel: string
  games: { title: string; body: string }[]
  gamesNote: string
  whatThisIsLabel: string
  whatThisIs: string[]
  qualificationsLabel: string
  qualifications: string[]
  notForLabel: string
  notFor: string[]
  logisticsLabel: string
  logistics: string[]
  investmentLabel: string
  investment: string[]
  bonusesLabel: string
  bonuses: string[]
  guaranteeLabel: string
  guarantee: string[]
  voicesLabel: string
  voices: { quote: string; name: string; title: string }[]
  workbookLabel: string
  workbookTitle: string
  workbookText: string
  workbookCta: string
  workbookHref: string
  closing: string
  details: { label: string; value: string }[]
  ctaButton: string
  email: string
}

const content: PractitionerContent = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'practitioner-game.json'), 'utf-8')
)

export const metadata = {
  title: 'The Practitioner Game',
  description:
    'Three months with up to twelve coaches and practitioners. Six live group sessions, working on your actual offers, conversations and numbers. Starts end of February 2027.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'The Practitioner Game',
    description: 'For practitioners who intend to thrive through what is coming, not survive it.',
  },
}

const CTA_HREF =
  `mailto:${content.email}` +
  '?subject=' + encodeURIComponent('The Practitioner Game — let us talk') +
  '&body=' + encodeURIComponent(
    'Hi Moritz,\n\nI would like to talk about The Practitioner Game.\n\nMy name is: \nMy practice is: \nWhere I am now: \nWhat I want to create in the next three months: \n'
  )

const border = '1px solid rgba(227,217,189,0.12)'

export default function PractitionerGame() {
  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <div style={{ height: '7rem' }} />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', opacity: 0.55 }}
      >
        {content.label}
      </p>

      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(2.25rem, 5.5vw, 3.5rem)',
          lineHeight: 1.08,
          letterSpacing: '-0.025em',
          maxWidth: '720px',
        }}
      >
        {content.title}
      </h1>

      <p
        className="font-fraunces italic text-birch mt-6"
        style={{ fontSize: '1.25rem', lineHeight: 1.6, opacity: 0.6, maxWidth: '560px' }}
      >
        {content.standfirst}
      </p>

      <div style={{ height: '4rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Opening ───────────────────────────────────────────── */}
      <div className="space-y-7" style={{ maxWidth: '620px', paddingTop: '4rem' }}>
        {content.opening.map((p, i) => (
          <p
            key={i}
            className="font-fraunces font-normal text-birch"
            style={{ fontSize: '1.125rem', lineHeight: 1.85, opacity: 0.88 }}
          >
            {p}
          </p>
        ))}
      </div>

      {/* ── The promise ───────────────────────────────────────── */}
      {/* The heaviest part of the offer, so it sits high and is set
          apart from the body copy rather than buried in a list. */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-7"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.promiseLabel}
        </p>
        <div
          className="space-y-5"
          style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
        >
          {content.promise.map((p, i) => (
            <p
              key={i}
              className="font-fraunces font-normal text-birch"
              style={{
                fontSize: i === 0 ? '1.5rem' : '1.0625rem',
                lineHeight: i === 0 ? 1.45 : 1.75,
                opacity: i === 0 ? 1 : 0.8,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* ── Why I run this ────────────────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.storyLabel}
        </p>
        <div
          className="space-y-6"
          style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
        >
          {content.story.map((p, i) => (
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

      {/* ── The games I play ──────────────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.gamesLabel}
        </p>
        <ul className="list-none m-0 p-0" role="list">
          {content.games.map((g, i) => (
            <li
              key={g.title}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '1.75rem',
                paddingBottom: '1.75rem',
              }}
            >
              <p
                className="font-fraunces font-normal text-birch mb-3"
                style={{ fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', lineHeight: 1.3 }}
              >
                {g.title}
              </p>
              <p
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.75, opacity: 0.6 }}
              >
                {g.body}
              </p>
            </li>
          ))}
        </ul>
        <p
          className="font-fraunces font-normal text-birch mt-8"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.75 }}
        >
          {content.gamesNote}
        </p>
      </section>

      {/* ── What this is ──────────────────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.whatThisIsLabel}
        </p>
        <ul className="list-none m-0 p-0 space-y-4" role="list">
          {content.whatThisIs.map((item) => (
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

      <div style={{ height: '5rem' }} />
      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── This is for you if ────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.qualificationsLabel}
        </p>
        <div className="space-y-5">
          {content.qualifications.map((p, i) => (
            <p
              key={i}
              className="font-fraunces font-normal text-birch"
              style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.85 }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Not for you if ────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.notForLabel}
        </p>
        <ul className="list-none m-0 p-0 space-y-4" role="list">
          {content.notFor.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                className="font-inter shrink-0"
                style={{ opacity: 0.25, marginTop: '0.35rem' }}
                aria-hidden="true"
              >
                —
              </span>
              <span
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1rem', lineHeight: 1.75, opacity: 0.45 }}
              >
                {item}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Logistics + investment ────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-8"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.logisticsLabel}
        </p>

        <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '520px' }}>
          {content.logistics.map((item, i) => (
            <li
              key={item}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '0.9rem',
                paddingBottom: '0.9rem',
              }}
            >
              <span
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.6, opacity: 0.85 }}
              >
                {item}
              </span>
            </li>
          ))}
        </ul>

        {content.investment.length > 0 && (
          <div className="mt-10">
            <p
              className="font-inter font-medium uppercase tracking-label mb-5"
              style={{ fontSize: '10px', opacity: 0.55 }}
            >
              {content.investmentLabel}
            </p>
            <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '520px' }}>
              {content.investment.map((item, i) => (
                <li
                  key={item}
                  style={{
                    borderTop: i === 0 ? border : undefined,
                    borderBottom: border,
                    paddingTop: '0.9rem',
                    paddingBottom: '0.9rem',
                  }}
                >
                  <span
                    className="font-fraunces font-normal text-birch"
                    style={{ fontSize: '1.0625rem', lineHeight: 1.6, opacity: 0.85 }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Hidden until the list is filled in, the same way investment
            stayed hidden until the numbers were confirmed. */}
        {content.bonuses.length > 0 && (
          <div className="mt-10">
            <p
              className="font-inter font-medium uppercase tracking-label mb-5"
              style={{ fontSize: '10px', opacity: 0.55 }}
            >
              {content.bonusesLabel}
            </p>
            <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '520px' }}>
              {content.bonuses.map((item, i) => (
                <li
                  key={item}
                  style={{
                    borderTop: i === 0 ? border : undefined,
                    borderBottom: border,
                    paddingTop: '0.9rem',
                    paddingBottom: '0.9rem',
                  }}
                >
                  <span
                    className="font-fraunces font-normal text-birch"
                    style={{ fontSize: '1.0625rem', lineHeight: 1.6, opacity: 0.85 }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── The guarantee ─────────────────────────────────────── */}
      {/* Sits directly after the price: it answers the question the
          price has just raised. */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-7"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.guaranteeLabel}
        </p>
        <div
          className="space-y-5"
          style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
        >
          {content.guarantee.map((p, i) => (
            <p
              key={i}
              className="font-fraunces font-normal text-birch"
              style={{
                fontSize: i === 0 ? '1.3125rem' : '1.0625rem',
                lineHeight: i === 0 ? 1.5 : 1.75,
                opacity: i === 0 ? 1 : 0.8,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Voices ────────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-10"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.voicesLabel}
        </p>
        <div className="space-y-12">
          {content.voices.map((v) => (
            <figure key={v.name} className="m-0">
              <blockquote className="m-0 p-0">
                <p
                  className="font-fraunces font-normal text-birch"
                  style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.85 }}
                >
                  {v.quote}
                </p>
              </blockquote>
              <figcaption
                className="font-inter font-medium uppercase tracking-label mt-5"
                style={{ fontSize: '10px', opacity: 0.45 }}
              >
                {v.name}
                {v.title ? ` · ${v.title}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── The workbook ──────────────────────────────────────── */}
      {/* The low-commitment way in. It sits before the closing ask so a
          reader who is not ready to write to Moritz still has somewhere
          to go other than away. */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <p
          className="font-inter font-medium uppercase tracking-label mb-7"
          style={{ fontSize: '11px', opacity: 0.55 }}
        >
          {content.workbookLabel}
        </p>
        <h2
          className="font-fraunces font-normal text-birch mb-5"
          style={{ fontSize: 'clamp(1.375rem, 3vw, 1.75rem)', lineHeight: 1.3 }}
        >
          {content.workbookTitle}
        </h2>
        <p
          className="font-fraunces font-normal text-birch mb-8"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.8, maxWidth: '540px' }}
        >
          {content.workbookText}
        </p>
        <Link
          href={content.workbookHref}
          className="inline-block font-inter font-medium uppercase tracking-label transition-all duration-300 hover:-translate-y-px"
          style={{
            fontSize: '11px',
            color: 'var(--amber)',
            borderBottom: '1px solid var(--amber)',
            paddingBottom: '0.35rem',
          }}
        >
          {content.workbookCta}
        </Link>
      </section>

      <div style={{ borderTop: border, maxWidth: '720px' }} />

      {/* ── Closing + details + CTA ───────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', paddingBottom: '9rem' }}>
        <p
          className="font-fraunces font-normal text-birch mb-12"
          style={{ fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', lineHeight: 1.55, maxWidth: '560px' }}
        >
          {content.closing}
        </p>

        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 mb-12"
          style={{ maxWidth: '620px' }}
        >
          {content.details.map((d) => (
            <div key={d.label}>
              <p
                className="font-inter font-medium uppercase tracking-label mb-2"
                style={{ fontSize: '10px', opacity: 0.45 }}
              >
                {d.label}
              </p>
              <p
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.125rem', lineHeight: 1.4 }}
              >
                {d.value}
              </p>
            </div>
          ))}
        </div>

        <a
          href={CTA_HREF}
          className="inline-block font-inter font-medium uppercase no-underline"
          style={{
            backgroundColor: 'var(--amber)',
            color: 'var(--surface)',
            padding: '0.875rem 2.25rem',
            fontSize: '13px',
            letterSpacing: '0.08em',
          }}
        >
          {content.ctaButton}
        </a>

        <p className="font-inter text-birch mt-6" style={{ fontSize: '13px', opacity: 0.5 }}>
          {content.email}
        </p>
      </section>
    </div>
  )
}
