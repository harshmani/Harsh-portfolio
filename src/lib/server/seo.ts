import type { MetadataRoute } from 'next'
import { DEFAULT_SEO_CONFIG } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'
import type { SeoConfig, SeoRuleGroup } from '@/types/content'

export interface SitemapEntryItem {
  url: string
  lastModified: string
  changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority: number
}

export async function resolveSiteUrl(config?: SeoConfig | null): Promise<string> {
  let profileUrl = ''
  try {
    const profile = await readThrough('profile')
    profileUrl = profile?.siteUrl || ''
  } catch {
    // Ignore
  }
  const production = process.env.NODE_ENV === 'production'
  const normalize = (value?: string) => {
    if (!value?.trim()) return ''
    try {
      const url = new URL(value.trim())
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return ''
      if (production && /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(url.hostname)) return ''
      return url.origin
    } catch {
      return ''
    }
  }
  return normalize(config?.canonicalBaseUrl) ||
    normalize(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalize(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    normalize(profileUrl) ||
    normalize(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:3000'
}

export async function getEffectiveSeoConfig(): Promise<Required<SeoConfig>> {
  let stored: SeoConfig | undefined
  try {
    stored = (await readThrough('profile'))?.seoConfig
  } catch {
    stored = undefined
  }
  return {
    canonicalBaseUrl: stored?.canonicalBaseUrl ?? DEFAULT_SEO_CONFIG.canonicalBaseUrl,
    robotsEnabled: stored?.robotsEnabled ?? DEFAULT_SEO_CONFIG.robotsEnabled,
    robotsRules:
      stored?.robotsRules && stored.robotsRules.length > 0
        ? stored.robotsRules
        : DEFAULT_SEO_CONFIG.robotsRules,
    robotsIncludeSitemap:
      stored?.robotsIncludeSitemap ?? DEFAULT_SEO_CONFIG.robotsIncludeSitemap,
    robotsIncludeYmlSitemap:
      stored?.robotsIncludeYmlSitemap ?? DEFAULT_SEO_CONFIG.robotsIncludeYmlSitemap,
    sitemapEnabled: stored?.sitemapEnabled ?? DEFAULT_SEO_CONFIG.sitemapEnabled,
    sitemapIncludeHome:
      stored?.sitemapIncludeHome ?? DEFAULT_SEO_CONFIG.sitemapIncludeHome,
    sitemapIncludeResume:
      stored?.sitemapIncludeResume ?? DEFAULT_SEO_CONFIG.sitemapIncludeResume,
    sitemapIncludeProjects:
      stored?.sitemapIncludeProjects ?? DEFAULT_SEO_CONFIG.sitemapIncludeProjects,
    sitemapIncludeNovels:
      stored?.sitemapIncludeNovels ?? DEFAULT_SEO_CONFIG.sitemapIncludeNovels,
    sitemapIncludeNotes:
      stored?.sitemapIncludeNotes ?? DEFAULT_SEO_CONFIG.sitemapIncludeNotes,
    sitemapExcludedPaths:
      stored?.sitemapExcludedPaths ?? DEFAULT_SEO_CONFIG.sitemapExcludedPaths,
    sitemapExtraUrls: stored?.sitemapExtraUrls ?? DEFAULT_SEO_CONFIG.sitemapExtraUrls,
    testingFactor: {
      lastRunAt: stored?.testingFactor?.lastRunAt || DEFAULT_SEO_CONFIG.testingFactor.lastRunAt,
      targetUrls:
        stored?.testingFactor?.targetUrls && stored.testingFactor.targetUrls.length > 0
          ? stored.testingFactor.targetUrls
          : DEFAULT_SEO_CONFIG.testingFactor.targetUrls,
    },
  }
}

export async function buildRobotsObject(config?: Required<SeoConfig>): Promise<MetadataRoute.Robots> {
  const effective = config || await getEffectiveSeoConfig()
  const siteUrl = await resolveSiteUrl(effective)
  if (effective.robotsEnabled === false) {
    return {
      rules: [{ userAgent: '*', disallow: ['/'] }],
      host: siteUrl,
    }
  }

  const rules: MetadataRoute.Robots['rules'] = (effective.robotsRules || []).map(
    (r: SeoRuleGroup) => ({
      userAgent: r.userAgent?.trim() || '*',
      allow: (r.allow || []).map((p) => p.trim()).filter(Boolean),
      disallow: (r.disallow || []).map((p) => p.trim()).filter(Boolean),
      ...(typeof r.crawlDelay === 'number' && r.crawlDelay > 0
        ? { crawlDelay: r.crawlDelay }
        : {}),
    }),
  )

  const sitemaps: string[] = []
  if (effective.robotsIncludeSitemap !== false) {
    sitemaps.push(`${siteUrl}/sitemap.xml`)
  }
  if (effective.robotsIncludeYmlSitemap) {
    sitemaps.push(`${siteUrl}/sitemap.yml`)
  }

  return {
    rules: rules.length > 0 ? rules : [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    ...(sitemaps.length === 1
      ? { sitemap: sitemaps[0] }
      : sitemaps.length > 1
        ? { sitemap: sitemaps }
        : {}),
    host: siteUrl,
  }
}

export async function renderRobotsTxtPreview(config?: Required<SeoConfig>): Promise<string> {
  const robotsObj = await buildRobotsObject(config)
  const rules = Array.isArray(robotsObj.rules) ? robotsObj.rules : [robotsObj.rules]
  const lines: string[] = []

  for (const r of rules) {
    const ua = Array.isArray(r.userAgent) ? r.userAgent.join(', ') : r.userAgent || '*'
    lines.push(`User-Agent: ${ua}`)
    const allows = Array.isArray(r.allow) ? r.allow : r.allow ? [r.allow] : []
    for (const a of allows) lines.push(`Allow: ${a}`)
    const disallows = Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []
    for (const d of disallows) lines.push(`Disallow: ${d}`)
    if (typeof r.crawlDelay === 'number' && r.crawlDelay > 0) {
      lines.push(`Crawl-delay: ${r.crawlDelay}`)
    }
    lines.push('')
  }

  if (robotsObj.host) {
    lines.push(`Host: ${robotsObj.host}`)
  }
  const sitemaps = Array.isArray(robotsObj.sitemap)
    ? robotsObj.sitemap
    : robotsObj.sitemap
      ? [robotsObj.sitemap]
      : []
  for (const sm of sitemaps) {
    lines.push(`Sitemap: ${sm}`)
  }

  return lines.join('\n').trim() + '\n'
}

export async function buildSitemapEntries(config?: Required<SeoConfig>): Promise<SitemapEntryItem[]> {
  const effective = config || await getEffectiveSeoConfig()
  if (effective.sitemapEnabled === false) return []

  const siteUrl = await resolveSiteUrl(effective)
  const excluded = new Set(
    (effective.sitemapExcludedPaths || []).map((p) => (p.startsWith('/') ? p : `/${p}`)),
  )
  const seen = new Set<string>()
  const entries: SitemapEntryItem[] = []
  const nowIso = new Date().toISOString()

  const addEntry = (
    pathOrUrl: string,
    changeFrequency: SitemapEntryItem['changeFrequency'],
    priority: number,
    lastModified = nowIso,
  ) => {
    const cleanPath = pathOrUrl.startsWith('http')
      ? pathOrUrl
      : pathOrUrl.startsWith('/')
        ? pathOrUrl
        : `/${pathOrUrl}`

    if (!cleanPath.startsWith('http') && excluded.has(cleanPath)) return
    const fullUrl = cleanPath.startsWith('http') ? cleanPath : `${siteUrl}${cleanPath}`
    if (seen.has(fullUrl)) return
    seen.add(fullUrl)
    entries.push({ url: fullUrl, lastModified, changeFrequency, priority })
  }

  if (effective.sitemapIncludeHome !== false) {
    addEntry('/', 'weekly', 1.0)
  }
  if (effective.sitemapIncludeResume !== false) {
    addEntry('/resume', 'weekly', 0.85)
  }

  try {
    if (effective.sitemapIncludeProjects !== false) {
      const projects = await readThrough('projects')
      if (Array.isArray(projects)) {
        for (const p of projects) {
          if (!p || p.visible === false || !p.id) continue
          addEntry(`/projects/${encodeURIComponent(p.id)}`, 'monthly', 0.8)
        }
      }
    }

    if (effective.sitemapIncludeNovels !== false) {
      const novels = await readThrough('novels')
      if (Array.isArray(novels)) {
        for (const n of novels) {
          if (!n || n.visible === false || !n.id) continue
          const d = n.updatedAt ? new Date(n.updatedAt) : new Date()
          const iso = Number.isNaN(d.getTime()) ? nowIso : d.toISOString()
          addEntry(`/novels/${encodeURIComponent(n.id)}`, 'monthly', 0.75, iso)
        }
      }
    }

    if (effective.sitemapIncludeNotes !== false) {
      addEntry('/notes', 'weekly', 0.8)
      const notes = await readThrough('notes')
      if (Array.isArray(notes)) {
        for (const nt of notes) {
          if (!nt || nt.visible === false || nt.category === 'changelog' || !nt.id) continue
          const d = nt.updatedAt
            ? new Date(nt.updatedAt)
            : nt.publishedAt
              ? new Date(nt.publishedAt)
              : new Date()
          const iso = Number.isNaN(d.getTime()) ? nowIso : d.toISOString()
          addEntry(`/notes/${encodeURIComponent(nt.id)}`, 'monthly', 0.75, iso)
        }
      }
    }
  } catch {
    // Ignore store error
  }

  for (const extra of effective.sitemapExtraUrls || []) {
    if (!extra?.path?.trim()) continue
    addEntry(
      extra.path.trim(),
      extra.changeFrequency || 'monthly',
      typeof extra.priority === 'number' ? extra.priority : 0.6,
    )
  }

  return entries
}

export async function renderSitemapYaml(config?: Required<SeoConfig>): Promise<string> {
  const effective = config || await getEffectiveSeoConfig()
  const siteUrl = await resolveSiteUrl(effective)
  const entries = await buildSitemapEntries(effective)
  const lines = [
    `# Dynamic Sitemap YAML generated by Director's Cut CMS`,
    `baseUrl: "${siteUrl}"`,
    `generatedAt: "${new Date().toISOString()}"`,
    `totalUrls: ${entries.length}`,
    `urls:`,
  ]

  for (const e of entries) {
    lines.push(`  - loc: "${e.url}"`)
    lines.push(`    lastmod: "${e.lastModified}"`)
    lines.push(`    changefreq: "${e.changeFrequency}"`)
    lines.push(`    priority: ${e.priority.toFixed(2)}`)
  }

  return lines.join('\n') + '\n'
}

export async function evaluateRobotsRuleForPath(
  targetPath: string,
  config?: Required<SeoConfig>,
  userAgent = '*',
): Promise<{ allowed: boolean; matchedRule: string; directive: 'allow' | 'disallow' | 'default' }> {
  const effective = config || await getEffectiveSeoConfig()
  if (effective.robotsEnabled === false) {
    return { allowed: false, matchedRule: 'Disallow: / (robots disabled)', directive: 'disallow' }
  }
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`
  const rules = effective.robotsRules || []
  const group =
    rules.find((r) => r.userAgent.toLowerCase() === userAgent.toLowerCase()) ||
    rules.find((r) => r.userAgent === '*')

  if (!group) {
    return { allowed: true, matchedRule: 'No matching group (default allow)', directive: 'default' }
  }

  let bestLen = -1
  let bestDirective: 'allow' | 'disallow' | 'default' = 'default'
  let bestPattern = 'Default allow'

  for (const rule of group.disallow || []) {
    const p = rule.trim()
    if (p && cleanPath.startsWith(p) && p.length > bestLen) {
      bestLen = p.length
      bestDirective = 'disallow'
      bestPattern = `Disallow: ${p}`
    }
  }
  for (const rule of group.allow || []) {
    const p = rule.trim()
    if (p && cleanPath.startsWith(p) && p.length >= bestLen) {
      bestLen = p.length
      bestDirective = 'allow'
      bestPattern = `Allow: ${p}`
    }
  }

  return {
    allowed: bestDirective !== 'disallow',
    matchedRule: bestPattern,
    directive: bestDirective,
  }
}
