'use client'

import { CSSProperties, ReactElement, ReactNode, useEffect, useRef } from 'react'
import { gsap, registerGsapMotion } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
}

export default function Reveal({
  children,
  className = '',
  delay = 0,
  style,
}: RevealProps): ReactElement {
  const elementRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    const element = elementRef.current
    if (!element || lowFx) return

    registerGsapMotion()
    const context = gsap.context(() => {
      const depth = gsap.utils.clamp(14, 36, 16 + delay * 72)
      // Cycle through three restrained mask styles so repeated cards feel
      // choreographed instead of every block entering with the same motion.
      const revealStyle = Math.abs(Math.round(delay * 100)) % 3
      const masks = [
        ['circle(0% at 50% 48%)', 'circle(150% at 50% 48%)'],
        [
          'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)',
          'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        ],
        ['inset(0 48% 0 48% round 20px)', 'inset(0 0% 0 0% round 0px)'],
      ] as const
      const [maskFrom, maskTo] = masks[revealStyle]

      if (parallaxRef.current) {
        gsap.fromTo(
          parallaxRef.current,
          { y: depth },
          {
            y: -depth,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      gsap.fromTo(
        element,
        {
          autoAlpha: 0,
          y: 24,
          scale: revealStyle === 1 ? 0.985 : 1,
          clipPath: maskFrom,
          filter: 'blur(5px)',
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          clipPath: maskTo,
          filter: 'blur(0px)',
          duration: 1.12,
          delay: Math.min(delay, 0.3),
          ease: 'power3.out',
          clearProps: 'clipPath,filter,transform,opacity,visibility',
          scrollTrigger: {
            trigger: element,
            start: 'top 92%',
            once: true,
          },
        },
      )

      // Let project and skill artwork settle into focus while its card enters.
      const images = element.querySelectorAll<HTMLElement>('img, video')
      if (images.length) {
        gsap.fromTo(
          images,
          { scale: 1.08, filter: 'saturate(.82)' },
          {
            scale: 1,
            filter: 'saturate(1)',
            duration: 0.9,
            ease: 'power2.out',
            clearProps: 'transform,filter',
            scrollTrigger: {
              trigger: element,
              start: 'top 92%',
              once: true,
            },
          },
        )
      }

      // Text inside each card arrives in a short cascade after the mask starts.
      const copy = element.querySelectorAll<HTMLElement>(
        '.reveal-parallax-layer h3, .reveal-parallax-layer p',
      )
      if (copy.length) {
        gsap.fromTo(
          copy,
          { y: 10, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            stagger: 0.045,
            delay: Math.min(delay, 0.3) + 0.18,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: element,
              start: 'top 92%',
              once: true,
            },
          },
        )
      }
    }, element)

    return () => context.revert()
  }, [delay, lowFx])

  return (
    <div ref={elementRef} className={className} style={style}>
      <div ref={parallaxRef} className="reveal-parallax-layer">
        {children}
      </div>
    </div>
  )
}
