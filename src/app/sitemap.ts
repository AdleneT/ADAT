import type { MetadataRoute } from 'next'
import { LEGAL_PAGES, LEGAL_DATE_ISO, SITE_URL } from '@/data/legal'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    ...LEGAL_PAGES.map((p) => ({ url: `${SITE_URL}${p.href}`, lastModified: LEGAL_DATE_ISO, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ]
}
