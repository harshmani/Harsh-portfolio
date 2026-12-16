'use client'

import { useMemo, useState, ReactElement } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, ChevronRight, Clock, FileText, Search, Share2 } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import { useSiteToast } from './SiteToast'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { NovelItem, SectionHeadingConfig } from '@/types/content'

const STATUS_STYLE_VARS: Record<
  string,
  { color: string; background: string; borderColor: string }
> = {
  Ongoing: {
    color: 'var(--status-ongoing-text)',
    background: 'var(--status-ongoing-bg)',
    borderColor: 'var(--status-ongoing-border)',
  },
  Draft: {
    color: 'var(--status-draft-text)',
    background: 'var(--status-draft-bg)',
    borderColor: 'var(--status-draft-border)',
  },
  Completed: {
    color: 'var(--status-done-text)',
    background: 'var(--status-done-bg)',
    borderColor: 'var(--status-done-border)',
  },
  Concept: {
    color: 'var(--status-concept-text)',
    background: 'var(--status-concept-bg)',
    borderColor: 'var(--status-concept-border)',
  },
}

interface NovelCardProps {
  novel: NovelItem
  idx: number
}

function NovelCard({ novel, idx }: NovelCardProps): ReactElement {
  const reduce = useSafeReducedMotion()
  const { showToast } = useSiteToast()
  const pages = novel.pages || []
  const statusStyle = STATUS_STYLE_VARS[novel.status] || STATUS_STYLE_VARS.Ongoing

  const shareNovel = () => {
    const url = `${window.location.origin}/novels/${novel.id}`
    navigator.clipboard.writeText(url)
    showToast(`Copied link to "${novel.title}"`)
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.38, delay: Math.min((idx % 2) * 0.07, 0.2) }}
      layout
    >
      <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] hover:border-[var(--accent)] transition-colors">
        <div className="flex flex-col h-full p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div
                className="h-8 w-2 rounded-full shrink-0"
                style={{ background: novel.coverColor || 'var(--accent)' }}
              />
              <div>
                <span
                  style={statusStyle}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold font-mono uppercase tracking-wider"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {novel.status || 'Ongoing'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted)]">
                <FileText size={12} />
                <span>
                  {pages.length} page{pages.length !== 1 ? 's' : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={shareNovel}
                aria-label={`Copy link to ${novel.title}`}
                title="Share manuscript link"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-1.5 text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
              >
                <Share2 size={12} />
              </button>
            </div>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)] leading-tight">
            {novel.title}
          </h3>
          {novel.jpTitle && (
            <p className="font-mono text-xs text-[var(--muted)] mt-1 tracking-wider">
              {novel.jpTitle}
            </p>
          )}

          {novel.author && (
            <p className="mt-2 text-[11px] font-mono font-bold text-[var(--secondary)] uppercase tracking-widest">
              By {novel.author}
            </p>
          )}

          {novel.tagline && (
            <p className="mt-2 text-xs italic text-[var(--accent)] opacity-90">
              &ldquo;{novel.tagline}&rdquo;
            </p>
          )}

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] flex-1 line-clamp-4">
            {novel.synopsis}
          </p>

          {Array.isArray(novel.genre) && novel.genre.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {novel.genre.map((g) => (
                <span
                  key={g}
                  className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]"
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          {pages.length > 0 ? (
            <Link
              href={`/novels/${novel.id}`}
              className="mt-5 inline-flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all group"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen size={14} className="text-[var(--accent)] shrink-0" />
                <span>Read Manuscript — Page by Page</span>
              </span>
              <ChevronRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 shrink-0"
              />
            </Link>
          ) : (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--muted)]">
              <Clock size={13} className="shrink-0" />
              <span>Writing in progress — pages coming soon</span>
            </div>
          )}
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

interface NovelIdeasProps {
  novels?: NovelItem[]
  heading?: SectionHeadingConfig
}

export default function NovelIdeas({
  novels = [],
  heading,
}: NovelIdeasProps): ReactElement | null {
  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('all')

  const h = { ...DEFAULT_SECTION_HEADINGS.novels, ...(heading || {}) }

  const list = useMemo(
    () => (Array.isArray(novels) ? novels : []).filter((n) => n.visible !== false),
    [novels],
  )

  const allGenres = useMemo(() => {
    const genres = new Set<string>()
    list.forEach((novel) => {
      if (Array.isArray(novel.genre)) novel.genre.forEach((g) => genres.add(g))
    })
    return Array.from(genres).slice(0, 8)
  }, [list])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return list.filter((novel) => {
      const hay = [novel.title, novel.jpTitle, novel.synopsis, novel.author, novel.tagline]
        .map((v) => String(v || '').toLowerCase())
        .join(' ')
      const matchesSearch = !q || hay.includes(q)
      const matchesGenre =
        genreFilter === 'all' ||
        (Array.isArray(novel.genre) &&
          novel.genre.some((g) => g.toLowerCase() === genreFilter.toLowerCase()))
      return matchesSearch && matchesGenre
    })
  }, [list, search, genreFilter])

  if (list.length === 0) return null

  return (
    <section
      id="novels"
      className="portfolio-section relative overflow-hidden mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-full max-w-[600px] sm:h-[400px] rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--wash-b) 0%, transparent 70%)' }}
      />

      <div className="walkthrough-stage relative z-10 w-full">
        <div>
          <TitleCard eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />
        </div>

        <div data-scroll-bar className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-3 sm:p-3.5 shadow-xl">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search novels by title, synopsis, or author..."
              className="anime-search-input text-base sm:text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[var(--muted)] hover:text-[var(--text)]"
              >
                CLEAR
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setGenreFilter('all')}
              className={`anime-filter-chip text-[11px] sm:text-xs ${
                genreFilter === 'all' ? 'anime-filter-chip--active' : ''
              }`}
            >
              All ({list.length})
            </button>
            {allGenres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g)}
                className={`anime-filter-chip text-[11px] sm:text-xs ${
                  genreFilter === g ? 'anime-filter-chip--active' : ''
                }`}
              >
                <span>{g}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          {filtered.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
              <AnimatePresence>
                {filtered.map((novel, idx) => (
                  <NovelCard key={novel.id || novel.title} novel={novel} idx={idx} />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-10 text-center">
              <BookOpen size={32} className="mx-auto mb-2.5 text-[var(--muted)] opacity-50" />
              <p className="text-sm font-semibold text-[var(--text)]">
                No manuscripts match this filter
              </p>
              <p className="text-xs text-[var(--muted)] mt-1">
                Add novels from the admin panel or clear your search.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
