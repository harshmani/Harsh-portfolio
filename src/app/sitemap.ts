import type { MetadataRoute } from 'next'
import { buildSitemapEntries } from '@/lib/server/seo'

export const dynamic = 'force-dynamic'

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries().map((item) => ({
    url: item.url,
    lastModified: new Date(item.lastModified),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }))
}
