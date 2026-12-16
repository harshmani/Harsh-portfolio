import type { MetadataRoute } from 'next'
import { DEFAULT_SITE_META } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  let name = DEFAULT_SITE_META.appName
  let shortName = DEFAULT_SITE_META.appShortName
  let description = DEFAULT_SITE_META.siteDescription
  let customFavicon = ''
  let themeColor = '#234B90'

  try {
    const profile = await readThrough('profile')
    name = profile?.siteMeta?.appName || profile?.siteMeta?.siteTitle || name
    shortName = profile?.siteMeta?.appShortName || profile?.themeConfig?.brandShort || shortName
    description = profile?.siteMeta?.siteDescription || description
    customFavicon = (profile?.siteMeta?.faviconUrl || '').trim()
    const rawAccent = profile?.themeConfig?.accentColor?.trim().toLowerCase()
    if (rawAccent && rawAccent !== '#e11d48' && rawAccent !== '#3b82f6') {
      themeColor = profile?.themeConfig?.accentColor || themeColor
    }
  } catch {
    // Use defaults
  }

  const icons: MetadataRoute.Manifest['icons'] = []
  if (customFavicon) {
    icons.push(
      {
        src: customFavicon,
        sizes: '192x192',
        purpose: 'any',
      },
      {
        src: customFavicon,
        sizes: '512x512',
        purpose: 'any',
      },
    )
  }

  icons.push(
    {
      src: '/icon-192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
    {
      src: '/favicon.svg',
      sizes: 'any',
      type: 'image/svg+xml',
      purpose: 'any',
    },
  )

  return {
    name,
    short_name: shortName,
    description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#090D16',
    theme_color: themeColor,
    categories: ['portfolio', 'technology', 'books'],
    icons,
  }
}
