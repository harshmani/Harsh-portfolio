import type { Metadata, Viewport } from 'next'
import { ReactNode } from 'react'
import Providers from '@/components/Providers'
import InkEffects from '@/components/InkEffects'
import { DEFAULT_SITE_META } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'
import { ThemeConfig } from '@/types/content'
import './globals.css'
import { Cormorant_Garamond, JetBrains_Mono, Zen_Kaku_Gothic_New } from 'next/font/google'

const headingFont = Cormorant_Garamond({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-cormorant', display: 'swap' })
const bodyFont = Zen_Kaku_Gothic_New({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-zen-kaku', display: 'swap' })
const codeFont = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains', display: 'swap' })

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
  const typeStyle = tc?.typographyStyle === 'modern' || tc?.typographyStyle === 'sumi-e'
    ? tc.typographyStyle
    : 'editorial'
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
  const artColorVars = ([
    ['--washi', tc?.paperColor || '#F1EBDD'],
    ['--washi-aged', tc?.agedPaperColor || '#E7DECD'],
    ['--paper-white', tc?.paperWhiteColor || '#F8F5EC'],
    ['--sumi', tc?.nightWaterColor || '#0B0B0A'],
    ['--ink', tc?.inkColor || '#171715'],
    ['--ink-wet', tc?.inkWetColor || '#4A4741'],
    ['--ink-smoke', tc?.inkSmokeColor || '#68645C'],
    ['--mist', tc?.mistColor || '#8A8378'],
    ['--mist-light', tc?.mistLightColor || '#B9B2A4'],
    ['--night-ink', tc?.nightInkColor || '#F1EBDD'],
    ['--shu', tc?.sealColor || '#B33A2F'],
    ['--shu-deep', tc?.shuDeepColor || '#9E2F26'],
    ['--shu-glow', tc?.shuGlowColor || '#D9574A'],
    ['--gold', tc?.goldColor || '#9C7C3C'],
  ] as Array<[string, string]>).filter(([, color]) => /^#[0-9a-f]{6}$/i.test(color))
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
    root.setAttribute('data-type-style', '${typeStyle}');
    var artColors = ${JSON.stringify(artColorVars)};
    for (var i = 0; i < artColors.length; i++) root.style.setProperty(artColors[i][0], artColors[i][1]);
    if (theme === 'daybreak') {
      var vars = ${JSON.stringify(colorVars)};
      for (var j = 0; j < vars.length; j++) {
        if (vars[j][1]) root.style.setProperty(vars[j][0], vars[j][1]);
      }
    }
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
        <script dangerouslySetInnerHTML={{ __html: headInitScript }} />
      </head>
      <body className={`${headingFont.variable} ${bodyFont.variable} ${codeFont.variable}`} suppressHydrationWarning>
        <Providers>
          <InkEffects>{children}</InkEffects>
        </Providers>
      </body>
    </html>
  )
}
