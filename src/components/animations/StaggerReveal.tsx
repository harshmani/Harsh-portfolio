'use client'

import { ReactElement, ReactNode, useRef } from 'react'
import { ANIMATION_CONFIG } from '@/lib/animationConfig'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

interface StaggerRevealProps {
  children: ReactNode
  className?: string
  selector?: string
  stagger?: number
}

/** Staggers matching direct children or selector items cleanly when scrolled into view. */
export default function StaggerReveal({
  children,
  className = '',
  selector = '[data-stagger-item]',
  stagger = ANIMATION_CONFIG.stagger.base,
}: StaggerRevealProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null)

  useScrollAnimation(
    containerRef,
    ({ gsap }) => {
      const root = containerRef.current
      if (!root) return
      const targets = root.querySelectorAll<HTMLElement>(selector)
      const items = targets.length ? targets : (Array.from(root.children) as HTMLElement[])
      if (!items.length) return

      gsap.fromTo(
        items,
        { autoAlpha: 0, y: 18, scale: 0.98 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: ANIMATION_CONFIG.duration.base,
          stagger,
          ease: ANIMATION_CONFIG.ease.entrance,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: root,
            start: ANIMATION_CONFIG.scrollTrigger.start,
            once: true,
          },
        },
      )
    },
    [selector, stagger],
  )

  return (
    <div ref={containerRef} className={`min-w-0 ${className}`}>
      {children}
    </div>
  )
}
