'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useAppSelector } from '@/store/hooks'

const OPENING_SESSION_KEY = 'the-way-opening-seen'

/** Covers the already-rendered page while the critical page assets settle. */
export default function SiteOpeningLoader({ enabled = true }: { enabled?: boolean }) {
  const pathname = usePathname()
  const profile = useAppSelector((state) => state.content.profile)
  const contentStatus = useAppSelector((state) => state.content.status)
  const profileRef = useRef(profile)
  const contentStatusRef = useRef(contentStatus)
  const bodyOverflowRef = useRef('')
  profileRef.current = profile
  contentStatusRef.current = contentStatus
  const restoreScroll = () => { document.body.style.overflow = bodyOverflowRef.current }
  const [visible, setVisible] = useState(() => pathname === '/' && enabled)
  const [phase, setPhase] = useState<'loading' | 'transition' | 'drop' | 'reveal'>('loading')
  const [progress, setProgress] = useState(8)

  useEffect(() => {
    if (pathname !== '/') {
      setVisible(false)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!enabled || profileRef.current?.themeConfig?.openingEnabled === false || reducedMotion) {
      setVisible(false)
      return
    }
    try {
      if (sessionStorage.getItem(OPENING_SESSION_KEY)) {
        setVisible(false)
        return
      }
    } catch {
      // Continue without session storage when browser privacy settings block it.
    }

    setVisible(true)
    setPhase('loading')
    bodyOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const startedAt = performance.now()
    const minimumDuration = Math.max(2500, Math.min(5000, profileRef.current?.themeConfig?.openingDurationMs ?? 3250))
    const fallbackAt = startedAt + 12000
    let disposed = false
    let finished = false
    const finishTimers: number[] = []
    const finish = () => {
      if (disposed || finished) return
      finished = true
      try { sessionStorage.setItem(OPENING_SESSION_KEY, '1') } catch { /* Storage may be unavailable. */ }
      setProgress(100)
      setPhase('transition')
      finishTimers.push(window.setTimeout(() => {
        setPhase('drop')
        finishTimers.push(window.setTimeout(() => {
          setPhase('reveal')
          finishTimers.push(window.setTimeout(() => {
            setVisible(false)
            restoreScroll()
          }, 650))
        }, 1650))
      }, 520))
    }

    const criticalAssetsReady = async () => {
      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
      }
      setProgress(48)
      await document.fonts?.ready
      setProgress(68)
      const heroImage = document.querySelector<HTMLImageElement>('[data-hero-artwork]')
      if (heroImage && !heroImage.complete) {
        await new Promise<void>((resolve) => {
          heroImage.addEventListener('load', () => resolve(), { once: true })
          heroImage.addEventListener('error', () => resolve(), { once: true })
        })
      }
      if (heroImage?.complete && heroImage.naturalWidth > 0) {
        try { await heroImage.decode() } catch { /* A failed decode should not trap the intro. */ }
      }
      setProgress(88)
      return true
    }

    let assetsReady = false
    void criticalAssetsReady().then(() => { assetsReady = true })
    const checkReady = window.setInterval(() => {
      const status = contentStatusRef.current
      const contentReady = status === 'succeeded' || status === 'failed'
      if (assetsReady && contentReady) setProgress(96)
      if ((assetsReady && contentReady && performance.now() - startedAt >= minimumDuration) || performance.now() >= fallbackAt) {
        window.clearInterval(checkReady)
        finish()
      }
    }, 100)

    return () => {
      disposed = true
      window.clearInterval(checkReady)
      finishTimers.forEach(window.clearTimeout)
      restoreScroll()
    }
  }, [pathname, enabled])

  if (!visible) return null

  if (phase === 'drop' || phase === 'reveal') {
    return (
      <div className={`way-opening way-opening--drop${phase === 'reveal' ? ' way-opening--reveal' : ''}`} aria-hidden="true">
        <div className="way-opening__grain" />
        <span className="way-opening__final-drop" />
        <span className="way-opening__final-bloom" />
        <span className="way-opening__final-ripple way-opening__final-ripple--one" />
        <span className="way-opening__final-ripple way-opening__final-ripple--two" />
        <svg className="way-opening__final-brush" viewBox="0 0 1000 180" preserveAspectRatio="none">
          <path d="M24 91 C172 74 275 105 401 87 S653 73 972 93" />
          <path d="M70 98 C234 87 338 102 491 91 S731 84 930 100" />
        </svg>
        <span className="way-opening__final-splash way-opening__final-splash--one" />
        <span className="way-opening__final-splash way-opening__final-splash--two" />
        <span className="way-opening__final-splash way-opening__final-splash--three" />
      </div>
    )
  }

  return (
    <div className={`way-opening${phase === 'transition' ? ' way-opening--closing' : ''}`} role="status" aria-live="polite" aria-label={`Loading portfolio, ${progress}%`}>
      <div className="way-opening__grain" aria-hidden="true" />
      <div className="way-opening__art" aria-hidden="true">
        <Image
          src={profile?.themeConfig?.heroArtworkUrl || '/art/ronin-hero.webp'}
          alt=""
          fill
          priority
          sizes="100vw"
          className="way-opening__art-image"
        />
      </div>
      <svg className="way-opening__brush" viewBox="0 0 900 160" aria-hidden="true">
        <path d="M28 82 C220 64 408 98 875 76" />
        <path d="M45 88 C300 74 560 93 835 81" />
      </svg>
      <svg className="way-opening__landscape" viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden="true">
        <path className="way-opening__ridge way-opening__ridge--far" d="M0 430 170 310 300 385 490 250 630 365 810 205 990 380 1160 270 1440 430V620H0Z" />
        <path className="way-opening__ridge way-opening__ridge--near" d="M0 510 210 410 390 480 590 350 790 470 1000 335 1190 470 1440 360V620H0Z" />
      </svg>
      <span className="way-opening__particle way-opening__particle--one" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--two" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--three" aria-hidden="true" />
      <span className="way-opening__seal" lang="ja" aria-hidden="true">道</span>
      <div className="way-opening__title">THE WAY</div>
      <div className="way-opening__subtitle">A Developer&apos;s Journey</div>
      <div className="way-opening__progress">Preparing the portfolio · {progress}%</div>
      <button type="button" className="way-opening__skip" onClick={() => { try { sessionStorage.setItem(OPENING_SESSION_KEY, '1') } catch { /* Storage may be unavailable. */ } setProgress(100); setVisible(false); restoreScroll() }}>
        Skip intro
      </button>
    </div>
  )
}
