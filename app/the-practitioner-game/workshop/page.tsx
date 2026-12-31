import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import Image from 'next/image'
import { pageAlternates } from '@/lib/seo'
import { ArtistAndNinja, ThreeThatHold } from '@/components/InkMotifs'
import WorkshopCta from './WorkshopCta'

interface Detail {
  label: string
  value: string
}

interface WorkshopContent {
  label: string
  title: string
  subtitle: string
  standfirst: string
  standfirstSecond: string
  intro: string
  host: string
  details: Detail[]
  cta: string
  ctaNote: string
  videoLabel: string
  videoCaption: string
  exploreLabel: string
  explore: string[]
  exploreNote: string
  forLabel: string
  forIntro: string
  for: string[]
  notForNote: string
  aboutLabel: string
  aboutName: string
  about: string[]
  programLabel: string
  programTitle: string
  programText: string
  programCta: string
  programHref: string
  privacyNote: string
  privacyHref: string
  privacyCta: string
  registrationUrl: string
  videoSrc: string
  videoPoster: string
  voices: Voice[]
  voicesCta: string
  voicesHref: string
}

interface Voice {
  quote: string
  name: string
  title?: string
  /** Deep link to this person's full testimonial on /voices. */
  href?: string
}

const content: WorkshopContent = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'content', 'workshop.json'), 'utf-8')
)

export const metadata = {
  alternates: pageAlternates('/the-practitioner-game/workshop'),
  title: 'Build a Thriving Practice in 2027 — Free Live Workshop',
  description:
    'A free live workshop for experienced coaches and practitioners. Create clients consistently, deepen your craft and build a practice that sustains you. 20 January 2027, 18:30 CET, on Zoom.',
  openGraph: {
    title: 'Build a Thriving Practice in 2027 — Free Live Workshop',
    description:
      'The Artist and the Business Ninja. A free live workshop with Moritz Lembert, PCC. 20 January 2027, 18:30 CET.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Build a Thriving Practice in 2027',
    description: 'A free live workshop for experienced coaches and practitioners. 20 January 2027.',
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

function Rule() {
  return <div style={{ borderTop: border, maxWidth: '720px' }} />
}

/**
 * One client's words, closing a section rather than standing as a section of
 * its own: a testimonial wall is the thing this page is trying not to be.
 *
 * The body copy here is Fraunces too, so the quote needs a second signal to
 * read as someone else's voice: the hairline above it and the italic do that
 * without a decorative mark or a larger size.
 *
 * The name links to the full testimonial. Nobody has to take a trimmed quote
 * on trust when the whole thing is two clicks away on the same site.
 */
function PullQuote({ voice, last = false }: { voice: Voice; last?: boolean }) {
  return (
    <figure
      className="m-0"
      style={{
        borderTop: border,
        marginTop: '3rem',
        paddingTop: '2rem',
        marginBottom: last ? 0 : undefined,
        // No measure of its own: a hairline a few pixels short of the lists
        // and paragraphs beside it reads as a misalignment, not as emphasis.
        // The italic carries the distinction instead.
      }}
    >
      <blockquote
        className="font-fraunces font-normal italic text-birch m-0"
        style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.78 }}
      >
        {voice.quote}
      </blockquote>
      <figcaption
        className="font-inter font-medium uppercase tracking-label mt-5"
        style={{ fontSize: '10px', opacity: 0.45, lineHeight: 1.6 }}
      >
        {/* Only the name is the link. With the title inside it too the line
            wraps on a phone, and a bottom border on a wrapped inline element
            draws under each fragment: two underlines, the second stopping in
            mid-air. A name on its own never wraps. */}
        {voice.href ? (
          <Link
            href={voice.href}
            className="transition-opacity duration-300 hover:opacity-100"
            style={{
              borderBottom: '1px solid rgba(227,217,189,0.25)',
              paddingBottom: '1px',
            }}
          >
            {voice.name}
          </Link>
        ) : (
          voice.name
        )}
        {voice.title ? ` · ${voice.title}` : ''}
      </figcaption>
    </figure>
  )
}

/**
 * Event markup, so the date and time can show in search results. Only the
 * facts already on the page, and no offers block: the workshop is free and
 * invented price data would be a lie to a parser.
 */
function EventSchema() {
  const event = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `${content.title} — ${content.subtitle}`,
    description: content.intro,
    startDate: '2027-01-20T18:30:00+01:00',
    endDate: '2027-01-20T20:00:00+01:00',
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'VirtualLocation',
      url: content.registrationUrl || 'https://www.lembertstudio.com/the-practitioner-game/workshop',
    },
    organizer: { '@type': 'Organization', name: 'Lembert Studio GmbH' },
    performer: { '@type': 'Person', name: 'Moritz Lembert' },
    inLanguage: 'en',
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(event) }}
    />
  )
}

