'use client'

import { ReactElement, useEffect } from 'react'
import { useAppSelector } from '@/store/hooks'
import { gsap, registerGsapMotion } from '@/lib/gsapMotion'

/** One shared ScrollTrigger pass for the ambient depth behind each portfolio section. */
export default function PortfolioScrollEffects(): ReactElement | null {
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    if (lowFx) return

    registerGsapMotion()
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('main .portfolio-section').forEach((section) => {
        gsap.fromTo(
          section,
          { '--section-parallax': '-24px' },
          {
            '--section-parallax': '24px',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          },
        )
      })
    })

    return () => context.revert()
  }, [lowFx])

  return null
}
