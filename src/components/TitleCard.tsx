'use client'

import { ReactElement, useRef } from 'react'
import { Sparkles } from 'lucide-react'
import { gsap, registerGsapMotion, SplitText, useGSAP } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'

interface TitleCardProps {
  eyebrow?: string
  title: string
  kicker?: string
  className?: string
}

export default function TitleCard({
  eyebrow,
  title,
  kicker,
  className = 'mb-6 sm:mb-8',
}: TitleCardProps): ReactElement {
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const heading = root?.querySelector('h2')
      if (!root || !heading || lowFx) return

      registerGsapMotion()
      const compact = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
      if (!compact) {
        gsap.fromTo(
          root,
          { y: 10 },
          {
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      let split: SplitText | undefined
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top 90%', once: true },
      })

      if (compact) {
        timeline.fromTo(
          heading,
          { y: 12, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.44,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
        )
      } else {
        split = new SplitText(heading, { type: 'words,lines', mask: 'lines', aria: 'auto' })
        timeline.from(split.words, {
          yPercent: 105,
          autoAlpha: 0,
          duration: 0.72,
          stagger: 0.038,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        })
      }
      timeline.from(
        root.querySelectorAll('[data-title-detail]'),
        {
          autoAlpha: 0,
          y: 10,
          duration: 0.46,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
        },
        '-=0.38',
      )
      const accentBar = root.querySelector('[data-title-bar]')
      if (accentBar) {
        timeline.fromTo(
          accentBar,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform' },
          '-=0.35',
        )
      }

      return () => {
        split?.revert()
      }
    },
    { scope: rootRef, dependencies: [lowFx, title], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef} className={className}>
      {eyebrow ? (
        <div className="mb-2 sm:mb-2.5 flex items-center gap-2" data-title-detail>
          <div className="anime-badge max-w-full">
            <Sparkles size={11} className="text-[var(--accent)] shrink-0" />
            <span className="truncate">{eyebrow}</span>
          </div>
        </div>
      ) : null}
      <h2 className="font-display text-xl min-[400px]:text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight leading-[1.15] text-[var(--text)]">
        {title}
      </h2>
      {kicker ? (
        <p data-title-detail className="mt-2 sm:mt-2.5 max-w-2xl text-xs sm:text-sm lg:text-[0.95rem] leading-relaxed text-[var(--text-secondary)]">
          {kicker}
        </p>
      ) : null}
      <div
        data-title-detail
        data-title-bar
        className="mt-3 h-[2px] w-14 bg-gradient-to-r from-[var(--accent)] via-[var(--secondary)] to-transparent rounded-full"
      />
    </div>
  )
}
