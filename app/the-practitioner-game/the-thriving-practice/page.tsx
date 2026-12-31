import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { pageAlternates } from '@/lib/seo'

interface Phase {
  when: string
  title: string
  body: string
}

interface Bonus {
  title: string
  body: string[]
}

interface PractitionerContent {
  label: string
  title: string
  standfirst: string
  tagline: string
  opening: string[]
  promiseLabel: string
  promise: string[]
  twoHatsLabel: string
  twoHats: string[]
  storyLabel: string
  story: string[]
  gameLabel: string
  game: string[]
  motto: string
  mottoNote: string
  phasesLabel: string
  phases: Phase[]
  phasesNote: string[]
  qualificationsLabel: string
  qualifications: string[]
  logisticsLabel: string
  logistics: string[]
  investmentLabel: string
  investment: { option: string; total: string }[]
  investmentNote: string
  bonusesLabel: string
  bonuses: Bonus[]
  guaranteeLabel: string
  guarantee: string[]
  voicesLabel: string
  voices: { quote: string; name: string; title: string }[]
  workbookLabel: string
  workbookTitle: string
  workbookText: string
  workbookCta: string
  workbookHref: string
  closingLabel: string
  closing: string
  details: { label: string; value: string }[]
  ctaButton: string
  email: string
  aboutLabel: string
  about: string[]
}

const content: PractitionerContent = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'thriving-practice.json'), 'utf-8')
)

export const metadata = {
  alternates: pageAlternates('/the-practitioner-game/the-thriving-practice'),
  title: 'The Thriving Practice',
  description:
    'Twelve weeks with up to twelve coaches and practitioners. Weekly working sessions on your offer, your conversations and your numbers. Starts end of February 2027.',
  openGraph: {
    title: 'The Thriving Practice',
    description: 'Do work you love. Build a business you can live well from.',
  },
}

const CTA_HREF =
  `mailto:${content.email}` +
  '?subject=' + encodeURIComponent('The Thriving Practice — let us talk') +
  '&body=' + encodeURIComponent(
    'Hi Moritz,\n\nI would like to talk about The Thriving Practice.\n\nMy name is: \nMy practice is: \nWhere I am now: \nWhat I want to create in the next twelve weeks: \n'
  )

const border = '1px solid rgba(227,217,189,0.12)'

/* ── Small shared pieces ────────────────────────────────────────────── */

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="font-inter font-medium uppercase tracking-label mb-7"
      style={{ fontSize: '11px', opacity: 0.55 }}
    >
      {children}
    </p>
  )
}

function Body({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="font-fraunces font-normal text-birch"
      style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
    >
      {children}
    </p>
  )
}

function Rule() {
  return <div style={{ borderTop: border, maxWidth: '720px' }} />
}

/** Set apart with an amber rule: used for the target and the guarantee. */
function Pulled({ lines, lead }: { lines: string[]; lead: string }) {
  return (
    <div
      className="space-y-5"
      style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
    >
      {lines.map((p, i) => (
        <p
          key={i}
          className="font-fraunces font-normal text-birch"
          style={{
            fontSize: i === 0 ? lead : '1.0625rem',
            lineHeight: i === 0 ? 1.5 : 1.8,
            opacity: i === 0 ? 1 : 0.8,
          }}
        >
          {p}
        </p>
      ))}
    </div>
  )
}

