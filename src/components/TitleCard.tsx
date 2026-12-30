'use client'

import { ReactElement, useRef } from 'react'
import { Feather } from 'lucide-react'
import { gsap, registerGsapMotion, useGSAP } from '@/lib/gsapMotion'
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

      const titleTrigger = () => ({ trigger: root, start: 'top 90%', once: true })
      gsap.fromTo(
        heading,
        { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0.82, y: compact ? 5 : 0 },
        {
          clipPath: 'inset(0 0% 0 0)',
          autoAlpha: 1,
          y: 0,
          duration: compact ? 0.72 : 0.9,
          ease: 'power3.inOut',
          clearProps: 'clipPath,opacity,visibility,transform',
          scrollTrigger: titleTrigger(),
        },
      )
      const details = root.querySelectorAll<HTMLElement>('[data-title-detail]:not([data-title-bar])')
      if (details.length) {
        gsap.from(
          details,
          {
            autoAlpha: 0,
            y: 16,
            duration: 0.6,
            delay: 0.08,
            stagger: 0.07,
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

    },
    { scope: rootRef, dependencies: [lowFx, title], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef} className={`ui-chapter-heading ${className}`}>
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
