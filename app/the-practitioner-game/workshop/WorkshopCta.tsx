'use client'

import { withAttribution } from '@/lib/tracking'

/**
 * The registration button.
 *
 * Registration happens on Zoom, so this only carries the campaign across and
 * sends no conversion event. A click is not a registration: counting it as one
 * would train the ad account on people who never signed up. The conversion is
 * fired on /registered, which Zoom redirects to once someone actually has.
 */
export default function WorkshopCta({
  href,
  label,
  note,
  block = false,
}: {
  href: string
  label: string
  note?: string
  block?: boolean
}) {
  if (!href) return null

  return (
    <div className={block ? 'w-full' : ''}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          // Rewritten at click time so the campaign is attached even if the
          // visitor landed before the attribution was stored.
          e.currentTarget.href = withAttribution(href)
        }}
        className="inline-block font-inter font-medium uppercase no-underline transition-all duration-300 hover:-translate-y-px text-center"
        style={{
          backgroundColor: 'var(--amber)',
          color: 'var(--surface)',
          padding: '1rem 2.25rem',
          fontSize: '13px',
          letterSpacing: '0.08em',
          width: block ? '100%' : undefined,
        }}
      >
        {label}
      </a>
      {note && (
        <p
          className="font-fraunces font-normal text-birch mt-4 m-0"
          style={{ fontSize: '0.875rem', lineHeight: 1.7, opacity: 0.5 }}
        >
          {note}
        </p>
      )}
    </div>
  )
}
