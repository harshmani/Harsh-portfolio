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

      // The slim chapter dividers drift across the viewport at a second depth.
      gsap.utils.toArray<HTMLElement>('main .anime-hud-divider').forEach((divider) => {
        gsap.fromTo(
          divider,
          { x: -24 },
          {
            x: 24,
            ease: 'none',
            scrollTrigger: {
              trigger: divider,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          },
        )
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
