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
import { readThrough, writeThrough } from '@/lib/server/store'
import type { SeoConfig } from '@/types/content'

async function buildPayload(seo?: Awaited<ReturnType<typeof getEffectiveSeoConfig>>) {
  const effective = seo || await getEffectiveSeoConfig()
  return {
    seo: effective,
    baseUrl: await resolveSiteUrl(effective),
    robotsPreview: await renderRobotsTxtPreview(effective),
    sitemapEntries: await buildSitemapEntries(effective),
    sitemapYamlPreview: await renderSitemapYaml(effective),
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  return NextResponse.json(await buildPayload())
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
    if (body.canonicalBaseUrl?.trim()) {
      try {
        const input = body.canonicalBaseUrl.trim()
        const url = new URL(input.includes('://') ? input : `https://${input}`)
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
          throw new Error('Invalid canonical origin')
        }
        // Existing profiles may contain a localhost URL from development.
        // Treat it as automatic detection on deployed sites when saving.
        body.canonicalBaseUrl = process.env.NODE_ENV === 'production' &&
          ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ? '' : url.origin
      } catch {
        return NextResponse.json({ error: 'Enter a valid public site origin or leave it blank for automatic detection.' }, { status: 400 })
      }
    } else {
      body.canonicalBaseUrl = ''
    }
    const profile = await readThrough('profile')
    const merged: SeoConfig = {
      ...(await getEffectiveSeoConfig()),
      ...body,
    }

    await writeThrough(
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
      ...await buildPayload(await getEffectiveSeoConfig()),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not save SEO configuration.' }, { status: 500 })
  }
}
