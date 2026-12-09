'use client'

import { ReactElement, useEffect } from 'react'
import { useAppSelector } from '@/store/hooks'
import { gsap, registerGsapMotion } from '@/lib/gsapMotion'

/** One shared ScrollTrigger pass for the ambient depth behind each portfolio section. */
export default function PortfolioScrollEffects(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    if (lowFx) return

    registerGsapMotion()
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('main .portfolio-section').forEach((section) => {
        gsap.fromTo(
          section,
          { '--section-parallax': '-38px' },
          {
            '--section-parallax': '38px',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // Expand chapter dividers smoothly from center when entering the viewport.
      gsap.utils.toArray<HTMLElement>('main .anime-hud-divider').forEach((divider) => {
        const lines = divider.querySelectorAll<HTMLElement>('.anime-hud-divider__line')
        const center = divider.querySelector<HTMLElement>('.anime-hud-divider__center')
        const tl = gsap.timeline({
          scrollTrigger: { trigger: divider, start: 'top 92%', once: true },
        })
        if (lines.length) {
          tl.fromTo(
            lines,
            { scaleX: 0.1, autoAlpha: 0 },
            { scaleX: 1, autoAlpha: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
          )
        }
        if (center) {
          tl.fromTo(
            center,
            { scale: 0.9, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.4)', clearProps: 'transform,opacity,visibility' },
            '-=0.45',
          )
        }
      })

      const experienceTrack = document.querySelector<HTMLElement>('[data-experience-track]')
      const experienceProgress = document.querySelector<HTMLElement>('[data-experience-progress]')
      if (experienceTrack && experienceProgress) {
        gsap.fromTo(
          experienceProgress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: experienceTrack,
              start: 'top 68%',
              end: 'bottom 62%',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      const footer = document.querySelector<HTMLElement>('footer')
      const footerItems = footer?.querySelectorAll<HTMLElement>('a, button')
      if (footer && footerItems?.length) {
        gsap.fromTo(
          footerItems,
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.56,
            stagger: 0.055,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: footer, start: 'top 92%', once: true },
          },
        )
      }
    })

    return () => context.revert()
  }, [lowFx])

  return null
}
