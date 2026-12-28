'use client'

import { ReactElement } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Clock } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import { estimateReadingMinutes } from '@/lib/readingTime'
import { EngineeringNote } from '@/types/content'

interface NotesSectionProps {
  notes?: EngineeringNote[]
}

export default function NotesSection({ notes = [] }: NotesSectionProps): ReactElement | null {
  const visible = notes.filter((n) => n.visible !== false && n.category !== 'learning' && n.category !== 'changelog')
  if (!visible.length) return null

  return (
    <section
      id="notes"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="walkthrough-stage w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
          <div className="flex-1 min-w-[240px]">
            <TitleCard
              eyebrow="Technical Writing // 技術ノート"
              title="Engineering Notes"
              kicker="Concise architecture deep dives on RTSP streaming, SQL locking, and encrypted Next.js systems."
            />
          </div>
          <Link
            href="/notes"
            className="framer-btn-secondary text-xs mb-6 shrink-0"
          >
            <BookOpen size={14} className="text-[var(--secondary)]" />
            <span>Browse All Notes ({visible.length})</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {visible.slice(0, 3).map((note, idx) => {
            const mins = estimateReadingMinutes(note.content, note.readingMinutes)
            return (
              <Reveal key={note.id} delay={idx * 0.05}>
                <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)]">
                  <Link
                    href={`/notes/${encodeURIComponent(note.id)}`}
                    className="group flex h-full flex-col p-5 sm:p-6 no-underline"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--muted)] mb-2">
                      <span>{note.publishedAt}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--secondary)] font-semibold">
                        <Clock size={11} />
                        {mins} min read
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {note.title}
                    </h3>
                    {note.subtitle && (
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                        {note.subtitle}
                      </p>
                    )}

                    <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]">
                      <div className="flex flex-wrap gap-1">
                        {(note.tags || []).slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
                        Read <ArrowUpRight size={11} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </Link>
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
