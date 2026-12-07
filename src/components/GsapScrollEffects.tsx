'use client'

import { useEffect, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useAppSelector } from '@/store/hooks'

gsap.registerPlugin(ScrollTrigger, SplitText)

const useSafeLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/** Adds scroll-linked section motion, reveals, and number counters. */
export default function GsapScrollEffects() {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useSafeLayoutEffect(() => {
    const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Redux is hydrated from the saved Calm / Low-FX preference. Reading
    // localStorage again here can leave the animation gate out of sync with
    // the visible toggle, so use that single source of truth.
    if (systemReducedMotion) return

    const calmMotion = lowFx
    const revealDuration = calmMotion ? 0.42 : 0.9
    const imageInteractionCleanups: Array<() => void> = []
    const splitTextInstances: Array<ReturnType<typeof SplitText.create>> = []
    const canInteractWithImages =
      !calmMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const context = gsap.context(() => {
      gsap.fromTo(
        '[data-gsap-hero]',
        { autoAlpha: 0, y: 24, scale: 0.985 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: calmMotion ? 0.45 : 0.95,
          delay: 0.12,
          stagger: 0.16,
          ease: 'power3.out',
        },
      )

      gsap.utils.toArray<HTMLElement>('.portfolio-section').forEach((section) => {
        const isMobile = window.matchMedia('(max-width: 640px)').matches
        const parallaxDistance = calmMotion
          ? isMobile ? 18 : 28
          : isMobile ? 46 : 92
        gsap.fromTo(
          section,
          { '--section-parallax': `${-parallaxDistance}px` },
          {
            '--section-parallax': `${parallaxDistance}px`,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: calmMotion ? 1.6 : 1,
            },
          },
        )

        // Keep the pinned horizontal project gallery stable while the other
        // full-screen sections gently come into focus and pass the viewport.
        if (section.id === 'projects') return

        gsap.fromTo(
          section,
          {
            scale: calmMotion ? 0.99 : 0.965,
            autoAlpha: calmMotion ? 0.97 : 0.88,
            transformOrigin: 'center center',
          },
          {
            scale: 1,
            autoAlpha: 1,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'top 16%',
              scrub: calmMotion ? 1.7 : 1,
            },
          },
        )
        gsap.fromTo(
          section,
          { scale: 1, autoAlpha: 1 },
          {
            scale: calmMotion ? 1 : 0.985,
            autoAlpha: calmMotion ? 1 : 0.92,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: section,
              start: 'bottom 82%',
              end: 'bottom top',
              scrub: calmMotion ? 1.7 : 1,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-zoom]').forEach((heading) => {
        const section = heading.closest<HTMLElement>('.portfolio-section')
        if (!section) return

        gsap.fromTo(
          heading,
          {
            scale: calmMotion ? 0.98 : 0.92,
            autoAlpha: calmMotion ? 0.92 : 0.78,
            transformOrigin: 'left center',
          },
          {
            scale: calmMotion ? 1 : 1.045,
            autoAlpha: 1,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              end: 'top 38%',
              scrub: calmMotion ? 1.8 : 1,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-split]').forEach((element) => {
        const characterReveal = element.dataset.gsapSplit === 'chars'
        const splitText = SplitText.create(element, {
          type: characterReveal ? 'chars,lines' : 'words,lines',
          mask: 'lines',
          autoSplit: true,
          aria: 'auto',
          onSplit: (split) => {
            const units = characterReveal ? split.chars : split.words
            const isParagraph = element.tagName === 'P'
            return gsap.from(units, {
              yPercent: characterReveal ? 115 : 75,
              autoAlpha: 0,
              duration: calmMotion ? 0.32 : characterReveal ? 0.78 : isParagraph ? 0.54 : 0.68,
              stagger: calmMotion ? 0.008 : characterReveal ? 0.028 : isParagraph ? 0.018 : 0.045,
              ease: 'power3.out',
              ...(characterReveal
                ? { delay: 0.16 }
                : {
                    scrollTrigger: {
                      trigger: element,
                      start: 'top 88%',
                      once: true,
                    },
                  }),
            })
          },
        })
        splitTextInstances.push(splitText)
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-counter]').forEach((counter) => {
        const original = counter.textContent?.trim() || ''
        const match = original.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
        if (!match) return

        const [, prefix, rawNumber, suffix] = match
        const target = Number(rawNumber.replaceAll(',', ''))
        const decimals = rawNumber.split('.')[1]?.length || 0
        if (!Number.isFinite(target)) return

        const value = { current: 0 }
        gsap.to(value, {
          current: target,
          duration: calmMotion ? 0.55 : 1.25,
          ease: 'power2.out',
          onUpdate: () => {
            const formatted = value.current.toFixed(decimals)
            counter.textContent = `${prefix}${formatted}${suffix}`
          },
          scrollTrigger: { trigger: counter, start: 'top 90%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-content]').forEach((content) => {
        const delay = Number(content.dataset.gsapDelay || 0)
        gsap.fromTo(
          content,
          {
            autoAlpha: 0.82,
            y: 0,
            clipPath: 'polygon(0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0)',
          },
          {
            autoAlpha: 1,
            y: 0,
            clipPath: 'polygon(0 0, 100% 0, 100% 22%, 100% 48%, 100% 76%, 100% 100%, 72% 100%, 45% 100%, 18% 100%, 0 100%)',
            duration: revealDuration,
            delay,
            ease: 'power2.inOut',
            immediateRender: false,
            scrollTrigger: {
              trigger: content,
              start: 'top 94%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-image]').forEach((image) => {
        gsap.fromTo(
          image,
          {
            clipPath: 'polygon(0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0, 0 0)',
            scale: 1.045,
          },
          {
            clipPath: 'polygon(0 0, 100% 0, 100% 24%, 100% 50%, 100% 78%, 100% 100%, 70% 100%, 42% 100%, 16% 100%, 0 100%)',
            scale: 1,
            duration: revealDuration,
            ease: 'power3.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: image,
              start: 'top 94%',
              once: true,
            },
          },
        )

        if (calmMotion) return
        gsap.fromTo(
          image,
          { yPercent: window.matchMedia('(max-width: 640px)').matches ? 1.5 : 3 },
          {
            yPercent: window.matchMedia('(max-width: 640px)').matches ? -1.5 : -3,
            ease: 'none',
            scrollTrigger: {
              trigger: image,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )

        if (canInteractWithImages) {
          gsap.set(image, { transformPerspective: 900, transformOrigin: 'center' })
          const rotateXTo = gsap.quickTo(image, 'rotationX', { duration: 0.42, ease: 'power2.out' })
          const rotateYTo = gsap.quickTo(image, 'rotationY', { duration: 0.42, ease: 'power2.out' })
          const onPointerMove = (event: PointerEvent) => {
            const bounds = image.getBoundingClientRect()
            const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width))
            const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height))
            image.style.setProperty('--pointer-x', `${x * 100}%`)
            image.style.setProperty('--pointer-y', `${y * 100}%`)
            image.dataset.pointerActive = 'true'
            rotateXTo((0.5 - y) * 2.2)
            rotateYTo((x - 0.5) * 2.2)
          }
          const onPointerLeave = () => {
            rotateXTo(0)
            rotateYTo(0)
            delete image.dataset.pointerActive
          }

          image.addEventListener('pointermove', onPointerMove, { passive: true })
          image.addEventListener('pointerleave', onPointerLeave, { passive: true })
          imageInteractionCleanups.push(() => {
            image.removeEventListener('pointermove', onPointerMove)
            image.removeEventListener('pointerleave', onPointerLeave)
            image.style.removeProperty('--pointer-x')
            image.style.removeProperty('--pointer-y')
            delete image.dataset.pointerActive
          })
        }
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-rule]').forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0.25, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: revealDuration,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: { trigger: rule, start: 'top 92%', once: true },
          },
        )
      })
    })

    return () => {
      imageInteractionCleanups.forEach((cleanup) => cleanup())
      splitTextInstances.forEach((splitText) => splitText.revert())
      context.revert()
    }
  }, [lowFx])

  return null
}
