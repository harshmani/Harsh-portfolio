import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import {
  buildSitemapEntries,
  getEffectiveSeoConfig,
  renderRobotsTxtPreview,
  renderSitemapYaml,
  resolveSiteUrl,
} from '@/lib/server/seo'
import { readThrough, writeEncrypted } from '@/lib/server/store'
import type { SeoConfig } from '@/types/content'

function buildPayload(seo = getEffectiveSeoConfig()) {
  return {
    seo,
    baseUrl: resolveSiteUrl(seo),
    robotsPreview: renderRobotsTxtPreview(seo),
    sitemapEntries: buildSitemapEntries(seo),
    sitemapYamlPreview: renderSitemapYaml(seo),
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  return NextResponse.json(buildPayload())
}

export async function PUT(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-write', 80, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  try {
    const body = (await req.json()) as SeoConfig
    const profile = readThrough('profile')
    const merged: SeoConfig = {
      ...getEffectiveSeoConfig(),
      ...body,
    }

    writeEncrypted(
      'profile',
      {
        ...profile,
        seoConfig: merged,
      },
      { summary: 'SEO & Sitemap configuration updated' },
    )

    revalidatePath('/')
    revalidatePath('/robots.txt')
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap.yml')

    return NextResponse.json({
      ok: true,
      ...buildPayload(getEffectiveSeoConfig()),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not save SEO configuration.' }, { status: 500 })
  }
}
