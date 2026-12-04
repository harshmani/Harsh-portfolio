import type { MetadataRoute } from 'next'
import { buildRobotsObject } from '@/lib/server/seo'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return buildRobotsObject()
}
