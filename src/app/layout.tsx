import type { Metadata, Viewport } from 'next'
import { ReactNode } from 'react'
import Providers from '@/components/Providers'
import InkEffects from '@/components/InkEffects'
import { DEFAULT_SITE_META } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'
import { ThemeConfig } from '@/types/content'
import './globals.css'

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Noto+Serif+JP:wght@400;500;600&display=swap'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#171715' },
    { media: '(prefers-color-scheme: light)', color: '#F1EBDD' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  )

  let title = DEFAULT_SITE_META.siteTitle
  let description = DEFAULT_SITE_META.siteDescription
  let customFavicon = ''
  let appShortName = DEFAULT_SITE_META.appShortName
  try {
    const profile = await readThrough('profile')
    title = profile?.siteMeta?.siteTitle || title
    description = profile?.siteMeta?.siteDescription || description
    customFavicon = (profile?.siteMeta?.faviconUrl || '').trim()
    appShortName = profile?.siteMeta?.appShortName || appShortName
  } catch {
    // Use default metadata
  }

  const defaultIcons = [
    { url: '/favicon.ico', sizes: '192x192', type: 'image/x-icon' },
    { url: '/favicon.svg', type: 'image/svg+xml' },
    { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ]

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    manifest: '/manifest.webmanifest',
    openGraph: {
      title,
      description,
      type: 'website',
      url: siteUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: appShortName,
    },
    icons: {
      icon: customFavicon ? [{ url: customFavicon }, ...defaultIcons] : defaultIcons,
      shortcut: customFavicon || '/favicon.svg',
      apple: customFavicon || '/apple-touch-icon.png',
    },
  }
}

function buildHeadInitScript(tc?: ThemeConfig): string {
  const startH = typeof tc?.nightStartHour === 'number' ? tc.nightStartHour : 19
  const endH = typeof tc?.nightEndHour === 'number' ? tc.nightEndHour : 8
  const defaultPaletteHex = new Set([
    '#e11d48', '#0284c7', '#7c3aed', '#7542ff', '#3b82f6', '#22d3ee',
    '#8b5cf6', '#ff2d55', '#00f0ff', '#a855f7', '#ff4d57', '#d61f26',
    '#1243c4', '#1d5ce0', '#27347a', '#234b90', '#385faa', '#16336b',
  ])
  const isCustomHex = (hex?: string) =>
    Boolean(hex && hex.startsWith('#') && !defaultPaletteHex.has(hex.trim().toLowerCase()))
  const hexRgba = (hex: string | undefined, alpha: number) => {
    if (!hex || !hex.startsWith('#')) return ''
    const c = hex.replace('#', '')
    const r = parseInt(c.substring(0, 2), 16) || 0
    const g = parseInt(c.substring(2, 4), 16) || 0
    const b = parseInt(c.substring(4, 6), 16) || 0
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  const colorVars: Array<[string, string]> = []
  if (isCustomHex(tc?.accentColor)) {
    colorVars.push(['--accent', tc!.accentColor])
    colorVars.push(['--accent-soft', hexRgba(tc!.accentColor, 0.12)])
    colorVars.push(['--accent-glow', hexRgba(tc!.accentColor, 0.30)])
  }
  if (isCustomHex(tc?.secondaryColor)) {
    colorVars.push(['--secondary', tc!.secondaryColor])
    colorVars.push(['--secondary-soft', hexRgba(tc!.secondaryColor, 0.12)])
  }
  if (isCustomHex(tc?.tertiaryColor)) {
    colorVars.push(['--tertiary', tc!.tertiaryColor])
    colorVars.push(['--tertiary-soft', hexRgba(tc!.tertiaryColor, 0.12)])
  }

  return `
(function() {
  try {
    var root = document.documentElement;
    var override = localStorage.getItem('anime-portfolio-theme-override');
    var h = new Date().getHours();
    var start = ${startH};
    var end = ${endH};
    var isNight = start > end ? (h >= start || h < end) : (h >= start && h < end);
    var theme = override === 'night' || override === 'daybreak' ? override : (isNight ? 'night' : 'daybreak');
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-type-style', '${tc?.typographyStyle === 'modern' ? 'modern' : 'editorial'}');
    if (theme === 'daybreak') {
      var vars = ${JSON.stringify(colorVars)};
      for (var i = 0; i < vars.length; i++) {
        if (vars[i][1]) root.style.setProperty(vars[i][0], vars[i][1]);
      }
    }
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '${GOOGLE_FONTS_HREF}';
    document.head.appendChild(l);
  } catch (e) {}
})();
`
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  let themeConfig: ThemeConfig | undefined
  try {
    themeConfig = (await readThrough('profile'))?.themeConfig
  } catch {
    // Use default theme config
  }
  const headInitScript = buildHeadInitScript(themeConfig)

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: headInitScript }} />
        <noscript>
          <link href={GOOGLE_FONTS_HREF} rel="stylesheet" />
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <InkEffects>{children}</InkEffects>
        </Providers>
      </body>
    </html>
  )
}