export default function Workshop() {
  return (
    <div className="page-enter relative mx-auto max-w-page px-6 md:px-10">
      <EventSchema />
      <div style={{ height: '7rem' }} />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <p
        className="font-inter font-medium uppercase tracking-label mb-8"
        style={{ fontSize: '11px', color: 'var(--amber)' }}
      >
        {content.label}
      </p>

      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(2rem, 5.5vw, 3.5rem)',
          lineHeight: 1.08,
          letterSpacing: '-0.025em',
          maxWidth: '760px',
        }}
      >
        {content.title}
      </h1>

      <p
        className="font-fraunces italic text-birch mt-5"
        style={{ fontSize: 'clamp(1.125rem, 3vw, 1.375rem)', lineHeight: 1.5, opacity: 0.6 }}
      >
        {content.subtitle}
      </p>

      <div className="relative mt-10 space-y-2" style={{ maxWidth: '620px', zIndex: 1 }}>
        <p
          className="font-fraunces font-normal text-birch m-0"
          style={{ fontSize: 'clamp(1.125rem, 3vw, 1.375rem)', lineHeight: 1.5 }}
        >
          {content.standfirst}
        </p>
        <p
          className="font-fraunces font-normal text-birch m-0"
          style={{ fontSize: 'clamp(1.125rem, 3vw, 1.375rem)', lineHeight: 1.5, opacity: 0.7 }}
        >
          {content.standfirstSecond}
        </p>
      </div>

      <p
        className="font-fraunces font-normal text-birch mt-8"
        style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.8, maxWidth: '600px' }}
      >
        {content.intro}
      </p>

      {/* Facts first: a visitor from an ad decides on date, time and price. */}
      {/* Wider than the reading column: at 620px "Wednesday 20 January 2027"
          breaks after the weekday, which reads as two separate facts. */}
      <dl
        className="grid gap-y-6 gap-x-8 m-0 mt-11 sm:[grid-template-columns:1.35fr_1fr_1fr]"
        style={{ maxWidth: '800px' }}
      >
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

      <p
        className="font-fraunces font-normal text-birch mt-7"
        style={{ fontSize: '1rem', lineHeight: 1.6, opacity: 0.6 }}
      >
        {content.host}
      </p>

      <div className="mt-10">
        <WorkshopCta
          href={content.registrationUrl}
          label={content.cta}
          note={content.ctaNote}
        />
      </div>

      {/* ── Video ─────────────────────────────────────────────── */}
      {/* Hidden until a source exists, so the page never shows an empty well. */}
      {content.videoSrc && (
        <section style={{ paddingTop: '5rem', maxWidth: '720px' }}>
          <Label>{content.videoLabel}</Label>
          <div style={{ border, lineHeight: 0 }}>
            <video
              controls
              preload="none"
              playsInline
              poster={content.videoPoster || undefined}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            >
              <source src={content.videoSrc} type="video/mp4" />
            </video>
          </div>
          <p
            className="font-fraunces font-normal text-birch mt-4"
            style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.55 }}
          >
            {content.videoCaption}
          </p>
        </section>
      )}

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The three that have to hold ───────────────────────── */}
      {/* The hero states the three in words. Here they are as a shape, so the
          claim lands before the list of what we will do about it. */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>Why this is hard</Label>
        <p
          className="font-fraunces font-normal text-birch mb-10"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
        >
          Most practitioners can hold two of these at a time. The craft and the
          service, and no money. The money and the craft, and no life. Holding all
          three at once is the actual problem, and it is a question of structure,
          not of effort.
        </p>
        <ThreeThatHold className="w-full" />
        {/* Someone who found the cost of holding only two of them. */}
        <PullQuote voice={content.voices[0]} />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── What we will explore ──────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.exploreLabel}</Label>
        <ul className="list-none m-0 p-0" role="list" style={{ maxWidth: '580px' }}>
          {content.explore.map((item, i) => (
            <li
              key={item}
              style={{
                borderTop: i === 0 ? border : undefined,
                borderBottom: border,
                paddingTop: '1.25rem',
                paddingBottom: '1.25rem',
              }}
            >
              <span
                className="font-fraunces font-normal text-birch"
                style={{ fontSize: '1.0625rem', lineHeight: 1.7, opacity: 0.85 }}
              >
                {item}
              </span>
            </li>
          ))}
        </ul>
        <p
          className="font-fraunces font-normal text-birch mt-8"
          style={{ fontSize: '1.0625rem', lineHeight: 1.8, opacity: 0.8 }}
        >
          {content.exploreNote}
        </p>
        {/* What the list above looks like once it has actually happened. */}
        <PullQuote voice={content.voices[1]} />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The two halves ────────────────────────────────────── */}
      {/* The workshop's subtitle, made visible. The brand already carries both
          halves: the loaded brushstroke and the ruled lines beside it. */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.subtitle}</Label>
        <p
          className="font-fraunces font-normal text-birch mb-10"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
        >
          You have spent years on the craft. Almost nobody spends those years on
          the part that lets the craft reach anyone. The Artist makes the work
          worth having. The Business Ninja makes sure it is found, priced and
          paid for. A practice needs both, and the second one is learnable.
        </p>
        <ArtistAndNinja className="w-full" />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Who this is for ───────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.forLabel}</Label>
        <p
          className="font-fraunces font-normal text-birch mb-8"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
        >
          {content.forIntro}
        </p>
        <div className="space-y-5" style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.75rem' }}>
          {content.for.map((item) => (
            <p
              key={item}
              className="font-fraunces font-normal text-birch m-0"
              style={{ fontSize: '1.0625rem', lineHeight: 1.75, opacity: 0.85 }}
            >
              {item}
            </p>
          ))}
        </div>
        <p
          className="font-fraunces font-normal text-birch mt-9"
          style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.65 }}
        >
          {content.notForNote}
        </p>
        {/* Someone who recognised himself in the criteria above. */}
        <PullQuote voice={content.voices[2]} last />
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Who is running it ─────────────────────────────────── */}
      <section style={{ paddingTop: '4rem', maxWidth: '620px' }}>
        <Label>{content.aboutLabel}</Label>
        <div className="flex flex-col sm:flex-row sm:items-start gap-8">
          {/* The photo has Moritz reflected in a window beside him. Its aspect
              leaves no room to crop that out, so this matches the homepage's
              treatment at a size where the reflection reads as part of the
              picture rather than as a duplicated face. */}
          <span
            className="block relative shrink-0"
            style={{ width: '176px', height: '229px' }}
          >
            <Image
              src="/images/portrait.jpeg"
              alt="Moritz Lembert"
              fill
              sizes="176px"
              className="object-cover object-top"
              style={{
                maskImage: 'radial-gradient(ellipse 85% 85% at 50% 45%, black 35%, transparent 78%)',
                WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at 50% 45%, black 35%, transparent 78%)',
              }}
            />
          </span>
          <div className="space-y-5">
            {content.about.map((p, i) => (
              <p
                key={i}
                className="font-fraunces font-normal text-birch m-0"
                style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.8 }}
              >
                {p}
              </p>
            ))}
          </div>
        </div>
        {/* The way to the rest of the quotes, parked after the bio rather than
            under the last one: stacked beneath a linked name it read as a
            second, competing call to action. */}
        <Link
          href={content.voicesHref}
          className="inline-block font-inter font-medium uppercase tracking-label transition-opacity duration-300 hover:opacity-100 mt-10"
          style={{
            fontSize: '11px',
            opacity: 0.55,
            borderBottom: '1px solid rgba(227,217,189,0.25)',
            paddingBottom: '3px',
          }}
        >
          {content.voicesCta}
        </Link>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── Register ──────────────────────────────────────────── */}
      {/* The page's one job. Repeated here because a phone reader has scrolled
          a long way from the first button by now. Same destination, same
          wording: a second, different CTA would split the decision. */}
      <section style={{ paddingTop: '4.5rem', maxWidth: '620px' }}>
        <h2
          className="font-fraunces font-normal text-birch mb-8"
          style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', lineHeight: 1.25, maxWidth: '520px' }}
        >
          {content.standfirstSecond}
        </h2>
        <div className="sm:max-w-xs">
          <WorkshopCta href={content.registrationUrl} label={content.cta} block />
        </div>
        <p
          className="font-fraunces font-normal text-birch mt-6"
          style={{ fontSize: '0.9375rem', lineHeight: 1.75, opacity: 0.5, maxWidth: '520px' }}
        >
          {content.privacyNote}{' '}
          <Link
            href={content.privacyHref}
            className="underline"
            style={{ textUnderlineOffset: '3px' }}
          >
            {content.privacyCta}
          </Link>
        </p>
      </section>

      <div style={{ height: '5rem' }} />
      <Rule />

      {/* ── The program, kept quiet ───────────────────────────── */}
      <section style={{ paddingTop: '4rem', paddingBottom: '9rem', maxWidth: '620px' }}>
        <Label>{content.programLabel}</Label>
        <h2
          className="font-fraunces font-normal text-birch mb-4"
          style={{ fontSize: '1.375rem', lineHeight: 1.3 }}
        >
          {content.programTitle}
        </h2>
        <p
          className="font-fraunces font-normal text-birch mb-7"
          style={{ fontSize: '1rem', lineHeight: 1.8, opacity: 0.7, maxWidth: '540px' }}
        >
          {content.programText}
        </p>
        <Link
          href={content.programHref}
          className="inline-block font-inter font-medium uppercase tracking-label transition-opacity duration-300 hover:opacity-100"
          style={{
            fontSize: '11px',
            opacity: 0.5,
            borderBottom: '1px solid rgba(227,217,189,0.3)',
            paddingBottom: '0.35rem',
          }}
        >
          {content.programCta}
        </Link>
      </section>
    </div>
  )
}
