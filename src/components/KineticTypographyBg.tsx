'use client'

import { ReactElement, useMemo } from 'react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { Profile } from '@/types/content'

interface KineticTypographyBgProps {
  profile?: Profile | null
}

function MarqueeTrack({
  items,
  reverse = false,
  className = '',
  emphasizeAccent = true,
}: {
  items: string[]
  reverse?: boolean
  className?: string
  emphasizeAccent?: boolean
}) {
  const repeated = useMemo(() => {
    if (!items.length) return []
    const base = items.length < 3 ? [...items, ...items, ...items] : items
    return base
  }, [items])

  if (!repeated.length) return null

  const renderGroup = (suffix: string, hidden = false) => (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {repeated.map((label, idx) => (
        <span
          key={`${suffix}-${idx}-${label}`}
          className={`inline-flex items-center gap-4 ${
            idx % 2 === 0
              ? emphasizeAccent
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)]'
              : 'text-stroke-primary opacity-85'
          }`}
        >
          <span>{label}</span>
          <span className="h-1 w-1 rotate-45 bg-[var(--accent)] opacity-70" aria-hidden="true" />
        </span>
      ))}
    </div>
  )

  return (
    <div
      className={`kinetic-track w-full overflow-hidden select-none pointer-events-none ${className}`}
      style={{
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
      }}
    >
      <div className={reverse ? 'animate-marquee-reverse' : 'animate-marquee'}>
        {renderGroup('a', false)}
        {renderGroup('b', true)}
      </div>
    </div>
  )
}

/**
 * Renders the theme-matched Hero drafting grid, ambient ink pools, outline
 * watermarks, vertical archival ribbons, and smooth scrolling marquees.
 */
export default function KineticTypographyBg({
  profile,
}: KineticTypographyBgProps): ReactElement {
  const reduce = useSafeReducedMotion()
  const kinetic = profile?.kineticTypography

  const watermarks: string[] = kinetic?.watermarks?.length
    ? kinetic.watermarks
    : ['ARCHITECT', 'SYSTEMS', 'FULLSTACK']
  const track1: string[] = kinetic?.marqueeTrack1?.length
    ? kinetic.marqueeTrack1
    : [
        '// HARSH MANI SINGH',
        'FULL-STACK SOFTWARE ENGINEER',
        '// ERP & HRMS SYSTEMS',
        'PRODUCTION-GRADE ARCHITECTURE',
      ]
  const track2: string[] = kinetic?.marqueeTrack2?.length
    ? kinetic.marqueeTrack2
    : [
        '// REAL-TIME STREAMING',
        'FFMPEG RTSP PIPELINES',
        'REACT.JS · REDUX · ASP.NET CORE · NODE.JS',
        'SQL SERVER · CROSS-PLATFORM SYNC',
      ]
  const track3: string[] = kinetic?.marqueeTrack3?.length
    ? kinetic.marqueeTrack3
    : [
        'MODULAR DISTRIBUTED DESIGN',
        'SUB-SECOND LATENCY',
        'AUTOMATED PAYROLL & ESS',
        'LAYERED PAPER & INK DESIGN SYSTEM',
      ]
  const ribbonLeft: string[] = kinetic?.ribbonLeft?.length
    ? kinetic.ribbonLeft
    : ['// REAL-TIME SYSTEMS', 'RTSP & FFMPEG', 'DELHI · INDIA']
  const ribbonRight: string[] = kinetic?.ribbonRight?.length
    ? kinetic.ribbonRight
    : ['// FULL-STACK DEV', 'DISTRIBUTED SYSTEMS', 'EST. 2024']

  return (
    <div
      aria-hidden="true"
      data-marquee-paused={reduce ? 'true' : 'false'}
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

      {/* Subtle architectural outline watermarks */}
      {watermarks[0] && (
        <div className="hidden md:block absolute top-14 -left-8 font-display text-[11vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.28]">
          {watermarks[0]}
        </div>
      )}
      {watermarks[1] && (
        <div className="hidden md:block absolute top-[44%] -right-12 font-display text-[12vw] font-semibold uppercase tracking-tight leading-none kinetic-watermark-outline opacity-[0.22]">
          {watermarks[1]}
        </div>
      )}

      {/* Scrolling Marquee Tracks */}
      <div className="absolute inset-x-0 top-14 sm:top-16 opacity-[0.26] font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.2em]">
        <MarqueeTrack items={track1} />
      </div>

      <div className="hidden sm:block absolute top-[54%] -left-[12%] w-[124%] -rotate-1 opacity-[0.18] font-display italic text-2xl sm:text-3xl font-semibold uppercase tracking-[0.14em]">
        <MarqueeTrack items={track2} reverse emphasizeAccent={false} />
      </div>

      <div className="absolute inset-x-0 bottom-3 sm:bottom-4 border-y border-[var(--line)] bg-[var(--glass-base)]/60 py-1.5 backdrop-blur-sm opacity-90 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em]">
        <MarqueeTrack items={track3} />
      </div>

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
