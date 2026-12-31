import { MetadataRoute } from 'next'
import { getAllWritings } from '@/lib/writings'
import { getAllNotes } from '@/lib/notes'
import { getAllLibraryItems } from '@/lib/library'

const base = 'https://www.lembertstudio.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const writingsEn = getAllWritings('en')
  const writingsDe = getAllWritings('de')

  const writingUrlsEn = writingsEn
    .filter((w) => w.date && !isNaN(new Date(w.date + 'T00:00:00').getTime()))
    .map((w) => ({
      url: `${base}/writings/${w.slug}`,
      lastModified: new Date(w.date + 'T00:00:00'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))

  const writingUrlsDe = writingsDe
    .filter((w) => w.date && !isNaN(new Date(w.date + 'T00:00:00').getTime()))
    .map((w) => ({
      url: `${base}/de/writings/${w.slug}`,
      lastModified: new Date(w.date + 'T00:00:00'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))

  // English only. /de/notes/<slug> serves the same English text and
  // canonicalises to the English URL, so listing it here would ask Google to
  // index a page that points somewhere else. Add it back if notes are ever
  // translated.
  const noteUrls = getAllNotes().map((n) => ({
    url: `${base}/notes/${n.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))
  const libraryUrlsEn = getAllLibraryItems('en').map((it) => ({
    url: `${base}/library/${it.slug}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7,
  }))
  const libraryUrlsDe = getAllLibraryItems('de').map((it) => ({
    url: `${base}/de/library/${it.slug}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7,
  }))

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${base}/de`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${base}/games-worth-playing`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/de/games-worth-playing`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/de/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/work`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    // Game One. English only for now, so no /de twin.
    {
      url: `${base}/the-practitioner-game`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    // The workshop landing page. Paid ads point here, and it should rank
    // organically too. /registered is left out: it is noindex and only
    // reachable after a real registration.
    {
      url: `${base}/the-practitioner-game/workshop`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${base}/the-practitioner-game/the-thriving-practice`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/de/work`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/work/outcome-based-coaching`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/de/work/outcome-based-coaching`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/work/deep-day`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/de/work/deep-day`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/work/retreats`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/de/work/retreats`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/voices`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${base}/de/voices`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${base}/writings`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/de/writings`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${base}/de/contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${base}/notes`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${base}/de/notes`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${base}/library`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/de/library`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...writingUrlsEn,
    ...writingUrlsDe,
    ...noteUrls,
    ...libraryUrlsEn,
    ...libraryUrlsDe,
  ]
}
