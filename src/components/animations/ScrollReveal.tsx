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

/**
 * Lumen-inspired smooth gallery reveal using GPU-only transforms and clip-path curtain
 * unveils (no expensive CSS blur filters during scroll).
 */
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
      const compact = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches

      if (parallaxRef.current && !compact) {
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

      const images = element.querySelectorAll<HTMLElement>('img, video')
      const copy = element.querySelectorAll<HTMLElement>(
        '.reveal-parallax-layer h3, .reveal-parallax-layer p',
      )
      const reveal = gsap.timeline({
        delay: Math.min(delay, 0.24),
        scrollTrigger: { trigger: element, start: 'top 92%', once: true },
      })

      reveal.fromTo(
        element,
        { autoAlpha: 0, y: compact ? 12 : 26, scale: compact ? 1 : 0.982 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: compact ? 0.42 : ANIMATION_CONFIG.duration.reveal,
          ease: ANIMATION_CONFIG.ease.entrance,
          clearProps: 'transform,opacity,visibility',
        },
      )

      // Desktop image curtains and copy share the card's one ScrollTrigger.
      if (!compact && images.length) {
        reveal.fromTo(
          images,
          { clipPath: 'inset(12% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.8,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'clipPath',
          },
          '-=0.55',
        )
      }
      if (!compact && copy.length) {
        reveal.fromTo(
          copy,
          { y: 8, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.42,
            stagger: ANIMATION_CONFIG.stagger.tight,
            ease: ANIMATION_CONFIG.ease.subtle,
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.48',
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
