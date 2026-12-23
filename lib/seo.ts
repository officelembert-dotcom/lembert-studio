export const BASE_URL = 'https://www.lembertstudio.com'

export function absoluteUrl(path: string) {
  return path === '/' ? BASE_URL : `${BASE_URL}${path}`
}

/**
 * Canonical and hreflang for a single page.
 *
 * A page that sets no `alternates` of its own inherits the root layout's,
 * whose canonical is the home page. Every English page was therefore telling
 * Google it was a duplicate of the home page, which is an instruction not to
 * index it. Give every page its own path here.
 *
 * `twin` is the same page in the other language. Leave it out where the page
 * exists in one language only: hreflang needs a real page at both ends, and
 * Google ignores an annotation the other side does not return. That is why
 * the German pages' existing hreflang was doing nothing, the English side
 * never pointed back.
 *
 * x-default goes to the English page. It is the version for a reader whose
 * language we have no better guess for.
 */
export function pageAlternates(path: string, twin?: string) {
  if (!twin) return { canonical: absoluteUrl(path) }

  const isGerman = path.startsWith('/de')
  const en = isGerman ? twin : path
  const de = isGerman ? path : twin

  return {
    canonical: absoluteUrl(path),
    languages: {
      'en-GB': absoluteUrl(en),
      'de-CH': absoluteUrl(de),
      'x-default': absoluteUrl(en),
    },
  }
}
