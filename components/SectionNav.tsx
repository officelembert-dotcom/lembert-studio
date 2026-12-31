'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/**
 * Navigation within the Practitioner's Game: the hub, the free workshop, the
 * paid program, and the workbook.
 *
 * It is a strip in the page rather than a second row in the header. The header
 * is fixed and every page reserves exactly 7rem for it, so making it taller
 * puts it on top of the hero. This supplies that 7rem itself, which is why the
 * pages it appears on drop their own top spacer.
 *
 * The playbook lives outside /the-practitioner-game, so it is linked from here
 * but does not show the strip itself.
 */

const links = [
  { href: '/the-practitioner-game', label: 'Overview' },
  { href: '/the-practitioner-game/workshop', label: 'Workshop' },
  { href: '/the-practitioner-game/the-thriving-practice', label: 'The Thriving Practice' },
  { href: '/practitioner-growth-playbook', label: 'Playbook' },
]

/**
 * The workshop landing page is where the ads point, and its one job is a
 * registration. A row of links to the program at the top of it would be the
 * competing call to action the page was built to avoid, so the strip is left
 * off there and off the page someone lands on after registering.
 */
const HIDDEN_ON = [
  '/the-practitioner-game/workshop',
  '/the-practitioner-game/workshop/registered',
]

export default function SectionNav() {
  const pathname = usePathname()
  if (HIDDEN_ON.includes(pathname)) return null

  return (
    <div className="mx-auto max-w-page px-6 md:px-10">
      <div style={{ height: '7rem' }} />
      <nav aria-label="The Practitioner's Game" style={{ marginBottom: '3.25rem' }}>
        {/* Four items, one of them long, do not fit a phone's width. Same
            answer as the main nav: one line that scrolls, so the strip keeps
            its height and Overview and Workshop stay in view. */}
        <ul
          className="flex flex-nowrap items-center gap-x-5 md:gap-x-8 list-none m-0 p-0 overflow-x-auto"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            borderBottom: '1px solid rgba(227,217,189,0.12)',
            paddingBottom: '1.1rem',
          }}
        >
          {links.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  className={`font-inter font-medium text-[11px] tracking-nav uppercase whitespace-nowrap transition-all duration-300 hover:-translate-y-px ${
                    isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                  }`}
                  style={isActive ? { color: 'var(--amber)' } : undefined}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
