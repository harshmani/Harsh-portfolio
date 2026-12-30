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
  const preset = useAppSelector((state) => state.theme.preset)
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
      <h2 className="font-display text-[length:var(--scale-heading)] font-semibold tracking-tight leading-[1.15] text-[var(--text)]">
        {title}
      </h2>
      {kicker ? (
        <p data-title-detail className="mt-2 sm:mt-3 max-w-2xl text-[length:var(--scale-body)] leading-relaxed text-[var(--text-secondary)]">
          {kicker}
        </p>
      ) : null}

      {/* Theme-adaptive editorial accent rule */}
      <div
        data-title-detail
        data-title-bar
        className="mt-3 flex items-center gap-2 max-w-[14rem]"
        aria-hidden="true"
      >
        {preset === 'blueprint' ? (
          <>
            <span className="h-[2px] w-12 bg-[var(--accent)]" />
            <span className="h-2 w-[1px] bg-[var(--accent)]" />
            <span className="h-[1px] flex-1 bg-[var(--line-glow)]" />
            <span className="h-1.5 w-[1px] bg-[var(--secondary)]" />
          </>
        ) : preset === 'moss-paper' ? (
          <>
            <span className="h-[2px] w-14 rounded-full bg-[var(--accent)]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="h-[1px] flex-1 bg-[var(--line)]" />
          </>
        ) : (
          <>
            <span className="h-[2px] w-14 bg-[var(--accent)]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent)]" />
            <span className="h-[1px] flex-1 bg-[var(--line-glow)]" />
          </>
        )}
      </div>
    </div>
  )
}
