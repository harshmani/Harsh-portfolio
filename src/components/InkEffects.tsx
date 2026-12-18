'use client'

import { ReactNode, ReactElement, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'

/** First-visit ink opening over server-rendered content, with load and timeout exits. */
export default function InkEffects({
  children,
  initialOpeningEnabled = true,
}: { children: ReactNode; initialOpeningEnabled?: boolean }): ReactElement {
  const pathname = usePathname()
  const reducedMotion = useSafeReducedMotion()
  const profile = useAppSelector((state) => state.content.profile)
  const contentStatus = useAppSelector((state) => state.content.status)
  const themeConfig = profile?.themeConfig
  const [showOpening, setShowOpening] = useState(() => pathname === '/' && initialOpeningEnabled)
  const [closing, setClosing] = useState(false)
  const [progress, setProgress] = useState(0)
  const openingStartedAt = useRef<number | null>(null)
  const openingDeadline = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)
  const duration = Math.max(2500, Math.min(3500, themeConfig?.openingDurationMs ?? 3250))

  useEffect(() => {
    if (!showOpening || closing) return
    const startedAt = performance.now()
    const interval = window.setInterval(() => {
      setProgress(Math.min(99, Math.floor(((performance.now() - startedAt) / duration) * 100)))
    }, 80)
    return () => window.clearInterval(interval)
  }, [showOpening, closing, duration])

  useEffect(() => {
    if (pathname !== '/') return
    if (themeConfig?.openingEnabled === false || reducedMotion) {
      setShowOpening(false)
      return
    }
    // The user asked to see the completed opening before the portfolio on each
    // fresh home-page load, so do not persist a "seen" flag across reloads.
    setShowOpening(true)
    openingStartedAt.current = performance.now()
    openingDeadline.current = openingStartedAt.current + 3480
  }, [pathname, reducedMotion, themeConfig?.openingEnabled])

  useEffect(() => {
    if (!showOpening || closing) return
    const startedAt = openingStartedAt.current ?? performance.now()
    const deadline = openingDeadline.current ?? startedAt + 4000
    openingStartedAt.current = startedAt
    openingDeadline.current = deadline
    let finishTimer = 0
    let maxWait = 0
    const finish = () => {
      const wait = Math.max(0, duration - (performance.now() - startedAt))
      window.clearTimeout(finishTimer)
      finishTimer = window.setTimeout(() => {
        setProgress(100)
        setClosing(true)
      }, wait)
    }
    const pageReady = () => document.readyState === 'complete'
    const contentReady = () => contentStatus === 'succeeded' || contentStatus === 'failed'
    const checkReady = () => {
      if (pageReady() && contentReady()) finish()
    }

    // Keep the already-rendered portfolio under the opening while the main
    // document assets and its content request settle. A hard cap prevents a
    // slow API or asset from trapping visitors behind the overlay.
    maxWait = window.setTimeout(() => {
      setProgress(100)
      setClosing(true)
    }, Math.max(0, deadline - performance.now()))
    if (pageReady()) checkReady()
    else window.addEventListener('load', checkReady)
    return () => {
      window.clearTimeout(maxWait)
      window.clearTimeout(finishTimer)
      window.removeEventListener('load', checkReady)
    }
  }, [showOpening, closing, contentStatus, duration])

  useEffect(() => {
    if (!closing) return
    closeTimer.current = window.setTimeout(() => setShowOpening(false), 520)
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    }
  }, [closing])

  const skipOpening = () => {
    setProgress(100)
    setClosing(true)
  }

  return <>
    {children}
    {showOpening && <div className={`way-opening${closing ? ' way-opening--closing' : ''}`} role="status" aria-label="Opening The Way portfolio">
      <div className="way-opening__grain" aria-hidden="true" />
      <div className="way-opening__art" aria-hidden="true">
        <picture className="way-opening__art-picture">
          <source media="(max-width: 767px)" srcSet={themeConfig?.heroArtworkMobileUrl || '/art/ronin-hero-mobile.webp'} />
          <Image
            src={themeConfig?.heroArtworkUrl || '/art/ronin-hero.webp'}
            alt=""
            fill
            priority
            sizes="100vw"
            className="way-opening__art-image"
          />
        </picture>
      </div>
      <span className="way-opening__particle way-opening__particle--one" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--two" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--three" aria-hidden="true" />
      <span className="way-opening__drop" aria-hidden="true" />
      <span className="way-opening__ink-bloom" aria-hidden="true" />
      <span className="way-opening__splash" aria-hidden="true" />
      <span className="way-opening__drop-splash way-opening__drop-splash--left" aria-hidden="true" />
      <span className="way-opening__drop-splash way-opening__drop-splash--right" aria-hidden="true" />
      <span className="way-opening__drop-ring way-opening__drop-ring--one" aria-hidden="true" />
      <span className="way-opening__drop-ring way-opening__drop-ring--two" aria-hidden="true" />
      <svg className="way-opening__blade" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        <path d="M120 136 C248 131 367 139 518 133" />
      </svg>
      <svg className="way-opening__brush" viewBox="0 0 720 180" aria-hidden="true">
        <path d="M18 124 C135 32 254 147 366 79 S566 36 702 106" />
        <path d="M40 131 C167 58 254 155 382 89 S580 51 685 112" />
      </svg>
      <div className="way-opening__title">THE WAY</div>
      <div className="way-opening__subtitle">A Developer&apos;s Journey</div>
      <div className="way-opening__progress" aria-live="polite">INKING THE PAGE // {closing ? 100 : progress}%</div>
      <span className="way-opening__seal" aria-hidden="true">道</span>
      <button className="way-opening__skip" type="button" onClick={skipOpening} aria-label="Skip intro and enter the portfolio">Skip intro</button>
    </div>}
  </>
}
