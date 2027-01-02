'use client'

import { ReactElement, useEffect, useMemo, useRef } from 'react'
import { Profile } from '@/types/content'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'

interface KineticTypographyBgProps {
  profile?: Profile | null
}

interface HeroMarqueeRibbonProps {
  items: string[]
  reverse?: boolean
  emphasizeAccent?: boolean
  className?: string
  speed?: number
  enabled?: boolean
  floating?: boolean
}

export function HeroMarqueeRibbon({
  items,
  reverse = false,
  emphasizeAccent = true,
  className = '',
  speed = 45,
  enabled = true,
  floating = false,
}: HeroMarqueeRibbonProps): ReactElement | null {
  const trackRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const calm = useAppSelector((state) => state.theme.lowFx)
  const reduced = useSafeReducedMotion()
  const repeated = useMemo(() => {
    const clean = items.map((item) => item.trim()).filter(Boolean)
    if (!clean.length) return []
    const out: string[] = []
    // Repeat items until each loop half comfortably exceeds ultra-wide viewports
    while (out.length < 8) {
      out.push(...clean)
    }
    return out
  }, [items])

  useEffect(() => {
    const track = trackRef.current
    const group = groupRef.current
    if (!track || !group || !enabled || calm || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !repeated.length || !track.animate) return
    let animation: Animation | undefined
    let lastWidth = 0
    const start = () => {
      const width = group.getBoundingClientRect().width
      if (!width || width === lastWidth) return
      lastWidth = width
      animation?.cancel()
      const pixelsPerSecond = Math.max(10, Math.min(160, speed || 45))
      track.dataset.motionReady = 'true'
      animation = track.animate(
        [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(-${width}px,0,0)` }],
        { duration: width / pixelsPerSecond * 1000, iterations: Infinity, easing: 'linear', direction: reverse ? 'reverse' : 'normal' },
      )
    }
    start()
    const observer = new ResizeObserver(start)
    observer.observe(group)
    return () => {
      observer.disconnect()
      animation?.cancel()
      delete track.dataset.motionReady
    }
  }, [enabled, calm, reduced, repeated, reverse, speed])

  if (!repeated.length) return null

  const renderGroup = (suffix: string, hidden = false) => (
    <div ref={hidden ? undefined : groupRef} className="kinetic-marquee__group flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {repeated.map((label, idx) => (
        <span
          key={`${suffix}-${idx}-${label}`}
          className={`inline-flex items-center gap-4 whitespace-nowrap ${
            idx % 2 === 0
              ? emphasizeAccent
                ? 'text-[var(--accent)] font-bold'
                : 'text-[var(--text)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <span
            className={floating ? 'kinetic-floating-label' : undefined}
            style={floating ? { animationDelay: `${-(idx % 7) * 1.15}s` } : undefined}
          >{label}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent)] opacity-80" aria-hidden="true" />
        </span>
      ))}
    </div>
  )

  return (
    <div
      aria-hidden="true"
      data-floating-enabled={floating && enabled && !calm && !reduced ? 'true' : 'false'}
      className={`kinetic-track relative z-10 w-full overflow-hidden select-none pointer-events-none border-[var(--glass-border)] bg-[var(--glass-base)]/85 backdrop-blur-md ${floating ? 'kinetic-track--floating' : ''} ${className}`}
      style={{
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%)',
      }}
    >
      <div
        ref={trackRef}
        className="kinetic-marquee__track"
        data-motion-enabled={enabled && !calm && !reduced ? 'true' : 'false'}
        data-direction={reverse ? 'reverse' : 'normal'}
      >
        {renderGroup('a', false)}
        {renderGroup('b', true)}
      </div>
    </div>
  )
}

/**
 * Renders the theme-matched Hero drafting grid, ambient ink pools, subtle outline
 * watermarks, and vertical edge ribbons behind the Hero stage.
 */
export default function KineticTypographyBg({
  profile,
}: KineticTypographyBgProps): ReactElement {
  const kinetic = profile?.kineticTypography

  const watermarks = kinetic?.watermarks || []
  const ribbonLeft = kinetic?.ribbonLeft || []
  const ribbonRight = kinetic?.ribbonRight || []
  const tracks = [
    kinetic?.marqueeTrack1 || [],
    kinetic?.marqueeTrack2 || [],
    kinetic?.marqueeTrack3 || [],
  ]

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden select-none"
    >
      {/* Subtle preset-aligned paper/drafting grid */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'var(--paper-grid-bg)',
          backgroundSize: 'var(--paper-grid-size)',
          maskImage: 'radial-gradient(ellipse 86% 80% at 50% 48%, #000 38%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 86% 80% at 50% 48%, #000 38%, transparent 100%)',
        }}
      />

      {/* Ambient sumi-e / archival watercolor pools */}
      <div
        className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-55"
        style={{ background: 'radial-gradient(circle, var(--wash-a) 0%, transparent 68%)' }}
      />
      <div
        className="absolute bottom-[-8%] right-[-8%] h-[460px] w-[460px] rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--wash-b) 0%, transparent 70%)' }}
      />

      {/* Admin-managed tracks are decorative background layers, never layout rows. */}
      {tracks.map((items, index) => (
        <div
          key={index}
          className={`kinetic-background-track kinetic-background-track--${index + 1}`}
        >
          <HeroMarqueeRibbon
            items={items.filter((item) => !/anime|otaku/i.test(item))}
            reverse={index === 1}
            emphasizeAccent={false}
            enabled={kinetic?.marqueeEnabled !== false}
            speed={kinetic?.marqueePixelsPerSecond}
            floating
            className="font-mono uppercase"
          />
        </div>
      ))}

      {/* Subtle architectural outline watermarks */}
      {watermarks[0] && (
        <div className="hidden md:block absolute top-16 -left-8 font-display text-[11vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.24]">
          <span className="kinetic-watermark-float">{watermarks[0]}</span>
        </div>
      )}
      {watermarks[1] && (
        <div className="hidden md:block absolute top-[44%] -right-12 font-display text-[12vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.2]">
          <span className="kinetic-watermark-float kinetic-watermark-float--reverse">{watermarks[1]}</span>
        </div>
      )}

      {/* Desktop vertical margin ribbons */}
      {ribbonLeft.length > 0 && (
        <div className="hidden xl:flex absolute left-4 top-1/3 flex-col items-center gap-6 font-mono text-[10px] font-semibold tracking-[0.24em] text-[var(--muted)] opacity-45 [writing-mode:vertical-rl]">
          {ribbonLeft.map((r, i) => (
            <span
              key={i}
              className={`kinetic-ribbon-float ${i % 2 === 0 ? 'text-[var(--secondary)]' : ''}`}
              style={{ animationDelay: `${i * -0.7}s` }}
            >
              {r}
            </span>
          ))}
        </div>
      )}

      {ribbonRight.length > 0 && (
        <div className="hidden xl:flex absolute right-4 bottom-24 flex-col items-center gap-6 font-mono text-[10px] font-semibold tracking-[0.24em] text-[var(--muted)] opacity-45 [writing-mode:vertical-rl]">
          {ribbonRight.map((r, i) => (
            <span
              key={i}
              className={`kinetic-ribbon-float ${i % 2 === 0 ? 'text-[var(--accent)]' : ''}`}
              style={{ animationDelay: `${i * -0.7}s` }}
            >
              {r}
            </span>
          ))}
        </div>
      )}

      {/* Quiet perimeter corner alignment hairline marks */}
      <span className="hero-folio-corner hero-folio-corner--tl" />
      <span className="hero-folio-corner hero-folio-corner--br" />
    </div>
  )
}
