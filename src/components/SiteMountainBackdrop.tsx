'use client'

import { ReactElement, useEffect, useRef } from 'react'
import { useAppSelector } from '@/store/hooks'
import FloatingClouds from './FloatingClouds'

/**
 * Displays the Wren pen-and-ink mountain landscape softly in the fixed background
 * across the entire site with floating clouds and walkthrough zoom parallax.
 * As the visitor scrolls into the Footer, this background layer fades seamlessly
 * to opacity 0 so the full-resolution mountain renders on the Footer ONLY.
 */
export default function SiteMountainBackdrop(): ReactElement {
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const wrapRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLImageElement>(null)
  const isNight = mode === 'night'

  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = 0
      const wrap = wrapRef.current
      const media = mediaRef.current
      if (!wrap || !media) return

      const footer = document.querySelector('footer')
      const vh = window.innerHeight || 900
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))

      // Seamless fade-out as the footer enters view so the mountain shows on the footer ONLY
      let footerFade = 1
      if (footer) {
        const rect = footer.getBoundingClientRect()
        const startFade = vh * 1.1
        const endFade = vh * 0.42
        footerFade = Math.min(1, Math.max(0, (rect.top - endFade) / Math.max(1, startFade - endFade)))
      }

      const baseOpacity = isNight ? 0.24 : 0.28
      wrap.style.opacity = (baseOpacity * footerFade).toFixed(3)

      if (!lowFx) {
        const zoom = 1 + progress * 0.16
        const shiftY = -progress * 26
        media.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`
      } else {
        media.style.transform = 'none'
      }
    }

    const onScrollOrResize = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [isNight, lowFx])

  return (
    <div
      ref={wrapRef}
      className="site-mountain-bg pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ opacity: isNight ? 0.24 : 0.28 }}
      aria-hidden="true"
    >
      {/* Top paper fade mask so upper sky & editorial headings remain razor sharp */}
      <div
        className="absolute inset-0 z-20"
        style={{
          background:
            'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg) 52%, transparent) 28%, color-mix(in srgb, var(--bg) 14%, transparent) 58%, transparent 100%)',
        }}
      />

      <FloatingClouds variant="backdrop" />

      <img
        ref={mediaRef}
        src={isNight ? '/images/wren-mountain-dark.jpg' : '/images/wren-mountain-light.jpg'}
        alt=""
        className={`site-mountain-bg__img absolute inset-x-0 bottom-0 h-[80vh] min-h-[420px] w-full object-cover object-bottom will-change-transform ${
          isNight ? 'mountain-ink-dark' : 'mountain-ink-light'
        }`}
      />
    </div>
  )
}
