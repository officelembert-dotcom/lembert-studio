import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/keystatic/', '/api/keystatic/'],
      },
    ],
    sitemap: 'https://www.lembertstudio.com/sitemap.xml',
    host: 'https://www.lembertstudio.com',
  }
}
