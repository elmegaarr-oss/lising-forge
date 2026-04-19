import { MetadataRoute } from 'next'

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://listingforge.xyz'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`,         lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/generate`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/score`,    lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/optimize`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/analyze`,  lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/compete`,  lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/bulk`,     lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/login`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.5 },
    { url: `${BASE}/register`, lastModified: now, changeFrequency: 'yearly',  priority: 0.6 },
    { url: `${BASE}/terms`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/privacy`,  lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
  ]

  return staticPages
}
