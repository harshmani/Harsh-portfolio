'use client'

import dynamic from 'next/dynamic'
import { ReactNode, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Provider } from 'react-redux'
import { SiteToastProvider } from '@/components/SiteToast'
import { hydrateAuth } from '@/store/features/authSlice'
import { applyFxDefaults, hydrateTheme, setThemeSchedule } from '@/store/features/themeSlice'
import { fetchContent } from '@/store/features/contentSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { store } from '@/store/store'
import { ensureAccentContrast, ensureTextContrast, themeBackgrounds } from '@/lib/themeContrast'
import LenisSmoothScroll from '@/components/LenisSmoothScroll'
import SiteMusicPlayer from '@/components/SiteMusicPlayer'
import SiteOpeningLoader from '@/components/SiteOpeningLoader'
import BirthdayAtmosphere from '@/components/BirthdayAtmosphere'

const ArcCursor = dynamic(() => import('@/components/ArcCursor'), { ssr: false })

function hexToRgba(hex?: string, alpha = 1): string {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return hex || ''
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0, 2), 16) || 0
  const g = parseInt(c.substring(2, 4), 16) || 0
  const b = parseInt(c.substring(4, 6), 16) || 0
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const DEFAULT_PALETTE_HEX = new Set([
  '#e11d48', '#0284c7', '#7c3aed', '#7542ff', '#3b82f6', '#22d3ee',
  '#8b5cf6', '#ff2d55', '#00f0ff', '#a855f7', '#ff4d57', '#d61f26',
  '#1243c4', '#1d5ce0', '#27347a', '#234b90', '#385faa', '#16336b',
  '#68645c', '#4a4741',
])

function isCustomHex(hex?: string): hex is string {
  return Boolean(hex && typeof hex === 'string' && hex.startsWith('#') && !DEFAULT_PALETTE_HEX.has(hex.trim().toLowerCase()))
}

