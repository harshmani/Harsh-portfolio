'use client'

import { ReactElement, useRef } from 'react'
import { Feather } from 'lucide-react'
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
      const titleTrigger = () => ({ trigger: root, start: 'top 90%', once: true })

      if (compact) {
        gsap.fromTo(
          heading,
          { y: 12, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.44,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: titleTrigger(),
          },
        )
      } else {
        split = new SplitText(heading, { type: 'words,lines', mask: 'lines', aria: 'auto' })
        gsap.from(split.words, {
          yPercent: 105,
          autoAlpha: 0,
          duration: 0.72,
          stagger: 0.038,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: titleTrigger(),
        })
      }
      const details = root.querySelectorAll<HTMLElement>('[data-title-detail]:not([data-title-bar])')
      if (details.length) {
        gsap.from(
          details,
          {
            autoAlpha: 0,
            y: 10,
            duration: 0.46,
            delay: 0.1,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: titleTrigger(),
          },
        )
      }
      const accentBar = root.querySelector('[data-title-bar]')
      if (accentBar) {
        gsap.fromTo(
          accentBar,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.55,
            delay: 0.16,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: titleTrigger(),
          },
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
            <Feather size={11} className="text-[var(--accent)] shrink-0" />
            <span className="truncate">{eyebrow}</span>
          </div>
        </div>
      ) : null}
      <h2 className="font-display text-2xl min-[400px]:text-[1.7rem] sm:text-3xl lg:text-[2.45rem] font-semibold tracking-tight leading-[1.12] text-[var(--text)]">
        {title}
      </h2>
      {kicker ? (
        <p data-title-detail className="mt-2 sm:mt-2.5 max-w-2xl text-xs sm:text-sm lg:text-[0.95rem] leading-relaxed text-[var(--text-secondary)]">
          {kicker}
        </p>
      ) : null}

      {/* Hand-drawn pen-and-ink line + watercolor wash underline */}
      <div
        data-title-detail
        data-title-bar
        className="relative mt-3.5 h-3 w-36 overflow-visible"
        aria-hidden="true"
      >
        <div
          className="absolute left-0 top-1 h-2 w-28 rounded-full blur-[5px] opacity-65"
          style={{ background: 'linear-gradient(90deg, var(--wash-a), var(--wash-b), transparent)' }}
        />
        <svg viewBox="0 0 144 10" fill="none" className="relative h-2.5 w-full">
          <path
            d="M1 5.5 Q38 2.2 76 5.2 T142 4.5"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M4 7.8 Q44 6.2 94 7.4"
            stroke="var(--secondary)"
            strokeWidth="0.9"
            strokeOpacity="0.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}
