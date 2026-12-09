'use client'

import { CSSProperties, ReactElement, ReactNode, useRef } from 'react'
import { ANIMATION_CONFIG } from '@/lib/animationConfig'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

interface ScrollRevealProps {
  children: ReactNode
  delay?: number
  className?: string
  style?: CSSProperties
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  style,
}: ScrollRevealProps): ReactElement {
  const elementRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)

  useScrollAnimation(
    elementRef,
    ({ gsap }) => {
      const element = elementRef.current
      if (!element) return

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
          duration: ANIMATION_CONFIG.duration.reveal,
          delay: Math.min(delay, 0.28),
          ease: ANIMATION_CONFIG.ease.entrance,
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
            duration: ANIMATION_CONFIG.duration.reveal,
            ease: ANIMATION_CONFIG.ease.subtle,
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
            stagger: ANIMATION_CONFIG.stagger.tight,
            delay: Math.min(delay, 0.28) + 0.14,
            ease: ANIMATION_CONFIG.ease.subtle,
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
    [delay],
  )

  return (
    <div ref={elementRef} className={`min-w-0 ${className}`} style={style}>
      <div ref={parallaxRef} className="reveal-parallax-layer min-w-0">
        {children}
      </div>
    </div>
  )
}
