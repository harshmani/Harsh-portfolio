'use client'

import { ReactElement } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Clock } from 'lucide-react'
import { estimateReadingMinutes } from '@/lib/readingTime'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { EngineeringNote, SectionHeadingConfig } from '@/types/content'
import TitleCard from './TitleCard'
import Reveal from './Reveal'
import SpotlightCard from './SpotlightCard'

interface LearningSectionProps {
  notes: EngineeringNote[]
  heading?: SectionHeadingConfig
}

export default function LearningSection({ notes, heading }: LearningSectionProps): ReactElement | null {
  const visible = notes.filter((note) => note.visible !== false)
  if (!visible.length) return null

  const h = { ...DEFAULT_SECTION_HEADINGS.learning, ...(heading || {}) }

  return (
    <section id="learning" className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6">
      <div className="walkthrough-stage w-full">
        <div className="mb-5 sm:mb-6">
          <TitleCard className="mb-0" eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.slice(0, 3).map((note, index) => (
            <Reveal key={note.id} delay={index * 0.06}>
              <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)]">
                <Link href={`/notes/${encodeURIComponent(note.id)}`} className="group flex h-full min-h-48 flex-col p-5 no-underline sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1.5 text-[var(--secondary)]"><BookOpen size={12} /> STUDY LOG</span>
                    <span>{note.publishedAt}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">{note.title}</h3>
                  {note.subtitle && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">{note.subtitle}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4 mt-5">
                    <div className="flex flex-wrap gap-1.5">
                      {(note.tags || []).slice(0, 3).map((tag) => <span key={tag} className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">{tag}</span>)}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[var(--muted)]"><Clock size={11} />{estimateReadingMinutes(note.content, note.readingMinutes)} min</span>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">Read study note <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        {visible.length > 3 && <Link href="/notes?category=learning" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--secondary)] hover:text-[var(--accent)]">Browse all learning notes <ArrowUpRight size={13} /></Link>}
      </div>
    </section>
  )
}
