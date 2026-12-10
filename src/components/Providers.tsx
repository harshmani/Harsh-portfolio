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

function ThemeConfigBridge({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch()
  const profile = useAppSelector((s) => s.content.profile)
  const contentStatus = useAppSelector((s) => s.content.status)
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
    root.setAttribute('data-aurora', themeConfig.enableAurora === false ? 'off' : 'on')
    if (themeConfig.auroraColor) {
      root.style.setProperty('--aurora-glow', hexToRgba(themeConfig.auroraColor, 0.18))
    }
    if (themeConfig.cursorColor) root.style.setProperty('--cursor-color', themeConfig.cursorColor)
    if (themeConfig.cursorHoverColor) root.style.setProperty('--cursor-hover-color', themeConfig.cursorHoverColor)
    if (themeConfig.accentColor) {
      root.style.setProperty('--accent', themeConfig.accentColor)
      root.style.setProperty('--accent-soft', hexToRgba(themeConfig.accentColor, 0.15))
      root.style.setProperty('--accent-glow', hexToRgba(themeConfig.accentColor, 0.35))
    }
    if (themeConfig.secondaryColor) {
      root.style.setProperty('--secondary', themeConfig.secondaryColor)
      root.style.setProperty('--secondary-soft', hexToRgba(themeConfig.secondaryColor, 0.15))
    }
    if (themeConfig.tertiaryColor) {
      root.style.setProperty('--tertiary', themeConfig.tertiaryColor)
      root.style.setProperty('--tertiary-soft', hexToRgba(themeConfig.tertiaryColor, 0.15))
    }
  }, [themeConfig])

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
