'use client'

import { ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'

/** Shared ScrollTrigger choreography powered by @gsap/react across every portfolio section. */
export default function PortfolioScrollEffects(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useGSAP(
    () => {
      if (lowFx) return

      registerGsapMotion()

      // 1. Ambient radial glow parallax behind every portfolio section
      gsap.utils.toArray<HTMLElement>('main .portfolio-section').forEach((section) => {
        gsap.fromTo(
          section,
          { '--section-parallax': '-36px' },
          {
            '--section-parallax': '36px',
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

      // 2. Chapter dividers expand cleanly from center when entering the viewport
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
            {
              scaleX: 1,
              autoAlpha: 1,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility',
            },
          )
        }
        if (center) {
          tl.fromTo(
            center,
            { scale: 0.9, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 0.45,
              ease: 'back.out(1.4)',
              clearProps: 'transform,opacity,visibility',
            },
            '-=0.45',
          )
        }
      })

      // 3. Search bars, filter bars, and interactive skill map panels glide in on scroll
      gsap.utils.toArray<HTMLElement>('main [data-scroll-bar]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { autoAlpha: 0, y: 18, scale: 0.985 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.62,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: bar, start: 'top 90%', once: true },
          },
        )
      })

      // 4. Interactive skill map pipeline nodes stagger in sequentially
      const skillMapNodes = gsap.utils.toArray<HTMLElement>('main .cosmic-map-node')
      if (skillMapNodes.length) {
        gsap.fromTo(
          skillMapNodes,
          { autoAlpha: 0, y: 12, scale: 0.94 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'back.out(1.3)',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: skillMapNodes[0],
              start: 'top 90%',
              once: true,
            },
          },
        )
      }

      // 5. Experience vertical progress beam + timeline node pop-ins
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

      gsap.utils.toArray<HTMLElement>('main [data-experience-dot]').forEach((dot) => {
        gsap.fromTo(
          dot,
          { scale: 0, autoAlpha: 0 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.48,
            ease: 'back.out(1.7)',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: dot, start: 'top 88%', once: true },
          },
        )
      })

      // 6. Scroll-triggered stagger for anime cards, chapter cards, and novel cards
      const animatedCards = gsap.utils.toArray<HTMLElement>('main [data-scroll-card]')
      animatedCards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { autoAlpha: 0, y: 24, scale: 0.975 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.68,
            delay: (idx % 3) * 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: card, start: 'top 92%', once: true },
          },
        )
      })

      // 7. Footer links & status reveal
      const footer = document.querySelector<HTMLElement>('footer')
      const footerItems = footer?.querySelectorAll<HTMLElement>('a, button, p')
      if (footer && footerItems?.length) {
        gsap.fromTo(
          footerItems,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.52,
            stagger: 0.045,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: footer, start: 'top 94%', once: true },
          },
        )
      }
    },
    { dependencies: [lowFx], revertOnUpdate: true },
  )

  return null
}
