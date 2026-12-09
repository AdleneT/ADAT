import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/app/', '/demos/'] }],
    sitemap: 'https://adat-black.vercel.app/sitemap.xml',
  }
}
