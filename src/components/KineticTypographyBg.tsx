'use client'

import { CSSProperties, ReactElement, useEffect, useMemo, useRef } from 'react'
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
  const calm = useAppSelector((state) => state.theme.lowFx)
  const reduced = useSafeReducedMotion()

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

      {/* Each configured phrase has its own stable position and drift. */}
      {[
        { name: 'watermark', words: watermarks },
        { name: 'track1', words: tracks[0] },
        { name: 'track2', words: tracks[1] },
        { name: 'track3', words: tracks[2] },
      ].flatMap(({ name, words }) => words
        .filter((word) => word.trim() && !/anime|otaku/i.test(word))
        .map((word, index) => {
          const seed = [...(name + word + index)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7)
          const x = 5 + (seed % 65)
          const y = name === 'left' || name === 'right'
            ? Math.min(85, 18 + index * 14)
            : 8 + ((seed >>> 8) % 80)
          const speed = Math.max(10, Math.min(160, kinetic?.marqueePixelsPerSecond ?? 30))
          const style = {
            '--float-x': `${x}%`,
            '--float-y': `${y}%`,
            '--float-duration': `${Math.max(2, (50 + seed % 36) / speed)}s`,
            '--float-delay': `-${seed % 12}s`,
          } as CSSProperties
          return (
            <span key={`${name}-${index}`}
              className={`kinetic-fragment kinetic-fragment--${name}`}
              data-moving={kinetic?.marqueeEnabled !== false && !calm && !reduced ? 'true' : 'false'}
              style={style}>
              {word}
            </span>
          )
        })
      )}

      {([{ side: 'left', words: ribbonLeft }, { side: 'right', words: ribbonRight }] as const).map(({ side, words }) => (
        <div key={side} className={`kinetic-edge-ribbon kinetic-edge-ribbon--${side}`}>
          {words.filter((word) => word.trim() && !/anime|otaku/i.test(word)).map((word, index) => (
            <span key={`${index}-${word}`} style={{ animationDelay: `-${index * 1.4}s` }}
              data-moving={kinetic?.marqueeEnabled !== false && !calm && !reduced ? 'true' : 'false'}>
              {word}
            </span>
          ))}
        </div>
      ))}

      {/* Quiet perimeter corner alignment hairline marks */}
      <span className="hero-folio-corner hero-folio-corner--tl" />
      <span className="hero-folio-corner hero-folio-corner--br" />
    </div>
  )
}