export default function PractitionerGame() {
  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      {/* No top spacer: SectionNav above supplies the room the fixed
          header needs on this route. */}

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

      <p
        className="font-inter text-birch mt-5"
        style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.45, maxWidth: '560px' }}
      >
        {content.tagline}
      </p>

      <div style={{ height: '4rem' }} />
      <Rule />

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

      {/* ── The target ────────────────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <Label>{content.promiseLabel}</Label>
        <Pulled lines={content.promise} lead="1.5rem" />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Two hats ──────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <h2
          className="font-fraunces font-normal text-birch mb-8"
          style={{ fontSize: 'clamp(1.375rem, 3vw, 1.875rem)', lineHeight: 1.3 }}
        >
          {content.twoHatsLabel}
        </h2>
        <div className="space-y-6">
          {content.twoHats.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>
      </section>

      {/* ── Why I run this ────────────────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <Label>{content.storyLabel}</Label>
        <div className="space-y-6">
          {content.story.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The game we will play ─────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.gameLabel}</Label>
        <div className="space-y-6">
          {content.game.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>

        <p
          className="font-fraunces font-normal text-birch"
          style={{
            fontSize: 'clamp(1.5rem, 3.5vw, 2rem)',
            lineHeight: 1.25,
            marginTop: '3rem',
            color: 'var(--amber)',
          }}
        >
          {content.motto}
        </p>
        <p
          className="font-fraunces font-normal text-birch mt-4"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.8 }}
        >
          {content.mottoNote}
        </p>
      </section>

      {/* ── How we will build it ──────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <Label>{content.phasesLabel}</Label>
        <ol className="list-none m-0 p-0" style={{ maxWidth: '560px' }}>
          {content.phases.map((ph, i) => (
            <li
              key={ph.when}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '1.4rem',
                paddingBottom: '1.4rem',
              }}
            >
              <p
                className="font-inter font-medium uppercase tracking-label mb-3"
                style={{ fontSize: '10px', color: 'var(--amber)' }}
              >
                {ph.when}
              </p>
              <p
                className="font-fraunces font-normal text-birch mb-2"
                style={{ fontSize: '1.1875rem', lineHeight: 1.4 }}
              >
                {ph.title}
              </p>
              <p
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1rem', lineHeight: 1.75, opacity: 0.72 }}
              >
                {ph.body}
              </p>
            </li>
          ))}
        </ol>
        <div className="space-y-5 mt-9">
          {content.phasesNote.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Who is in the room ────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.qualificationsLabel}</Label>
        <div className="space-y-6">
          {content.qualifications.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Arrangement, investment, bonuses ──────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.logisticsLabel}</Label>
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

        {/* Payment options. Two columns so the totals line up and can be
            compared at a glance, which is the whole point of showing three. */}
        <div className="mt-11">
          <p
            className="font-inter font-medium uppercase tracking-label mb-5"
            style={{ fontSize: '10px', opacity: 0.55 }}
          >
            {content.investmentLabel}
          </p>
          <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '520px' }}>
            {content.investment.map((row, i) => (
              <li
                key={row.option}
                className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5"
                style={{
                  borderTop: i === 0 ? border : undefined,
                  borderBottom: border,
                  paddingTop: '0.95rem',
                  paddingBottom: '0.95rem',
                }}
              >
                <span
                  className="font-fraunces font-normal text-birch"
                  style={{ fontSize: '1.0625rem', lineHeight: 1.5, opacity: 0.8 }}
                >
                  {row.option}
                </span>
                <span
                  className="font-fraunces font-normal text-birch whitespace-nowrap"
                  style={{ fontSize: '1.0625rem', lineHeight: 1.5 }}
                >
                  {row.total}
                </span>
              </li>
            ))}
          </ul>
          <p
            className="font-fraunces font-normal text-birch mt-5"
            style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.6 }}
          >
            {content.investmentNote}
          </p>
        </div>

        {/* Bonuses sit with the price, where they do their work. */}
        <div className="mt-12">
          <p
            className="font-inter font-medium uppercase tracking-label mb-6"
            style={{ fontSize: '10px', opacity: 0.55 }}
          >
            {content.bonusesLabel}
          </p>
          <div className="space-y-9">
            {content.bonuses.map((b) => (
              <div
                key={b.title}
                style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}
              >
                <p
                  className="font-fraunces font-normal text-birch mb-4"
                  style={{ fontSize: '1.25rem', lineHeight: 1.4 }}
                >
                  {b.title}
                </p>
                <div className="space-y-4">
                  {b.body.map((p, i) => (
                    <p
                      key={i}
                      className="font-fraunces font-normal text-birch"
                      style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.8 }}
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The guarantee ─────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.guaranteeLabel}</Label>
        <Pulled lines={content.guarantee} lead="1.3125rem" />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Voices ────────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <Label>{content.voicesLabel}</Label>
        <div className="space-y-11">
          {content.voices.map((v) => (
            <figure key={v.name} className="m-0">
              <blockquote
                className="font-fraunces font-normal text-birch m-0"
                style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.85 }}
              >
                {v.quote}
              </blockquote>
              <figcaption
                className="font-inter font-medium uppercase tracking-label mt-4"
                style={{ fontSize: '10px', opacity: 0.45 }}
              >
                {v.name}
                {v.title ? ` · ${v.title}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Rule />

      {/* ── The workbook ──────────────────────────────────────── */}
      {/* The low-commitment way in, for a reader not ready to write. */}
      <section style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '620px' }}>
        <Label>{content.workbookLabel}</Label>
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

      <Rule />

      {/* ── Closing + details + CTA ───────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', paddingBottom: '4rem' }}>
        <Label>{content.closingLabel}</Label>
        <p
          className="font-fraunces font-normal text-birch mb-12"
          style={{
            fontSize: 'clamp(1.25rem, 3vw, 1.5rem)',
            lineHeight: 1.55,
            maxWidth: '560px',
          }}
        >
          {content.closing}
        </p>

        <dl className="grid gap-y-7 gap-x-10 sm:grid-cols-3 m-0" style={{ maxWidth: '620px' }}>
          {content.details.map((d) => (
            <div key={d.label}>
              <dt
                className="font-inter font-medium uppercase tracking-label mb-2"
                style={{ fontSize: '10px', opacity: 0.45 }}
              >
                {d.label}
              </dt>
              <dd
                className="font-fraunces font-normal text-birch m-0"
                style={{ fontSize: '1.0625rem', lineHeight: 1.5 }}
              >
                {d.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href={CTA_HREF}
            className="inline-block font-inter font-medium uppercase tracking-label transition-all duration-300 hover:-translate-y-px"
            style={{
              fontSize: '11px',
              color: 'var(--amber)',
              borderBottom: '1px solid var(--amber)',
              paddingBottom: '0.35rem',
            }}
          >
            {content.ctaButton}
          </a>
          <a
            href={`mailto:${content.email}`}
            className="font-inter transition-opacity duration-300 hover:opacity-80"
            style={{ fontSize: '13px', opacity: 0.45 }}
          >
            {content.email}
          </a>
        </div>
      </section>

      <Rule />

      {/* ── About ─────────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '9rem', maxWidth: '620px' }}>
        <Label>{content.aboutLabel}</Label>
        <div className="space-y-5">
          {content.about.map((p, i) => (
            <p
              key={i}
              className="font-fraunces font-normal text-birch"
              style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.75 }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>
    </div>
  )
}
