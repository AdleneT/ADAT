import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://adat-black.vercel.app/', changeFrequency: 'weekly', priority: 1 }]
}
