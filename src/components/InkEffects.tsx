'use client'

import { ReactNode, ReactElement, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

/** First-visit ink opening over server-rendered content, with load and timeout exits. */
export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reducedMotion = useSafeReducedMotion()
  const [showOpening, setShowOpening] = useState(false)
  const [closing, setClosing] = useState(false)
  const skipTimer = useRef<number | null>(null)

  useEffect(() => {
    if (pathname !== '/') return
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
      const wait = Math.max(0, 3250 - (performance.now() - startedAt))
      window.clearTimeout(finishTimer)
      finishTimer = window.setTimeout(() => {
        setClosing(true)
        closeTimer = window.setTimeout(() => setShowOpening(false), 520)
      }, wait)
    }
    maxWait = window.setTimeout(finish, 4200)
    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })
    return () => {
      window.clearTimeout(maxWait)
      window.clearTimeout(finishTimer)
      window.clearTimeout(closeTimer)
      if (skipTimer.current !== null) window.clearTimeout(skipTimer.current)
      window.removeEventListener('load', finish)
    }
  }, [pathname, reducedMotion])

  const skipOpening = () => {
    setClosing(true)
    if (skipTimer.current !== null) window.clearTimeout(skipTimer.current)
    skipTimer.current = window.setTimeout(() => setShowOpening(false), 520)
  }

  return <>
    {children}
    {showOpening && <div className={`way-opening${closing ? ' way-opening--closing' : ''}`} role="status" aria-label="Opening The Way portfolio">
      <div className="way-opening__grain" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--one" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--two" aria-hidden="true" />
      <span className="way-opening__particle way-opening__particle--three" aria-hidden="true" />
      <span className="way-opening__drop" aria-hidden="true" />
      <span className="way-opening__splash" aria-hidden="true" />
      <svg className="way-opening__landscape" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path className="way-opening__ridge way-opening__ridge--far" d="M0 370 140 262 220 302 356 185 442 234 604 110 690 171 840 96 942 168 1112 82 1216 163 1340 97 1440 155V560H0Z" />
        <path className="way-opening__ridge way-opening__ridge--near" d="M0 430 160 347 305 385 492 269 638 338 792 239 930 315 1110 218 1258 300 1440 230V560H0Z" />
        <path className="way-opening__mist way-opening__mist--back" d="M-30 378c175-58 310 35 492-4s296-80 508-28 312 23 510-26v116H-30Z" />
        <path className="way-opening__mist way-opening__mist--front" d="M-20 453c174-38 301 28 484-2s287-42 472-5 320 4 524-27v92H-20Z" />
      </svg>
      <svg className="way-opening__brush" viewBox="0 0 720 180" aria-hidden="true">
        <path d="M18 124 C135 32 254 147 366 79 S566 36 702 106" />
        <path d="M40 131 C167 58 254 155 382 89 S580 51 685 112" />
      </svg>
      <div className="way-opening__title">THE WAY</div>
      <div className="way-opening__subtitle">A Developer&apos;s Journey</div>
      <span className="way-opening__seal" aria-hidden="true">道</span>
      <button className="way-opening__skip" type="button" onClick={skipOpening}>Skip opening</button>
    </div>}
  </>
}
