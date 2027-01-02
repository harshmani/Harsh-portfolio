'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { useAppSelector } from '@/store/hooks'
import { THEME_PRESETS } from '@/lib/themePresets'

const OPENING_SESSION_KEY = 'the-way-opening-seen'

/** Covers the already-rendered page while the critical page assets settle. */
export default function SiteOpeningLoader({ enabled = true }: { enabled?: boolean }) {
  const pathname = usePathname()
  const profile = useAppSelector((state) => state.content.profile)
  const contentStatus = useAppSelector((state) => state.content.status)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const preset = useAppSelector((state) => state.theme.preset)
  const profileRef = useRef(profile)
  const contentStatusRef = useRef(contentStatus)
  profileRef.current = profile
  contentStatusRef.current = contentStatus
  const [visible, setVisible] = useState(() => pathname === '/' && enabled)
  const [phase, setPhase] = useState<'loading' | 'drop' | 'reveal'>('loading')
  const [progress, setProgress] = useState(14)
  const activePreset = THEME_PRESETS[preset] || THEME_PRESETS['sumi-e']
  const sealChar = activePreset.sealMark || '道'
  const skipIntro = () => {
    try { sessionStorage.setItem(OPENING_SESSION_KEY, '1') } catch { /* Storage may be unavailable. */ }
    setProgress(100)
    setVisible(false)
  }

  useEffect(() => {
    if (!visible) return
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') skipIntro()
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [visible])

  useEffect(() => {
    if (pathname !== '/') {
      setVisible(false)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!enabled || profileRef.current?.themeConfig?.openingEnabled === false || reducedMotion || lowFx) {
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
    const startedAt = performance.now()
    const minimumDuration = Math.max(1000, Math.min(1800, profileRef.current?.themeConfig?.openingDurationMs ?? 1400))
    const fallbackAt = startedAt + 8000
    let disposed = false
    let finished = false
    const finishTimers: number[] = []
    const finish = () => {
      if (disposed || finished) return
      finished = true
      try { sessionStorage.setItem(OPENING_SESSION_KEY, '1') } catch { /* Storage may be unavailable. */ }
      setProgress(100)
      finishTimers.push(window.setTimeout(() => {
        setPhase('drop')
        finishTimers.push(window.setTimeout(() => {
          setPhase('reveal')
          finishTimers.push(window.setTimeout(() => {
            setVisible(false)
          }, 1100))
        }, 1100))
      }, 120))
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
    }
  }, [pathname, enabled, lowFx])

  if (!visible) return null

  if (phase === 'reveal') {
    return (
      <div className="way-ink-reveal" aria-hidden="true">
        <svg viewBox="0 0 1000 700" preserveAspectRatio="none">
          <defs>
            <filter id="way-reveal-edge" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="5" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <mask id="way-reveal-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700">
              <rect width="1000" height="700" fill="white" />
              <circle className="way-ink-reveal__bloom" cx="500" cy="350" r="900" fill="black" filter="url(#way-reveal-edge)" />
              <g fill="black" filter="url(#way-reveal-edge)">
                <circle className="way-ink-reveal__satellite" cx="365" cy="290" r="180" />
                <circle className="way-ink-reveal__satellite way-ink-reveal__satellite--two" cx="665" cy="390" r="210" />
                <circle className="way-ink-reveal__satellite way-ink-reveal__satellite--three" cx="470" cy="510" r="150" />
              </g>
            </mask>
          </defs>
          <rect width="1000" height="700" fill="var(--bg)" mask="url(#way-reveal-mask)" />
          <g className="way-ink-reveal__edge">
            <circle cx="500" cy="350" r="900" fill="none" stroke="var(--manga-ink)" strokeWidth="9" filter="url(#way-reveal-edge)" />
            <g fill="var(--manga-ink)" filter="url(#way-reveal-edge)">
              <circle cx="499" cy="-559" r="8" />
              <circle cx="1412" cy="350" r="10" />
              <circle cx="500" cy="1264" r="7" />
              <circle cx="-418" cy="350" r="9" />
            </g>
          </g>
        </svg>
      </div>
    )
  }

  if (phase === 'drop') {
    return (
      <div className="way-opening way-opening--drop">
        <div className="way-opening__grid" aria-hidden="true" />
        <div className="way-opening__grain" aria-hidden="true" />
        <svg className="way-opening__real-drop" viewBox="0 0 40 64" aria-hidden="true">
          <defs>
            <radialGradient id="drop-body" cx="32%" cy="70%" r="72%">
              <stop offset="0%" stopColor="#77736b" />
              <stop offset="24%" stopColor="#34322e" />
              <stop offset="62%" stopColor="#11110f" />
              <stop offset="100%" stopColor="#050505" />
            </radialGradient>
            <linearGradient id="drop-shine" x2="0" y2="1">
              <stop stopColor="#fff" stopOpacity=".7" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M20 2 C18 17 3 29 3 43 C3 55 10 62 20 62 C31 62 37 54 37 43 C37 29 23 17 20 2Z" fill="url(#drop-body)" />
          <path d="M12 31 C8 38 7 44 10 49 C9 41 13 35 16 29Z" fill="url(#drop-shine)" />
        </svg>
        <svg className="way-opening__ink-bloom" viewBox="0 0 240 240" aria-hidden="true">
          <defs>
            <filter id="opening-ink-edge" x="-25%" y="-25%" width="150%" height="150%">
              <feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="8" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="19" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <radialGradient id="opening-ink-wash">
              <stop offset="0%" stopColor="var(--manga-ink)" stopOpacity=".95" />
              <stop offset="62%" stopColor="var(--manga-ink)" stopOpacity=".76" />
              <stop offset="88%" stopColor="var(--manga-ink)" stopOpacity=".32" />
              <stop offset="100%" stopColor="var(--manga-ink)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="120" r="96" fill="url(#opening-ink-wash)" filter="url(#opening-ink-edge)" />
        </svg>
        <span className="way-opening__final-ripple way-opening__final-ripple--one" />
        <span className="way-opening__final-ripple way-opening__final-ripple--two" />
        <svg className="way-opening__final-brush" viewBox="0 0 1000 180" preserveAspectRatio="none">
          <path d="M24 91 C172 74 275 105 401 87 S653 73 972 93" />
          <path d="M70 98 C234 87 338 102 491 91 S731 84 930 100" />
        </svg>
        <button type="button" className="way-opening__skip" onClick={skipIntro}>Skip intro</button>
      </div>
    )
  }

  return (
    <div className="way-opening" role="status" aria-live="polite" aria-label={`Loading portfolio, ${progress}%`}>
      <div className="way-opening__grid" aria-hidden="true" />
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
        <div className="way-opening__art-veil" />
      </div>

      <div className="way-opening__stage">
        <div className="way-opening__drip-scene" aria-hidden="true">
          <span className="way-opening__drip-drop" />
          <span className="way-opening__drip-wave" />
          <span className="way-opening__drip-wave way-opening__drip-wave--second" />
        </div>
        <div className="way-opening__kicker-row">
          <span className="way-opening__seal" lang="ja" aria-hidden="true">{sealChar}</span>
          <span className="way-opening__edition">{activePreset.shortName.toUpperCase()} EDITION // FOLIO 00</span>
        </div>

        <div className="way-opening__title">THE WAY</div>

        <svg className="way-opening__brush" viewBox="0 0 900 90" aria-hidden="true">
          <path d="M16 48 C210 26 430 62 884 36" />
          <path d="M40 58 C295 40 555 56 840 44" />
        </svg>

        <div className="way-opening__subtitle">A Developer&apos;s Journey</div>

        <div className="way-opening__progress">
          <span>{progress === 100 ? 'FOLIO READY' : 'PREPARING ARCHIVE'}</span>
          <span>{progress}%</span>
        </div>
        <div className="way-opening__progress-track" role="progressbar" aria-label="Portfolio loading" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <button type="button" className="way-opening__skip" onClick={skipIntro}>
        Skip intro
      </button>
    </div>
  )
}
