'use client'

import { useEffect, useRef, useState, ReactElement } from 'react'
import { Zap } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { AchievementItem, SectionHeadingConfig } from '@/types/content'

function AnimatedMetricValue({ value }: { value: string }): ReactElement {
  const [display, setDisplay] = useState(value)
  const ref = useRef<HTMLParagraphElement>(null)
  const animatedRef = useRef(false)

  useEffect(() => {
    const match = value.match(/^([^\d]*)(\d+)(.*)$/)
    if (!match || animatedRef.current) return
    const [, prefix, numStr, suffix] = match
    const target = parseInt(numStr, 10)
    if (!Number.isFinite(target) || target <= 0) return

    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return
        animatedRef.current = true
        const start = performance.now()
        const duration = 700
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          const cur = Math.round(target * eased)
          setDisplay(`${prefix}${cur}${suffix}`)
          if (t < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
        observer.disconnect()
      },
      { threshold: 0.25 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [value])

  return (
    <p
      ref={ref}
      className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--accent)]"
    >
      {display}
    </p>
  )
}

function MiniSparkline({ seed }: { seed: number }): ReactElement {
  const bars = [35, 55, 42, 72, 60, 88, 96].map((h, i) => ((h + seed * (i + 3) * 7) % 65) + 32)
  return (
    <div className="flex items-end gap-1 h-5 opacity-75" aria-hidden="true">
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-1 rounded-full transition-all"
          style={{
            height: `${h}%`,
            background: i === bars.length - 1 ? 'var(--accent)' : 'var(--secondary)',
            opacity: 0.35 + (i / bars.length) * 0.65,
          }}
        />
      ))}
    </div>
  )
}

interface AchievementsProps {
  items?: AchievementItem[]
  heading?: SectionHeadingConfig
}

export default function Achievements({ items = [], heading }: AchievementsProps): ReactElement {
  const h = { ...DEFAULT_SECTION_HEADINGS.achievements, ...(heading || {}) }

  return (
    <section
      id="achievements"
      className="portfolio-section relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 flex flex-col justify-center"
    >
      <TitleCard eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />

      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
        {items.map((a, idx) => {
          const isWide = items.length >= 5 && idx < 2
          return (
            <Reveal
              key={a.id || idx}
              delay={idx * 0.04}
              className={isWide ? 'lg:col-span-3' : 'lg:col-span-2'}
            >
              <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-5 sm:p-6 transition-all hover:border-[var(--secondary)]">
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-[10px] font-bold text-[var(--muted)]">
                        TELEMETRY // {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-2">
                        <MiniSparkline seed={idx + 1} />
                        <Zap size={13} className="text-[var(--accent)]" />
                      </div>
                    </div>
                    <AnimatedMetricValue value={a.value} />
                    <p className="font-display text-sm sm:text-base font-bold text-[var(--text)] mt-1.5">
                      {a.label}
                    </p>
                  </div>
                  <p className="font-mono text-xs leading-relaxed text-[var(--text-secondary)] mt-3 pt-3 border-t border-[var(--line)]">
                    {a.detail}
                  </p>
                </div>
              </SpotlightCard>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
