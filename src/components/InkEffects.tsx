'use client'

import { ReactNode, ReactElement, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

/** Short first-visit signature; page content is already rendered beneath it. */
export default function InkEffects({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname()
  const reducedMotion = useSafeReducedMotion()
  const [showOpening, setShowOpening] = useState(false)
  const [closing, setClosing] = useState(false)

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
    const startedAt = performance.now()
    const finish = () => {
      const wait = Math.max(0, 420 - (performance.now() - startedAt))
      window.clearTimeout(finishTimer)
      finishTimer = window.setTimeout(() => {
        setClosing(true)
        closeTimer = window.setTimeout(() => setShowOpening(false), 380)
      }, wait)
    }
    const maxWait = window.setTimeout(finish, 1500)
    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })
    return () => {
      window.clearTimeout(maxWait)
      window.clearTimeout(finishTimer)
      window.clearTimeout(closeTimer)
      window.removeEventListener('load', finish)
    }
  }, [pathname, reducedMotion])

  const skipOpening = () => {
    setClosing(true)
    window.setTimeout(() => setShowOpening(false), 200)
  }

  return <>
    {children}
    {showOpening && <div className={`way-opening${closing ? ' way-opening--closing' : ''}`} role="status" aria-label="Opening The Way portfolio">
      <div className="way-opening__grain" aria-hidden="true" />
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
