/**
 * Consent, attribution and Meta Pixel helpers.
 *
 * The site had no tracking and no consent banner before this. Switzerland's
 * FADP and the GDPR both treat a Meta Pixel as something a visitor has to
 * agree to first, so nothing here loads until they do.
 */

export const CONSENT_KEY = 'lembert_consent_v1'
export const UTM_KEY = 'lembert_attribution_v1'

export type ConsentState = 'granted' | 'denied' | 'unset'

export function readConsent(): ConsentState {
  if (typeof window === 'undefined') return 'unset'
  try {
    const v = window.localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : 'unset'
  } catch {
    return 'unset'
  }
}

export function writeConsent(value: Exclude<ConsentState, 'unset'>) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value)
    window.dispatchEvent(new CustomEvent('lembert:consent', { detail: value }))
  } catch {
    /* a blocked localStorage must not break the page */
  }
}

const UTM_FIELDS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const

export type Attribution = Partial<Record<(typeof UTM_FIELDS)[number], string>> & {
  landing_page?: string
  referrer?: string
}

/**
 * Stores the campaign that brought someone here.
 *
 * Registration finishes on Zoom and returns through a redirect, so the URL
 * parameters are long gone by the time the conversion happens. sessionStorage
 * survives that round trip in the same tab, which the query string does not.
 * Only the first touch is kept: a later visit without parameters must not
 * erase the campaign that actually paid for the click.
 */
export function captureAttribution() {
  if (typeof window === 'undefined') return
  try {
    if (window.sessionStorage.getItem(UTM_KEY)) return

    const params = new URLSearchParams(window.location.search)
    const found: Attribution = {}
    for (const f of UTM_FIELDS) {
      const v = params.get(f)
      if (v) found[f] = v.slice(0, 200)
    }
    if (Object.keys(found).length === 0) return

    found.landing_page = window.location.pathname
    if (document.referrer) found.referrer = document.referrer.slice(0, 200)
    window.sessionStorage.setItem(UTM_KEY, JSON.stringify(found))
  } catch {
    /* no attribution is better than a broken page */
  }
}

export function readAttribution(): Attribution {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.sessionStorage.getItem(UTM_KEY)
    return raw ? (JSON.parse(raw) as Attribution) : {}
  } catch {
    return {}
  }
}

/** Appends stored attribution to an outbound URL, so Zoom sees it too. */
export function withAttribution(url: string): string {
  const attr = readAttribution()
  if (!url || Object.keys(attr).length === 0) return url
  try {
    const u = new URL(url)
    for (const [k, v] of Object.entries(attr)) {
      if (k === 'landing_page' || k === 'referrer') continue
      if (v) u.searchParams.set(k, v)
    }
    return u.toString()
  } catch {
    return url
  }
}

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[] }

/**
 * Sends a Meta Pixel event, and nothing at all without consent.
 *
 * Never call this for a click on the registration button. The click leaves for
 * Zoom and may end in nobody registering, so counting it as a conversion would
 * teach the ad account to optimise for the wrong thing. CompleteRegistration is
 * fired on the thank-you page Zoom redirects to, which only loads after a real
 * registration.
 */
export function pixelTrack(event: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (readConsent() !== 'granted') return
  const fbq = (window as unknown as { fbq?: Fbq }).fbq
  if (typeof fbq !== 'function') return
  try {
    fbq('track', event, params)
  } catch {
    /* tracking must never break the flow */
  }
}
