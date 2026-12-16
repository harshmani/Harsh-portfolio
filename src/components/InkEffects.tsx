'use client'

import { ReactNode, ReactElement, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'

/** First-visit ink opening over server-rendered content, with load and timeout exits. */
export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reducedMotion = useSafeReducedMotion()
  const profile = useAppSelector((state) => state.content.profile)
  const themeConfig = profile?.themeConfig
  const [showOpening, setShowOpening] = useState(false)
  const [closing, setClosing] = useState(false)
  const [progress, setProgress] = useState(0)
  const skipTimer = useRef<number | null>(null)

  useEffect(() => {
    if (!showOpening || closing) return
    const startedAt = performance.now()
    const duration = Math.max(2500, Math.min(3500, themeConfig?.openingDurationMs ?? 3250))
    const interval = window.setInterval(() => {
      setProgress(Math.min(99, Math.floor(((performance.now() - startedAt) / duration) * 100)))
    }, 80)
    return () => window.clearInterval(interval)
  }, [showOpening, closing, themeConfig?.openingDurationMs])

  useEffect(() => {
    if (pathname !== '/' || themeConfig?.openingEnabled === false) return
    if (reducedMotion) {
      setShowOpening(false)
      return
    }
    let seen = false
    try { seen = sessionStorage.getItem('the-way-opening-seen') === '1' } catch { /* storage optional */ }
    if (seen) return

    setShowOpening(true)
    try { sessionStorage.setItem('the-way-opening-seen', '1') } catch { /* storage optional */ }

    let finishTimer = 0
    let closeTimer = 0
    let maxWait = 0
    const startedAt = performance.now()
    const finish = () => {
      window.clearTimeout(maxWait)
      const duration = Math.max(2500, Math.min(3500, themeConfig?.openingDurationMs ?? 3250))
      const wait = Math.max(0, duration - (performance.now() - startedAt))
      window.clearTimeout(finishTimer)
      finishTimer = window.setTimeout(() => {
        setClosing(true)
        closeTimer = window.setTimeout(() => setShowOpening(false), 520)
      }, wait)
    }
    maxWait = window.setTimeout(finish, 4000)
    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })
    return () => {
      window.clearTimeout(maxWait)
      window.clearTimeout(finishTimer)
      window.clearTimeout(closeTimer)
      if (skipTimer.current !== null) window.clearTimeout(skipTimer.current)
      window.removeEventListener('load', finish)
    }
  }, [pathname, reducedMotion, themeConfig?.openingEnabled, themeConfig?.openingDurationMs])

  const skipOpening = () => {
    setProgress(100)
    setClosing(true)
    if (skipTimer.current !== null) window.clearTimeout(skipTimer.current)
    skipTimer.current = window.setTimeout(() => setShowOpening(false), 520)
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
      <button className="way-opening__skip" type="button" onClick={skipOpening}>Skip opening</button>
    </div>}
  </>
}
