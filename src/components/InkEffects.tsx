'use client'

import { CSSProperties, ReactNode, ReactElement, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'

/** Full-page ink opening on each fresh document load, with load and timeout exits. */
export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reducedMotion = useSafeReducedMotion()
  const profile = useAppSelector((state) => state.content.profile)
  const contentStatus = useAppSelector((state) => state.content.status)
  const themeConfig = profile?.themeConfig
  const [showOpening, setShowOpening] = useState(false)
  const [closing, setClosing] = useState(false)
  const [progress, setProgress] = useState(0)
  const openingStartedAt = useRef<number | null>(null)
  const openingDeadline = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)
  const playedThisDocument = useRef(false)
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
    if (pathname !== '/' || playedThisDocument.current) return
    playedThisDocument.current = true
    if (themeConfig?.openingEnabled === false || reducedMotion) {
      setShowOpening(false)
      return
    }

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
      <span className="way-opening__splash" aria-hidden="true" />
      <span className="way-opening__ripple way-opening__ripple--one" aria-hidden="true" />
      <span className="way-opening__ripple way-opening__ripple--two" aria-hidden="true" />
      <svg className="way-opening__enso" viewBox="0 0 420 420" aria-hidden="true">
        <path pathLength="1000" d="M210 25 C315 24 393 104 391 207 C390 308 309 390 208 392 C103 394 24 310 27 208 C29 113 97 42 174 29 C220 21 264 37 299 64" />
      </svg>
      <svg className="way-opening__blade" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        <path d="M120 136 C248 131 367 139 518 133" />
      </svg>
      <svg className="way-opening__brush" viewBox="0 0 720 180" aria-hidden="true">
        <path d="M18 124 C135 32 254 147 366 79 S566 36 702 106" />
        <path d="M40 131 C167 58 254 155 382 89 S580 51 685 112" />
      </svg>
      <div className="way-opening__title">THE WAY</div>
      <div className="way-opening__subtitle">A Developer&apos;s Journey</div>
      <div className="way-opening__progress" aria-live="off">INKING THE PAGE // {closing ? 100 : progress}%</div>
      <div
        className="way-opening__progress-track"
        role="progressbar"
        aria-label="Preparing the portfolio"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={closing ? 100 : progress}
        style={{ '--opening-progress': `${closing ? 100 : progress}%` } as CSSProperties}
      >
        <span />
      </div>
      <span className="way-opening__seal" aria-hidden="true">道</span>
      <button className="way-opening__skip" type="button" onClick={skipOpening}>Skip opening</button>
    </div>}
  </>
}
