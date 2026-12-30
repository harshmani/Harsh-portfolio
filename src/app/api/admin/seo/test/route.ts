import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import {
  buildSitemapEntries,
  evaluateRobotsRuleForPath,
  getEffectiveSeoConfig,
} from '@/lib/server/seo'
import { readThrough, writeThrough } from '@/lib/server/store'

export interface DiagnosticCheck {
  id: string
  category: 'SEO' | 'PWA' | 'OG' | 'Route'
  name: string
  target: string
  status: 'pass' | 'warn' | 'fail'
  httpStatus: number | null
  latencyMs: number
  detail: string
}

async function probeLocal(
  origin: string,
  path: string,
): Promise<{ status: number; contentType: string; body: string; latencyMs: number }> {
  const start = Date.now()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(`${origin}${path}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
    const contentType = res.headers.get('content-type') || ''
    const isBinary = contentType.startsWith('image/')
    const body = isBinary ? '' : await res.text()
    return { status: res.status, contentType, body, latencyMs: Date.now() - start }
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  let body: { testPath?: string; targetUrls?: string[] } = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }

  const seo = await getEffectiveSeoConfig()
  const origin = req.nextUrl.origin
  const checks: DiagnosticCheck[] = []

  const routeTargets = Array.from(
    new Set(
      (body.targetUrls && body.targetUrls.length > 0
        ? body.targetUrls
        : seo.testingFactor.targetUrls || ['/', '/resume']
      )
        .map((u) => (u.startsWith('/') ? u : `/${u}`))
        .slice(0, 12),
    ),
  )

  const [
    robotsCheck,
    sitemapXmlCheck,
    sitemapYmlCheck,
    manifestCheck,
    ogCheck,
    ...routeChecks
  ] = await Promise.all([
    // 1. robots.txt test
    (async (): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, '/robots.txt')
        const hasAdminDisallow = r.body.includes('/admin')
        const hasSitemap = /Sitemap:/i.test(r.body)
        const status = r.status === 200 && (hasAdminDisallow || !seo.robotsEnabled) ? 'pass' : 'warn'
        return {
          id: 'robots',
          category: 'SEO',
          name: 'Dynamic robots.txt',
          target: '/robots.txt',
          status: r.status !== 200 ? 'fail' : status,
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: `HTTP ${r.status} · Sitemap directive: ${hasSitemap ? 'Yes' : 'No'} · Admin protected: ${hasAdminDisallow ? 'Yes' : 'No'}`,
        }
      } catch (err) {
        return {
          id: 'robots',
          category: 'SEO',
          name: 'Dynamic robots.txt',
          target: '/robots.txt',
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    })(),

    // 2. sitemap.xml test
    (async (): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, '/sitemap.xml')
        const urlCount = (r.body.match(/<url>/g) || []).length
        const valid = r.status === 200 && r.body.includes('<urlset')
        return {
          id: 'sitemap-xml',
          category: 'SEO',
          name: 'Dynamic sitemap.xml',
          target: '/sitemap.xml',
          status: valid ? (urlCount > 0 ? 'pass' : 'warn') : 'fail',
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: valid ? `Valid XML urlset (${urlCount} URLs indexed)` : `Invalid XML or HTTP ${r.status}`,
        }
      } catch (err) {
        return {
          id: 'sitemap-xml',
          category: 'SEO',
          name: 'Dynamic sitemap.xml',
          target: '/sitemap.xml',
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    })(),

    // 3. sitemap.yml test
    (async (): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, '/sitemap.yml')
        const locCount = (r.body.match(/loc:/g) || []).length
        const valid = r.status === 200 && r.body.includes('urls:')
        return {
          id: 'sitemap-yml',
          category: 'SEO',
          name: 'Dynamic sitemap.yml',
          target: '/sitemap.yml',
          status: valid ? (locCount > 0 ? 'pass' : 'warn') : 'fail',
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: valid ? `Valid YAML feed (${locCount} URLs indexed)` : `Invalid YAML or HTTP ${r.status}`,
        }
      } catch (err) {
        return {
          id: 'sitemap-yml',
          category: 'SEO',
          name: 'Dynamic sitemap.yml',
          target: '/sitemap.yml',
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    })(),

    // 4. PWA manifest test
    (async (): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, '/manifest.webmanifest')
        let parsed: { name?: string; icons?: unknown[]; start_url?: string } | null = null
        try {
          parsed = JSON.parse(r.body)
        } catch {
          parsed = null
        }
        const ok = r.status === 200 && Boolean(parsed?.name && parsed?.start_url)
        return {
          id: 'manifest',
          category: 'PWA',
          name: 'Web App Manifest',
          target: '/manifest.webmanifest',
          status: ok ? 'pass' : 'fail',
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: ok
            ? `${parsed?.name} (${parsed?.icons?.length || 0} icons)`
            : `Manifest parse failed (HTTP ${r.status})`,
        }
      } catch (err) {
        return {
          id: 'manifest',
          category: 'PWA',
          name: 'Web App Manifest',
          target: '/manifest.webmanifest',
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    })(),

    // 5. Open Graph Card check
    (async (): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, '/opengraph-image')
        const ok = r.status === 200 && r.contentType.includes('image/png')
        return {
          id: 'og-root',
          category: 'OG',
          name: 'Portfolio OG Card (PNG)',
          target: '/opengraph-image',
          status: ok ? 'pass' : 'fail',
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: ok ? `PNG generated in ${r.latencyMs}ms` : `HTTP ${r.status} (${r.contentType})`,
        }
      } catch (err) {
        return {
          id: 'og-root',
          category: 'OG',
          name: 'Portfolio OG Card (PNG)',
          target: '/opengraph-image',
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    })(),

    // 6. Custom & core public routes verification
    ...routeTargets.map(async (routePath): Promise<DiagnosticCheck> => {
      try {
        const r = await probeLocal(origin, routePath)
        const hasTitle = /<title>[^<]+<\/title>/i.test(r.body)
        const hasH1 = /<h1[\s>]/i.test(r.body)
        const ok = r.status >= 200 && r.status < 400
        return {
          id: `route-${routePath}`,
          category: 'Route',
          name: `Route ${routePath}`,
          target: routePath,
          status: !ok ? 'fail' : hasTitle && hasH1 ? 'pass' : 'warn',
          httpStatus: r.status,
          latencyMs: r.latencyMs,
          detail: `HTTP ${r.status} · <title>: ${hasTitle ? 'Yes' : 'Missing'} · <h1>: ${hasH1 ? 'Yes' : 'Missing'}`,
        }
      } catch (err) {
        return {
          id: `route-${routePath}`,
          category: 'Route',
          name: `Route ${routePath}`,
          target: routePath,
          status: 'fail',
          httpStatus: null,
          latencyMs: 0,
          detail: (err as Error).message,
        }
      }
    }),
  ])

  checks.push(robotsCheck, sitemapXmlCheck, sitemapYmlCheck, manifestCheck, ogCheck, ...routeChecks)

  const passed = checks.filter((c) => c.status === 'pass').length
  const warnings = checks.filter((c) => c.status === 'warn').length
  const failed = checks.filter((c) => c.status === 'fail').length
  const score = checks.length
    ? Math.round(((passed + warnings * 0.5) / checks.length) * 100)
    : 100

  const simPath = body.testPath?.trim() || '/admin/login'
  const pathSimulation = {
    path: simPath,
    ...(await evaluateRobotsRuleForPath(simPath, seo)),
    inSitemap: (await buildSitemapEntries(seo)).some((e) => e.url.endsWith(simPath)),
  }

  // Record lastRunAt cleanly without spamming history snapshots
  try {
    const profile = await readThrough('profile')
    await writeThrough(
      'profile',
      {
        ...profile,
        seoConfig: {
          ...seo,
          testingFactor: {
            lastRunAt: new Date().toISOString(),
            targetUrls: routeTargets,
          },
        },
      },
      { skipHistory: true },
    )
  } catch {
    // Non-fatal
  }

  return NextResponse.json({
    ranAt: new Date().toISOString(),
    summary: { passed, warnings, failed, total: checks.length, score },
    checks,
    pathSimulation,
  })
}
