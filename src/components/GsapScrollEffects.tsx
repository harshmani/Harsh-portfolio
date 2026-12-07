'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAppSelector } from '@/store/hooks'

gsap.registerPlugin(ScrollTrigger)

/** Adds scroll-linked section motion, reveals, and number counters. */
export default function GsapScrollEffects() {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    if (lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const context = gsap.context(() => {
      gsap.fromTo(
        '[data-gsap-hero]',
        { autoAlpha: 0, y: 24, scale: 0.985 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
          delay: 0.12,
          stagger: 0.16,
          ease: 'power3.out',
        },
      )

      gsap.utils.toArray<HTMLElement>('.portfolio-section').forEach((section) => {
        gsap.fromTo(
          section,
          { '--section-parallax': '-72px' },
          {
            '--section-parallax': '72px',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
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
          duration: 1.25,
          ease: 'power2.out',
          onUpdate: () => {
            const formatted = value.current.toFixed(decimals)
            counter.textContent = `${prefix}${formatted}${suffix}`
          },
          scrollTrigger: { trigger: counter, start: 'top 90%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-content]').forEach((content, index) => {
        gsap.fromTo(
          content,
          { clipPath: 'inset(0 0 10% 0 round 16px)' },
          {
            clipPath: 'inset(0 0 0% 0 round 0px)',
            duration: 0.72,
            delay: (index % 4) * 0.045,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: content,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-image]').forEach((image) => {
        gsap.fromTo(
          image,
          { clipPath: 'inset(8% 5% 8% 5% round 20px)', scale: 1.035 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 12px)',
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: image,
              start: 'top 88%',
              once: true,
            },
          },
        )

        gsap.fromTo(
          image,
          { yPercent: 3 },
          {
            yPercent: -3,
            ease: 'none',
            scrollTrigger: {
              trigger: image,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-heading]').forEach((heading) => {
        gsap.fromTo(
          heading,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.8,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: heading,
              start: 'top 90%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-rule]').forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0.25, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.7,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: { trigger: rule, start: 'top 92%', once: true },
          },
        )
      })
    })

    return () => context.revert()
  }, [lowFx])

  return null
}
