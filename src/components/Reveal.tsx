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
      if (parallaxRef.current) {
        gsap.fromTo(
          parallaxRef.current,
          { y: 10 },
          {
            y: -10,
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
          y: 22,
          scale: 0.982,
          filter: 'blur(4px)',
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          delay: Math.min(delay, 0.28),
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity,visibility',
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
          { scale: 1.05, filter: 'saturate(.88)' },
          {
            scale: 1,
            filter: 'saturate(1)',
            duration: 0.85,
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

      // Text inside each card arrives in a gentle cascade.
      const copy = element.querySelectorAll<HTMLElement>(
        '.reveal-parallax-layer h3, .reveal-parallax-layer p',
      )
      if (copy.length) {
        gsap.fromTo(
          copy,
          { y: 8, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            stagger: 0.04,
            delay: Math.min(delay, 0.28) + 0.14,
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
    <div ref={elementRef} className={`min-w-0 ${className}`} style={style}>
      <div ref={parallaxRef} className="reveal-parallax-layer min-w-0">
        {children}
      </div>
    </div>
  )
}
