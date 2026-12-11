'use client'

import { ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'

/** Shared ScrollTrigger choreography powered by @gsap/react (GPU-composited only). */
export default function PortfolioScrollEffects(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useGSAP(
    () => {
      if (lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      registerGsapMotion()

      // Section chapter zoom: each chapter comes forward at the reading point,
      // then eases back as it leaves. The project rail is handled separately
      // because its desktop viewport is pinned by its own ScrollTrigger.
      const chapterMedia = gsap.matchMedia()
      chapterMedia.add(
        {
          desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          compact: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          if (!context.conditions?.desktop && !context.conditions?.compact) return
          const range = context.conditions.desktop ? 0.035 : 0.012
          const opacity = context.conditions.desktop ? 0.84 : 0.94

          gsap.utils.toArray<HTMLElement>('main .portfolio-section').forEach((section) => {
            if (section.id === 'projects') return
            const chapter = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            })
            chapter
              .fromTo(
                section,
                { scale: 1 - range, autoAlpha: opacity, transformOrigin: 'center center' },
                { scale: 1, autoAlpha: 1, duration: 0.48, ease: 'none' },
              )
              .to(section, { scale: 1 - range, autoAlpha: opacity, duration: 0.52, ease: 'none' })
          })

          if (context.conditions.desktop) {
            const nodes = gsap.utils.toArray<HTMLElement>('main .cosmic-map-node')
            nodes.forEach((node, index) => {
              gsap.fromTo(
                node,
                {
                  transformPerspective: 900,
                  rotationY: index % 2 === 0 ? -9 : 9,
                  z: -18,
                },
                {
                  rotationY: 0,
                  z: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: node,
                    start: 'top 92%',
                    end: 'top 58%',
                    scrub: 0.65,
                    invalidateOnRefresh: true,
                  },
                },
              )
            })
          }
        },
      )

      // 1. Chapter dividers expand cleanly from center when entering the viewport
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
              duration: 0.6,
              ease: 'expo.out',
              clearProps: 'transform,opacity,visibility',
            },
          )
        }
        if (center) {
          tl.fromTo(
            center,
            { scale: 0.96, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 0.4,
              ease: 'expo.out',
              clearProps: 'transform,opacity,visibility',
            },
            '-=0.45',
          )
        }
      })

      // 2. Search bars, filter bars, and interactive skill map panels glide in on scroll
      gsap.utils.toArray<HTMLElement>('main [data-scroll-bar]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: bar, start: 'top 90%', once: true },
          },
        )
      })

      // 3. Interactive skill map pipeline nodes stagger in sequentially
      const skillMapNodes = gsap.utils.toArray<HTMLElement>('main .cosmic-map-node')
      if (skillMapNodes.length) {
        gsap.fromTo(
          skillMapNodes,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: skillMapNodes[0],
              start: 'top 90%',
              once: true,
            },
          },
        )
      }

      // 4. Experience timeline node pop-ins. The progress beam itself is
      // scroll-position driven in Experience so it also works in Calm mode.
      gsap.utils.toArray<HTMLElement>('main [data-experience-dot]').forEach((dot) => {
        gsap.fromTo(
          dot,
          { y: 16, autoAlpha: 0 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: dot, start: 'top 88%', once: true },
          },
        )
      })

      // 5. Scroll-triggered stagger for chapter cards with gallery unveil pacing
      const animatedCards = gsap.utils.toArray<HTMLElement>('main [data-scroll-card]')
      animatedCards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            delay: (idx % 3) * 0.05,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: card, start: 'top 92%', once: true },
          },
        )
      })

      return () => chapterMedia.revert()
    },
    { dependencies: [lowFx], revertOnUpdate: true },
  )

  return null
}
