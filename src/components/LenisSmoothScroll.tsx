'use client'

import { ReactElement, useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, registerGsapMotion, ScrollTrigger } from '@/lib/gsapMotion'
import { setActiveLenis } from '@/lib/smoothScroll'
import { useAppSelector } from '@/store/hooks'

/** Keeps desktop wheel scrolling fluid while leaving mobile/touch scrolling 100% native. */
export default function LenisSmoothScroll(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    if (lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    registerGsapMotion()
    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.1,
      wheelMultiplier: 0.9,
      anchors: { offset: -84, duration: 1.05 },
      respectReducedMotion: true,
    })
    const updateScrollTriggers = () => ScrollTrigger.update()
    const onTick = (time: number) => lenis.raf(time * 1000)

    setActiveLenis(lenis)
    lenis.on('scroll', updateScrollTriggers)
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(onTick)
      lenis.off('scroll', updateScrollTriggers)
      lenis.destroy()
      setActiveLenis(null)
    }
  }, [lowFx])

  return null
}
