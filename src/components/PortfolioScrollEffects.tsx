'use client'

import { ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'
import { canRunPortfolioMotion } from '@/lib/motionPreference'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

/** Shared ScrollTrigger walkthrough zoom & ink-stroke reveal choreography (GPU-composited only). */
export default function PortfolioScrollEffects(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const themeConfig = useAppSelector((state) => state.content.profile?.themeConfig)
  const reducedMotion = useSafeReducedMotion()

  useGSAP(
    () => {
      if (!canRunPortfolioMotion(lowFx) || reducedMotion) return

      registerGsapMotion()

      const handleButtonPointer = (event: PointerEvent) => {
        if (event.pointerType === 'touch' || !window.matchMedia('(pointer: fine)').matches) return
        const target = event.target instanceof Element
          ? event.target.closest<HTMLElement>('.framer-btn-primary, .framer-btn-secondary')
          : null
        if (!target) return
        const bounds = target.getBoundingClientRect()
        if (!bounds.width || !bounds.height) return
        target.style.setProperty('--ink-hover-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`)
        target.style.setProperty('--ink-hover-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`)
      }
      document.addEventListener('pointermove', handleButtonPointer, { passive: true })

      const isCompact = window.matchMedia('(max-width: 767px)').matches
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches
      const enableParallax = themeConfig?.enableParallax !== false
      const enableChapterWipes = themeConfig?.enableChapterWipes !== false

      // 1. Walkthrough Camera Zoom: inner .walkthrough-stage glides forward into focal depth
      // without mutating outer .portfolio-section bounding box dimensions.
      const stages = gsap.utils.toArray<HTMLElement>('main .portfolio-section .walkthrough-stage')
      if (enableParallax) stages.forEach((stage) => {
        const section = stage.closest<HTMLElement>('.portfolio-section')
        if (!section) return
        if (section.id === 'hero') {
          gsap.fromTo(
            stage,
            { scale: 1, y: 0, rotationX: 0, transformPerspective: 1200, autoAlpha: 1 },
            {
              scale: isDesktop ? 0.975 : 0.99,
              y: isDesktop ? 28 : 12,
              rotationX: isDesktop ? 1.2 : 0.4,
              autoAlpha: 0.72,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.75,
                invalidateOnRefresh: true,
              },
            },
          )
          return
        }

        const enterScale = isDesktop ? 0.91 : isCompact ? 0.97 : 0.94
        const exitScale = isDesktop ? 1.045 : isCompact ? 1.015 : 1.025
        const shiftY = isDesktop ? 28 : isCompact ? 10 : 18
        const fade = isDesktop ? 0.72 : 0.9
        gsap.fromTo(
          stage,
          {
            scale: enterScale,
            y: shiftY,
            rotationX: isDesktop ? 2.8 : isCompact ? 1 : 1.8,
            transformPerspective: 1200,
            autoAlpha: fade,
          },
          {
            keyframes: [
              { scale: 1, y: 0, rotationX: 0, autoAlpha: 1, duration: 0.42 },
              { scale: 1, y: 0, rotationX: 0, autoAlpha: 1, duration: 0.18 },
              {
                scale: exitScale,
                y: -shiftY * 0.7,
                rotationX: isDesktop ? -2.2 : isCompact ? -0.7 : -1.4,
                autoAlpha: fade + 0.1,
                duration: 0.4,
              },
            ],
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // 2. Watercolor & Wash backdrop aura deepens at chapter center
      const paperSections = gsap.utils.toArray<HTMLElement>('main .portfolio-section')
      if (enableParallax) paperSections.forEach((section) => {
        gsap.fromTo(
          section,
          { '--chapter-aura-opacity': 0.28 },
          {
            '--chapter-aura-opacity': 0.85,
            duration: isCompact ? 0.6 : 0.9,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 78%', once: true },
          },
        )
        gsap.fromTo(
          section,
          {
            '--manga-frame-opacity': 0.28,
            '--manga-frame-scale': isCompact ? 0.99 : 0.975,
          },
          {
            '--manga-frame-opacity': 1,
            '--manga-frame-scale': 1,
            duration: isCompact ? 0.6 : 0.82,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 82%', once: true },
          },
        )
      })

      // 3. Pen-and-Ink SVG Line Draw animations ([data-ink-draw])
      gsap.utils.toArray<SVGGeometryElement>('svg [data-ink-draw]').forEach((path) => {
        if (typeof path.getTotalLength !== 'function') return
        const length = path.getTotalLength()
        if (!Number.isFinite(length) || length <= 0) return
        const existingDash = path.getAttribute('stroke-dasharray')
        if (existingDash) return
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: isCompact ? 0.9 : 1.35,
          ease: 'power2.out',
          clearProps: 'strokeDasharray,strokeDashoffset',
          scrollTrigger: {
            trigger: path.closest('section, footer, .hero-stage') || path,
            start: 'top 86%',
            once: true,
          },
        })
      })

      // 4. Footer Line-and-Wash Panorama Walkthrough Zoom
      const panorama = document.querySelector<HTMLElement>('.footer-panorama-zoom')
      if (panorama && enableParallax) {
        gsap.fromTo(
          panorama,
          {
            scale: isDesktop ? 1.1 : 1.04,
            y: isCompact ? 8 : 18,
            clipPath: 'inset(0 0 100% 0)',
          },
          {
            scale: 1,
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            ease: 'none',
            scrollTrigger: {
              trigger: panorama.closest('footer') || panorama,
              start: 'top bottom',
              end: 'top 18%',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      // 5. Chapter dividers expand cleanly from center when entering the viewport
      gsap.utils.toArray<HTMLElement>('main .anime-hud-divider').forEach((divider) => {
        const lines = divider.querySelectorAll<HTMLElement>('.anime-hud-divider__line')
        const center = divider.querySelector<HTMLElement>('.anime-hud-divider__center')
        const bladeStroke = divider.querySelector<HTMLElement>('.chapter-sword-stroke')
        if (bladeStroke && enableChapterWipes) {
          gsap.fromTo(
            bladeStroke,
            { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0 },
            {
              clipPath: 'inset(0 0% 0 0)',
              autoAlpha: 0.42,
              duration: 0.5,
              ease: 'expo.inOut',
              clearProps: 'clipPath,opacity,visibility',
              scrollTrigger: { trigger: divider, start: 'top 92%', once: true },
            },
          )
        }
        if (lines.length) {
          gsap.fromTo(
            lines,
            { scaleX: 0.1, autoAlpha: 0 },
            {
              scaleX: 1,
              autoAlpha: 1,
              duration: 0.6,
              ease: 'expo.out',
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: { trigger: divider, start: 'top 92%', once: true },
            },
          )
        }
        if (center) {
          gsap.fromTo(
            center,
            { scale: 0.96, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 0.4,
              ease: 'expo.out',
              delay: 0.12,
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: { trigger: divider, start: 'top 92%', once: true },
            },
          )
        }
      })

      // Vermilion chapter seals land like stamped ink as their panels arrive.
      gsap.utils.toArray<HTMLElement>('main .manga-chapter-number, main .manga-open-stamp').forEach((seal) => {
        gsap.fromTo(
          seal,
          { scale: 1.4, rotation: -5, autoAlpha: 0 },
          {
            scale: 1,
            rotation: 0,
            autoAlpha: 1,
            duration: 0.35,
            ease: 'back.out(2)',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: seal, start: 'top 90%', once: true },
          },
        )
      })

      // 6. Search bars, filter bars, and interactive skill map panels glide in on scroll
      gsap.utils.toArray<HTMLElement>('main [data-scroll-bar]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { autoAlpha: 0, y: isCompact ? 14 : 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: isCompact ? 0.48 : 0.6,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: bar, start: 'top 90%', once: true },
          },
        )
      })

      // 7. Interactive skill map pipeline nodes stagger in sequentially
      const skillMapNodes = gsap.utils.toArray<HTMLElement>('main .cosmic-map-node')
      if (skillMapNodes.length) {
        gsap.fromTo(
          skillMapNodes,
          {
            autoAlpha: 0,
            y: isCompact ? 12 : 20,
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: isCompact ? 0.45 : 0.65,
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

      // 8. Experience timeline node pop-ins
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

      // 9. Scroll-triggered stagger for chapter cards with gallery unveil pacing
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

      // Manga panel reveal: each existing card is uncovered like a printed panel,
      // using a horizontal ink-mask wipe without changing its layout dimensions.
      gsap.utils.toArray<HTMLElement>('main .framer-card-3d').forEach((card, index) => {
        const directions = [
          'inset(0 100% 0 0)',
          'inset(100% 0 0 0)',
          'inset(0 0 0 100%)',
          'inset(0 0 100% 0)',
        ]
        gsap.fromTo(
          card,
          {
            clipPath: directions[index % directions.length],
            rotation: isDesktop ? (index % 2 ? -0.7 : 0.7) : 0,
            scale: isDesktop ? 0.985 : 1,
          },
          {
            clipPath: 'inset(0 0% 0 0)',
            rotation: 0,
            scale: 1,
            duration: isCompact ? 0.58 : 0.78,
            ease: 'power2.inOut',
            clearProps: 'clipPath,rotation,scale',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          },
        )
      })

      // Ink-print image reveal: artwork panels unmask horizontally as they enter view.
      gsap.utils.toArray<HTMLElement>('main .manga-project-cover').forEach((cover, index) => {
        gsap.fromTo(cover, {
          clipPath: index % 2 ? 'inset(0 0 0 12%)' : 'inset(0 12% 0 0)',
        }, {
          clipPath: 'inset(0 0 0 0)',
          duration: isCompact ? 0.5 : 0.75,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: cover, start: 'top 94%', once: true },
        })
      })

      // This uses clip-path only, leaving image transforms and pointer parallax untouched.
      gsap.utils.toArray<HTMLImageElement>('main img[data-manga-art="true"]')
        .filter((image) => !image.closest('.manga-project-cover'))
        .forEach((image, index) => {
        const directions = [
          'inset(0 100% 0 0)',
          'inset(100% 0 0 0)',
          'inset(0 0 0 100%)',
          'inset(0 0 100% 0)',
        ]
        gsap.fromTo(
          image,
          {
            clipPath: directions[index % directions.length],
          },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: isCompact ? 0.58 : 0.82,
            ease: 'power2.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: image,
              start: 'top 90%',
              once: true,
            },
          },
        )
        })

      return () => document.removeEventListener('pointermove', handleButtonPointer)
    },
    { dependencies: [lowFx, reducedMotion, themeConfig?.enableParallax, themeConfig?.enableChapterWipes], revertOnUpdate: true },
  )

  return null
}
