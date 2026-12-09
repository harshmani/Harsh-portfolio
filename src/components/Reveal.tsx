'use client'

import { CSSProperties, ReactElement, ReactNode, useRef } from 'react'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'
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

  useGSAP(
    () => {
      const element = elementRef.current
      if (!element || lowFx) return

      registerGsapMotion()
      if (parallaxRef.current) {
        gsap.fromTo(
          parallaxRef.current,
          { y: 12 },
          {
            y: -12,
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
          y: 26,
          scale: 0.974,
          rotateX: 4,
          transformPerspective: 1000,
          filter: 'blur(4px)',
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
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

      const images = element.querySelectorAll<HTMLElement>('img, video')
      if (images.length) {
        gsap.fromTo(
          images,
          { scale: 1.06, filter: 'saturate(.86)' },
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
            duration: 0.52,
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
    },
    { scope: elementRef, dependencies: [delay, lowFx], revertOnUpdate: true },
  )

  return (
    <div ref={elementRef} className={`min-w-0 ${className}`} style={style}>
      <div ref={parallaxRef} className="reveal-parallax-layer min-w-0">
        {children}
      </div>
    </div>
  )
}
