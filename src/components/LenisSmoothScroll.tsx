'use client'

import { ReactElement, useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, registerGsapMotion, ScrollTrigger } from '@/lib/gsapMotion'
import { setActiveLenis } from '@/lib/smoothScroll'
import { useAppSelector } from '@/store/hooks'

/** Smooths wheel and touch scrolling while keeping Calm and reduced-motion modes native. */
export default function LenisSmoothScroll(): ReactElement | null {
  const enabled = useAppSelector((state) => state.content.profile?.themeConfig?.enableSmoothScroll !== false)

  useEffect(() => {
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const touchDevice = window.matchMedia('(pointer: coarse)').matches

    registerGsapMotion()
    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      syncTouch: touchDevice,
      syncTouchLerp: 0.08,
      touchInertiaExponent: 1.35,
      lerp: 0.085,
      wheelMultiplier: 0.86,
      anchors: { offset: -84, duration: 0.95 },
      respectReducedMotion: true,
    })
    const updateScrollTriggers = () => ScrollTrigger.update()
    const onTick = (time: number) => lenis.raf(time * 1000)

    setActiveLenis(lenis)
    lenis.on('scroll', updateScrollTriggers)
    gsap.ticker.add(onTick)

    return () => {
      gsap.ticker.remove(onTick)
      lenis.off('scroll', updateScrollTriggers)
      lenis.destroy()
      setActiveLenis(null)
    }
  }, [enabled])

  return null
}