function ThemeConfigBridge({ children, openingEnabled }: { children: ReactNode; openingEnabled: boolean }) {
  const dispatch = useAppDispatch()
  const profile = useAppSelector((s) => s.content.profile)
  const contentStatus = useAppSelector((s) => s.content.status)
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const themeConfig = profile?.themeConfig
  const pathname = usePathname()

  useEffect(() => {
    dispatch(hydrateTheme())
    dispatch(hydrateAuth())
  }, [dispatch])

  useEffect(() => {
    if (!profile && contentStatus === 'idle') dispatch(fetchContent())
  }, [dispatch, profile, contentStatus])

  useEffect(() => {
    if (!themeConfig) return
    if (
      themeConfig.nightStartHour !== undefined ||
      themeConfig.nightEndHour !== undefined
    ) {
      dispatch(
        setThemeSchedule({
          nightStartHour: themeConfig.nightStartHour,
          nightEndHour: themeConfig.nightEndHour,
        }),
      )
    }
    dispatch(
      applyFxDefaults({
        defaultLowFx: themeConfig.defaultLowFx,
        enableCustomCursor: themeConfig.enableCustomCursor,
      }),
    )
  }, [
    themeConfig,
    themeConfig?.nightStartHour,
    themeConfig?.nightEndHour,
    themeConfig?.defaultLowFx,
    themeConfig?.enableCustomCursor,
    dispatch,
  ])

  useEffect(() => {
    if (!themeConfig) return
    const root = document.documentElement
    root.setAttribute('data-type-style', themeConfig.typographyStyle || 'editorial')
    root.setAttribute('data-visual-theme', themeConfig.themePreset || 'sumi-e')
    root.setAttribute('data-aurora', themeConfig.enableAurora === false ? 'off' : 'on')
    root.setAttribute('data-ambient-motion', themeConfig.enableAmbientMotion === false ? 'off' : 'on')

    const clearInlineThemeVars = () => {
      root.style.removeProperty('--aurora-glow')
      root.style.removeProperty('--cursor-color')
      root.style.removeProperty('--cursor-hover-color')
      root.style.removeProperty('--accent')
      root.style.removeProperty('--accent-soft')
      root.style.removeProperty('--accent-glow')
      root.style.removeProperty('--secondary')
      root.style.removeProperty('--secondary-soft')
      root.style.removeProperty('--tertiary')
      root.style.removeProperty('--tertiary-soft')
      root.style.removeProperty('--washi')
      root.style.removeProperty('--washi-aged')
      root.style.removeProperty('--paper-white')
      root.style.removeProperty('--sumi')
      root.style.removeProperty('--ink')
      root.style.removeProperty('--ink-wet')
      root.style.removeProperty('--ink-smoke')
      root.style.removeProperty('--mist')
      root.style.removeProperty('--mist-light')
      root.style.removeProperty('--night-ink')
      root.style.removeProperty('--shu')
      root.style.removeProperty('--shu-deep')
      root.style.removeProperty('--shu-glow')
      root.style.removeProperty('--gold')
    }

    clearInlineThemeVars()

    const lightBackgrounds = themeBackgrounds('daybreak', themeConfig)
    const darkBackgrounds = themeBackgrounds('night', themeConfig)
    const safeDayAccent = ensureAccentContrast(themeConfig.sealColor, 'daybreak', lightBackgrounds, '#FFFFFF')
    const safeNightAccent = ensureAccentContrast(themeConfig.shuGlowColor, 'night', darkBackgrounds, themeConfig.nightWaterColor || '#0B0B0A')
    const palette: Array<[string, string | undefined]> = [
      ['--washi', themeConfig.paperColor],
      ['--washi-aged', themeConfig.agedPaperColor],
      ['--paper-white', themeConfig.paperWhiteColor],
      ['--sumi', themeConfig.nightWaterColor],
      ['--ink', ensureTextContrast(themeConfig.inkColor, lightBackgrounds, '#0B0B0A')],
      ['--ink-wet', ensureTextContrast(themeConfig.inkWetColor, lightBackgrounds, '#0B0B0A')],
      ['--ink-smoke', ensureTextContrast(themeConfig.inkSmokeColor, lightBackgrounds, '#0B0B0A')],
      ['--mist', themeConfig.mistColor],
      ['--mist-light', ensureTextContrast(themeConfig.mistLightColor, darkBackgrounds, '#F1EBDD')],
      ['--night-ink', ensureTextContrast(themeConfig.nightInkColor, darkBackgrounds, '#F1EBDD')],
      ['--shu', safeDayAccent],
      ['--shu-deep', themeConfig.shuDeepColor],
      ['--shu-glow', safeNightAccent],
      ['--gold', themeConfig.goldColor],
    ]
    palette.forEach(([name, color]) => {
      if (color && /^#[0-9a-f]{6}$/i.test(color)) root.style.setProperty(name, color)
    })

    if (isCustomHex(themeConfig.secondaryColor)) {
      const readableSecondary = ensureTextContrast(
        themeConfig.secondaryColor,
        mode === 'daybreak' ? lightBackgrounds : darkBackgrounds,
        mode === 'daybreak' ? '#0B0B0A' : '#F1EBDD',
      )
      root.style.setProperty('--secondary', readableSecondary)
      root.style.setProperty('--secondary-soft', hexToRgba(readableSecondary, 0.12))
    }
    if (isCustomHex(themeConfig.tertiaryColor)) {
      const readableTertiary = ensureTextContrast(
        themeConfig.tertiaryColor,
        mode === 'daybreak' ? lightBackgrounds : darkBackgrounds,
        mode === 'daybreak' ? '#0B0B0A' : '#F1EBDD',
      )
      root.style.setProperty('--tertiary', readableTertiary)
      root.style.setProperty('--tertiary-soft', hexToRgba(readableTertiary, 0.12))
    }
    if (isCustomHex(themeConfig.cursorColor)) root.style.setProperty('--cursor-color', themeConfig.cursorColor)
    if (isCustomHex(themeConfig.cursorHoverColor)) root.style.setProperty('--cursor-hover-color', themeConfig.cursorHoverColor)

    // Dark paper mode preserves luminous white ink; custom ink accents only apply on white paper.
    if (mode !== 'daybreak') return

    if (isCustomHex(themeConfig.auroraColor)) {
      root.style.setProperty('--aurora-glow', hexToRgba(themeConfig.auroraColor, 0.12))
    }
  }, [themeConfig, mode])

  useEffect(() => {
    document.documentElement.setAttribute('data-calm-reading', lowFx ? 'true' : 'false')
  }, [lowFx])

  return (
    <SiteToastProvider>
      <ArcCursor />
      <LenisSmoothScroll />
      <SiteMusicPlayer config={profile?.musicConfig} defaultAutoplay={themeConfig?.soundDefaultEnabled === true} />
      <SiteOpeningLoader enabled={openingEnabled} />
      <BirthdayAtmosphere active={profile?.birthdayToday === true && !pathname.startsWith('/admin')} />
      {children}
    </SiteToastProvider>
  )
}

export default function Providers({ children, openingEnabled = true }: { children: ReactNode; openingEnabled?: boolean }) {
  return (
    <Provider store={store}>
      <ThemeConfigBridge openingEnabled={openingEnabled}>{children}</ThemeConfigBridge>
    </Provider>
  )
}
