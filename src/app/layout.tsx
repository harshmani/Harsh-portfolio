import type { Metadata, Viewport } from 'next'
import { ReactNode } from 'react'
import Providers from '@/components/Providers'
import { DEFAULT_SITE_META } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'
import { getEffectiveSeoConfig, resolveSiteUrl } from '@/lib/server/seo'
import { ThemeConfig } from '@/types/content'
import { ensureAccentContrast, ensureTextContrast, themeBackgrounds } from '@/lib/themeContrast'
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
  const siteUrl = await resolveSiteUrl(await getEffectiveSeoConfig())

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
  const defaultPreset =
    tc?.themePreset === 'blueprint' || tc?.themePreset === 'moss-paper' || tc?.themePreset === 'sepia-scroll'
      ? tc.themePreset
      : 'sumi-e'
  const startH = typeof tc?.nightStartHour === 'number' ? tc.nightStartHour : 19
  const endH = typeof tc?.nightEndHour === 'number' ? tc.nightEndHour : 8
  const defaultPaletteHex = new Set([
    '#e11d48', '#0284c7', '#7c3aed', '#7542ff', '#3b82f6', '#22d3ee',
    '#8b5cf6', '#ff2d55', '#00f0ff', '#a855f7', '#ff4d57', '#d61f26',
    '#1243c4', '#1d5ce0', '#27347a', '#234b90', '#385faa', '#16336b',
    '#68645c', '#4a4741',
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
  const lightBackgrounds = themeBackgrounds('daybreak', tc)
  const darkBackgrounds = themeBackgrounds('night', tc)
  const colorVars: Array<[string, string]> = []
  const artColorVars = ([
    ['--washi', tc?.paperColor || '#F1EBDD'],
    ['--washi-aged', tc?.agedPaperColor || '#E7DECD'],
    ['--paper-white', tc?.paperWhiteColor || '#F8F5EC'],
    ['--sumi', tc?.nightWaterColor || '#0B0B0A'],
    ['--ink', ensureTextContrast(tc?.inkColor, lightBackgrounds, '#0B0B0A')],
    ['--ink-wet', ensureTextContrast(tc?.inkWetColor, lightBackgrounds, '#0B0B0A')],
    ['--ink-smoke', ensureTextContrast(tc?.inkSmokeColor, lightBackgrounds, '#0B0B0A')],
    ['--mist', tc?.mistColor || '#8A8378'],
    ['--mist-light', ensureTextContrast(tc?.mistLightColor, darkBackgrounds, '#F1EBDD')],
    ['--night-ink', ensureTextContrast(tc?.nightInkColor, darkBackgrounds, '#F1EBDD')],
    ['--shu', ensureAccentContrast(tc?.sealColor, 'daybreak', lightBackgrounds, '#FFFFFF')],
    ['--shu-deep', tc?.shuDeepColor || '#9E2F26'],
    ['--shu-glow', ensureAccentContrast(tc?.shuGlowColor, 'night', darkBackgrounds, tc?.nightWaterColor || '#0B0B0A')],
    ['--gold', tc?.goldColor || '#9C7C3C'],
  ] as Array<[string, string]>).filter(([, color]) => /^#[0-9a-f]{6}$/i.test(color))
  if (isCustomHex(tc?.secondaryColor)) {
    const readableSecondary = ensureTextContrast(tc!.secondaryColor, lightBackgrounds, '#0B0B0A')
    colorVars.push(['--secondary', readableSecondary])
    colorVars.push(['--secondary-soft', hexRgba(readableSecondary, 0.12)])
  }
  if (isCustomHex(tc?.tertiaryColor)) {
    const readableTertiary = ensureTextContrast(tc!.tertiaryColor, lightBackgrounds, '#0B0B0A')
    colorVars.push(['--tertiary', readableTertiary])
    colorVars.push(['--tertiary-soft', hexRgba(readableTertiary, 0.12)])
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
    var presetOverride = localStorage.getItem('anime-portfolio-preset-override');
    var validPresets = { 'sumi-e': 1, 'blueprint': 1, 'moss-paper': 1, 'sepia-scroll': 1 };
    var preset = presetOverride && validPresets[presetOverride] ? presetOverride : '${defaultPreset}';
    var typeOverride = localStorage.getItem('anime-portfolio-type-override');
    var validTypes = { 'sumi-e': 1, 'editorial': 1, 'modern': 1 };
    var activeType = typeOverride && validTypes[typeOverride] ? typeOverride : '${typeStyle}';
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-visual-theme', preset);
    root.setAttribute('data-type-style', activeType);
    if (!(presetOverride && validPresets[presetOverride])) {
      var artColors = ${JSON.stringify(artColorVars)};
      for (var i = 0; i < artColors.length; i++) root.style.setProperty(artColors[i][0], artColors[i][1]);
      if (theme === 'daybreak') {
        var vars = ${JSON.stringify(colorVars)};
        for (var j = 0; j < vars.length; j++) {
          if (vars[j][1]) root.style.setProperty(vars[j][0], vars[j][1]);
        }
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
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('keydown', function(e) {
            if (location.pathname === '/' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !window.__portfolioShortcutsReady) {
              e.preventDefault();
              window.__portfolioPaletteRequested = true;
            }
          });
        ` }} />
      </head>
      <body className={`ui-system ${headingFont.variable} ${bodyFont.variable} ${codeFont.variable}`} suppressHydrationWarning>
        <Providers openingEnabled={themeConfig?.openingEnabled !== false}>
          {children}
        </Providers>
      </body>
    </html>
  )
}
