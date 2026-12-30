'use client'

import { ReactElement, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Clock, Sparkles } from 'lucide-react'
import SubpageHeader from '@/components/ui/SubpageHeader'
import FilterToolbar from '@/components/ui/FilterToolbar'
import { estimateReadingMinutes } from '@/lib/readingTime'
import { EngineeringNote } from '@/types/content'

interface NotesIndexClientProps {
  notes: EngineeringNote[]
}

export default function NotesIndexClient({ notes }: NotesIndexClientProps): ReactElement {
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('all')
  const [category, setCategory] = useState<'all' | 'learning'>('all')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('category') === 'learning') {
      setCategory('learning')
    }
  }, [])

  const visibleNotes = useMemo(
    () => (notes || []).filter((n) => n.visible !== false && n.category !== 'changelog'),
    [notes],
  )

  const tags = useMemo(() => {
    const set = new Set<string>()
    visibleNotes.forEach((n) => (n.tags || []).forEach((t) => set.add(t)))
    return Array.from(set)
  }, [visibleNotes])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return visibleNotes.filter((n) => {
      if (category === 'learning' && n.category !== 'learning') return false
      if (tag !== 'all' && !(n.tags || []).some((t) => t.toLowerCase() === tag.toLowerCase())) {
        return false
      }
      if (!q) return true
      return [n.title, n.subtitle || '', ...(n.tags || []), n.content]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [visibleNotes, search, tag, category])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader backHref="/" backLabel="Back to Portfolio" />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        <div>
          <span className="anime-badge text-[10px] py-0.5 px-2.5 mb-2">
            <BookOpen size={11} />
            <span>{category === 'learning' ? 'CURRENT STUDIES // LEARNING LOG' : 'ENGINEERING BLOG // NOTES'}</span>
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
            {category === 'learning' ? 'Currently Learning' : 'Technical Notes & Deep Dives'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
            {category === 'learning'
              ? 'Study notes and practical experiments from the technologies and ideas I am exploring now.'
              : 'Short, production-grounded engineering writeups covering RTSP streaming recovery, SQL Server locking, and encrypted Next.js systems.'}
          </p>
        </div>

        <FilterToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search notes or stack..."
          activeFilter={tag}
          onSelectFilter={setTag}
          className="mb-0"
          chips={[
            { id: 'all', label: `All (${visibleNotes.length})` },
            ...tags.map((t) => ({ id: t, label: t })),
          ]}
          extraFilters={
            <>
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`anime-filter-chip text-xs ${category === 'all' ? 'anime-filter-chip--active' : ''}`}
              >
                All articles
              </button>
              <button
                type="button"
                onClick={() => setCategory('learning')}
                className={`anime-filter-chip text-xs ${category === 'learning' ? 'anime-filter-chip--active' : ''}`}
              >
                Learning log
              </button>
            </>
          }
        />

        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((note) => {
            const mins = estimateReadingMinutes(note.content, note.readingMinutes)
            return (
              <Link
                key={note.id}
                href={`/notes/${encodeURIComponent(note.id)}`}
                className="ui-panel framer-card-3d group flex flex-col p-5 sm:p-6 hover:border-[var(--accent)] transition-colors no-underline"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)] mb-2">
                  <span>{note.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--secondary)] font-semibold">
                    <Clock size={11} />
                    {mins} min read
                  </span>
                </div>

                {note.featured && (
                  <span className="anime-badge anime-badge--purple self-start text-[9px] py-0.5 px-2 mb-2">
                    <Sparkles size={9} /> FEATURED NOTE
                  </span>
                )}

                <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  {note.title}
                </h2>
                {note.subtitle && (
                  <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2">
                    {note.subtitle}
                  </p>
                )}

                <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]">
                  <div className="flex flex-wrap gap-1.5">
                    {(note.tags || []).slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[var(--accent)]">
                    Read <ArrowUpRight size={12} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </main>
    </div>
  )
}
