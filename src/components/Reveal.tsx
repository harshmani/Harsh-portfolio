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
          y: 38,
          scale: 0.975,
          clipPath: 'inset(0 0 58% 0 round 20px)',
          filter: 'blur(7px)',
        },
        {
          autoAlpha: 1,
          y: 0,
          clipPath: 'inset(0 0 0% 0 round 0px)',
          filter: 'blur(0px)',
          duration: 1.05,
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
