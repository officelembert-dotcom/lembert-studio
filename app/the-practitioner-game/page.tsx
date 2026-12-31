import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { pageAlternates } from '@/lib/seo'

/**
 * Hub for Game One. The offers and resources live on their own pages and
 * are listed here, so more can be added without reshaping the page.
 */
interface Offer {
  eyebrow: string
  title: string
  body: string
  meta: string[]
  cta: string
  href: string
}

interface Resource {
  title: string
  body: string
  cta: string
  href: string
}

interface HubContent {
  label: string
  title: string
  standfirst: string
  opening: string[]
  distinctionLabel: string
  distinctionIntro: string
  roles: { title: string; body: string }[]
  areasLabel: string
  areas: string[]
  offersLabel: string
  offers: Offer[]
  resourcesLabel: string
  resources: Resource[]
  credibilityLabel: string
  credibility: string[]
  otherGameLabel: string
  otherGameTitle: string
  otherGameBody: string
  otherGameCta: string
  otherGameHref: string
  closing: string
  ctaButton: string
  email: string
}

const content: HubContent = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'practitioner-game.json'), 'utf-8')
)

export const metadata = {
  alternates: pageAlternates('/the-practitioner-game'),
  title: "The Practitioner's Game",
  description:
    'Master your craft. Serve people. Live well. Business development for coaches, consultants, therapists and other practitioners.',
  openGraph: {
    title: "The Practitioner's Game",
    description: 'Master your craft. Serve people. Live well.',
  },
}

const border = '1px solid rgba(227,217,189,0.12)'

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

function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-block font-inter font-medium uppercase tracking-label transition-all duration-300 hover:-translate-y-px"
      style={{
        fontSize: '11px',
        color: 'var(--amber)',
        borderBottom: '1px solid var(--amber)',
        paddingBottom: '0.35rem',
      }}
    >
      {children}
    </Link>
  )
}

export default function PractitionerGameHub() {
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

      {/* ── Offers ────────────────────────────────────────────── */}
      {/* Directly after the opening, not below the thinking. Someone arriving
          from an ad or the homepage band is here for the workshop, and should
          not have to scroll past the whole argument to find it. The free
          workshop leads; the program sits under it. */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.offersLabel}</Label>
        <div className="space-y-12">
          {content.offers.map((o) => (
            <article key={o.href} style={{ border, padding: '2rem 1.75rem' }}>
              <p
                className="font-inter font-medium uppercase tracking-label mb-5"
                style={{ fontSize: '10px', color: 'var(--amber)' }}
              >
                {o.eyebrow}
              </p>
              <h2
                className="font-fraunces font-normal text-birch mb-5"
                style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', lineHeight: 1.25 }}
              >
                {o.title}
              </h2>
              <p
                className="font-fraunces font-normal text-birch mb-7"
                style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.82 }}
              >
                {o.body}
              </p>
              <ul className="list-none m-0 p-0 mb-8" role="list">
                {o.meta.map((m) => (
                  <li
                    key={m}
                    className="font-fraunces font-normal text-birch"
                    style={{ fontSize: '0.9375rem', lineHeight: 2, opacity: 0.6 }}
                  >
                    {m}
                  </li>
                ))}
              </ul>
              <ArrowLink href={o.href}>{o.cta}</ArrowLink>
            </article>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Artist and Business Ninja ─────────────────────────── */}
      <section style={{ paddingTop: '5rem', maxWidth: '620px' }}>
        <Label>{content.distinctionLabel}</Label>
        <Body>{content.distinctionIntro}</Body>
        <div className="grid gap-8 sm:grid-cols-2 mt-9">
          {content.roles.map((r) => (
            <div
              key={r.title}
              style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.5rem' }}
            >
              <p
                className="font-fraunces font-normal text-birch mb-3"
                style={{ fontSize: '1.1875rem', lineHeight: 1.4 }}
              >
                {r.title}
              </p>
              <p
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.75 }}
              >
                {r.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Areas of development ──────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <Label>{content.areasLabel}</Label>
        <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '540px' }}>
          {content.areas.map((a, i) => (
            <li
              key={a}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '0.85rem',
                paddingBottom: '0.85rem',
              }}
            >
              <span
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.6, opacity: 0.82 }}
              >
                {a}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Resources ─────────────────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <Label>{content.resourcesLabel}</Label>
        <div className="space-y-10">
          {content.resources.map((r) => (
            <div key={r.href}>
              <h2
                className="font-fraunces font-normal text-birch mb-4"
                style={{ fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', lineHeight: 1.3 }}
              >
                {r.title}
              </h2>
              <p
                className="font-fraunces font-normal text-birch mb-7"
                style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.8, maxWidth: '540px' }}
              >
                {r.body}
              </p>
              <ArrowLink href={r.href}>{r.cta}</ArrowLink>
            </div>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Why me ────────────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.credibilityLabel}</Label>
        <div className="space-y-6">
          {content.credibility.map((p, i) => (
            <Body key={i}>{p}</Body>
          ))}
        </div>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The other game ────────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.otherGameLabel}</Label>
        <h2
          className="font-fraunces font-normal text-birch mb-5"
          style={{ fontSize: 'clamp(1.375rem, 3vw, 1.75rem)', lineHeight: 1.3 }}
        >
          {content.otherGameTitle}
        </h2>
        <p
          className="font-fraunces font-normal text-birch mb-7"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.8, maxWidth: '540px' }}
        >
          {content.otherGameBody}
        </p>
        <ArrowLink href={content.otherGameHref}>{content.otherGameCta}</ArrowLink>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Closing ───────────────────────────────────────────── */}
      <section style={{ paddingTop: '4.5rem', paddingBottom: '9rem' }}>
        <p
          className="font-fraunces font-normal text-birch mb-10"
          style={{
            fontSize: 'clamp(1.25rem, 3vw, 1.5rem)',
            lineHeight: 1.55,
            maxWidth: '560px',
          }}
        >
          {content.closing}
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href={`mailto:${content.email}`}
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
    </div>
  )
}
