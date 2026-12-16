'use client'

import dynamic from 'next/dynamic'
import { ReactNode, useEffect } from 'react'
import { Provider } from 'react-redux'
import { SiteToastProvider } from '@/components/SiteToast'
import { hydrateAuth } from '@/store/features/authSlice'
import { applyFxDefaults, hydrateTheme, setThemeSchedule } from '@/store/features/themeSlice'
import { fetchContent } from '@/store/features/contentSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { store } from '@/store/store'
import LenisSmoothScroll from '@/components/LenisSmoothScroll'
import SiteMusicPlayer from '@/components/SiteMusicPlayer'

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
])

function isCustomHex(hex?: string): hex is string {
  return Boolean(hex && typeof hex === 'string' && hex.startsWith('#') && !DEFAULT_PALETTE_HEX.has(hex.trim().toLowerCase()))
}

function ThemeConfigBridge({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch()
  const profile = useAppSelector((s) => s.content.profile)
  const contentStatus = useAppSelector((s) => s.content.status)
  const mode = useAppSelector((s) => s.theme.mode)
  const themeConfig = profile?.themeConfig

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
    root.setAttribute('data-aurora', themeConfig.enableAurora === false ? 'off' : 'on')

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
    }

    clearInlineThemeVars()

    // Dark paper mode preserves luminous white ink; custom ink accents only apply on white paper.
    if (mode !== 'daybreak') return

    if (isCustomHex(themeConfig.auroraColor)) {
      root.style.setProperty('--aurora-glow', hexToRgba(themeConfig.auroraColor, 0.12))
    }
    if (isCustomHex(themeConfig.cursorColor)) root.style.setProperty('--cursor-color', themeConfig.cursorColor)
    if (isCustomHex(themeConfig.cursorHoverColor)) root.style.setProperty('--cursor-hover-color', themeConfig.cursorHoverColor)
    if (isCustomHex(themeConfig.accentColor)) {
      root.style.setProperty('--accent', themeConfig.accentColor)
      root.style.setProperty('--accent-soft', hexToRgba(themeConfig.accentColor, 0.12))
      root.style.setProperty('--accent-glow', hexToRgba(themeConfig.accentColor, 0.30))
    }
    if (isCustomHex(themeConfig.secondaryColor)) {
      root.style.setProperty('--secondary', themeConfig.secondaryColor)
      root.style.setProperty('--secondary-soft', hexToRgba(themeConfig.secondaryColor, 0.12))
    }
    if (isCustomHex(themeConfig.tertiaryColor)) {
      root.style.setProperty('--tertiary', themeConfig.tertiaryColor)
      root.style.setProperty('--tertiary-soft', hexToRgba(themeConfig.tertiaryColor, 0.12))
    }
  }, [themeConfig, mode])

  return (
    <SiteToastProvider>
      <ArcCursor />
      <LenisSmoothScroll />
      <SiteMusicPlayer config={profile?.musicConfig} />
      {children}
    </SiteToastProvider>
  )
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeConfigBridge>{children}</ThemeConfigBridge>
    </Provider>
  )
}
