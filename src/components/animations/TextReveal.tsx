'use client'

import { ReactElement, useRef } from 'react'
import { SplitText } from '@/lib/gsapMotion'
import { ANIMATION_CONFIG } from '@/lib/animationConfig'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

interface TextRevealProps {
  text: string
  className?: string
  as?: 'p' | 'h2' | 'h3' | 'div'
  mode?: 'lines' | 'words'
}

/** Word-by-word or line-by-line GSAP SplitText reveal on scroll. */
export default function TextReveal({
  text,
  className = '',
  as = 'p',
  mode = 'lines',
}: TextRevealProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null)

  useScrollAnimation(
    ref,
    ({ gsap }) => {
      const el = ref.current
      if (!el) return
      const split = new SplitText(el, {
        type: mode === 'words' ? 'words,lines' : 'lines',
        mask: 'lines',
        aria: 'auto',
      })
      const targets = mode === 'words' ? split.words : split.lines
      gsap.from(targets, {
        yPercent: 105,
        autoAlpha: 0,
        duration: ANIMATION_CONFIG.duration.base,
        stagger: mode === 'words' ? 0.025 : 0.075,
        ease: ANIMATION_CONFIG.ease.entrance,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: el,
          start: ANIMATION_CONFIG.scrollTrigger.start,
          once: true,
        },
      })
      return () => {
        split.revert()
      }
    },
    [text, mode],
  )

  const Tag = as
  return (
    <Tag ref={ref as React.RefObject<never>} className={className}>
      {text}
    </Tag>
  )
}
