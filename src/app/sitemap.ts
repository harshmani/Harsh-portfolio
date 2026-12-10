import type { MetadataRoute } from 'next'
import { buildSitemapEntries } from '@/lib/server/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await buildSitemapEntries()).map((item) => ({
    url: item.url,
    lastModified: new Date(item.lastModified),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }))
}
