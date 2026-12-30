'use client'

import { ReactElement, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Building, MapPin } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { ExperienceItem, SectionHeadingConfig } from '@/types/content'

interface ExperienceProps {
  items?: ExperienceItem[]
  heading?: SectionHeadingConfig
}

export default function Experience({ items = [], heading }: ExperienceProps): ReactElement {
  const h = { ...DEFAULT_SECTION_HEADINGS.experience, ...(heading || {}) }
  const reduce = useSafeReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const track = trackRef.current
        const progress = progressRef.current
        if (!track || !progress) return
        const rect = track.getBoundingClientRect()
        const viewportLine = window.innerHeight * 0.58
        const ratio = Math.max(0, Math.min(1, (viewportLine - rect.top) / Math.max(rect.height, 1)))
        progress.style.transform = `scaleY(${ratio})`
      })
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    updateProgress()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [items.length])

  return (
    <section
      id="experience"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="walkthrough-stage w-full">
        <TitleCard eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />

        <div ref={trackRef} data-experience-track className="relative ml-2 min-w-0 space-y-6 border-l border-[var(--line)] pl-5 sm:ml-4 sm:space-y-8 sm:pl-8">
          <span
            ref={progressRef}
            data-experience-progress
            className="pointer-events-none absolute -left-px top-0 h-full w-[3px] origin-top bg-gradient-to-b from-[var(--accent)] via-[var(--secondary)] to-[var(--tertiary)]"
            style={{ transform: 'scaleY(0)' }}
            aria-hidden="true"
          />
          {items.map((job, idx) => (
            <Reveal key={job.id || idx} delay={idx * 0.08} className="relative group">
              <div data-experience-dot className="absolute -left-[30.5px] sm:-left-[44.5px] top-6 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-[var(--ui-radius-sm)] border border-[var(--line-glow)] bg-[var(--bg)] shadow-sm transition-transform duration-300 group-hover:scale-110">
                <span className="timeline-node-halo pointer-events-none absolute inset-0 border border-[var(--accent)]" aria-hidden="true" />
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 bg-[var(--accent)]" />
              </div>

              <SpotlightCard className="border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[var(--muted)]">
                      <span className="text-[var(--accent)] font-bold">LOG // {String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.start} — {job.end}</span>
                    </div>
                    <h3 className="break-words font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--text)]">
                      {job.role}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs font-mono text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--secondary)]">
                        <Building size={12} /> {job.company}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} /> {job.location}
                      </span>
                    </div>
                  </div>

                  <span className="max-w-full shrink-0 self-start whitespace-normal rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] sm:self-auto sm:text-xs font-semibold text-[var(--accent)] shadow-sm">
                    {job.start} — {job.end}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-3 border-t border-[var(--line)]">
                  {job.bullets?.map((b, bIdx) => (
                    <motion.li
                      key={bIdx}
                      initial={reduce ? false : { opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.32, delay: Math.min(bIdx * 0.05, 0.25) }}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--accent)]" />
                      <span className="min-w-0 break-words">{b}</span>
                    </motion.li>
                  ))}
                </ul>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
