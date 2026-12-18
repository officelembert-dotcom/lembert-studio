'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { dict, type Locale } from '@/lib/i18n'

const baseLinks = [
  { href: '/work',     key: 'work'     as const },
  { href: '/writings', key: 'writings' as const },
  { href: '/about',    key: 'about'    as const },
  { href: '/voices',   key: 'voices'   as const },
  { href: '/contact',  key: 'contact'  as const },
]

// The two games sit side by side. The practitioner work is English only, so
// the link is left out of the German nav rather than pointing at a page in
// the wrong language. Add it to baseLinks once /de/the-practitioner-game
// exists.
const PRACTITIONER_LINK = {
  href: '/the-practitioner-game',
  key: 'practitioners' as const,
}

function withLocale(href: string, locale: Locale) {
  if (locale === 'en') return href
  return href === '/' ? '/de' : `/de${href}`
}

const EN_ONLY_PREFIXES = [
  '/ape',
  '/impressum',
  '/practitioner-growth-playbook',
  '/program',
  '/the-practitioner-game',
]

export default function Nav() {
  const pathname = usePathname()
  const locale: Locale = pathname.startsWith('/de') ? 'de' : 'en'
  const labels = dict[locale].nav
  const isHome = pathname === '/' || pathname === '/de'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const showBackground = !isHome || scrolled

  // Compute the equivalent path in the other language for the toggle
  const otherLocale: Locale = locale === 'en' ? 'de' : 'en'
  const otherPath =
    locale === 'en'
      ? `/de${pathname === '/' ? '' : pathname}`
      : pathname.replace(/^\/de/, '') || '/'

  // Pages that exist in English only. Prefixing /de would 404, so the switch
  // is hidden rather than pointed somewhere the reader did not ask for. Add a
  // route here when it goes live without a German twin, and remove it once
  // app/de/<route> exists.
  const showLanguageSwitch =
    locale === 'de' ||
    !EN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))

  const navLinks =
    locale === 'en'
      ? [baseLinks[0], PRACTITIONER_LINK, ...baseLinks.slice(1)]
      : baseLinks

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: showBackground ? 'rgba(15,15,17,0.92)' : 'transparent',
        backdropFilter: showBackground ? 'blur(8px)' : 'none',
        WebkitBackdropFilter: showBackground ? 'blur(8px)' : 'none',
      }}
    >
      <div className="mx-auto max-w-page px-6 md:px-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6 justify-between py-5 sm:py-7">
        <Link
          href={withLocale('/', locale)}
          className="font-inter font-medium tracking-label uppercase text-birch transition-all duration-300 hover:opacity-80 hover:-translate-y-px"
          style={{ fontSize: '13px' }}
        >
          Lembert Studio
        </Link>

        <div className="flex items-center gap-4 md:gap-9 ml-0">
          <nav aria-label="Main navigation">
            {/* Six items, two of them long, do not fit one line on a phone.
                Wrapping made the header taller than the 7rem every page
                reserves for it, so the nav sat on top of the hero. It stays
                one line and scrolls instead: the header keeps its height and
                the two games, first in the order, are the part always in
                view. */}
            <ul
              className="flex flex-nowrap items-center gap-x-4 md:gap-x-7 list-none m-0 p-0 overflow-x-auto"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {navLinks.map(({ href, key }) => {
                const localizedHref = withLocale(href, locale)
                const isActive =
                  pathname === localizedHref || pathname.startsWith(localizedHref + '/')
                return (
                  <li key={href} className="shrink-0">
                    <Link
                      href={localizedHref}
                      className={`font-inter font-medium text-[11px] tracking-nav uppercase whitespace-nowrap transition-all duration-300 hover:-translate-y-px ${
                        isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {labels[key]}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Language switcher */}
          {showLanguageSwitch && (
            <Link
              href={otherPath}
              className="font-inter font-medium text-[11px] tracking-nav uppercase text-birch transition-all duration-300 hover:-translate-y-px"
              style={{ opacity: 0.4 }}
              aria-label={`Switch to ${otherLocale === 'de' ? 'German' : 'English'}`}
            >
              {otherLocale.toUpperCase()}
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
