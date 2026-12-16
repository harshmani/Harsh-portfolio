'use client'

import { useEffect, useState, useMemo, useRef, ReactElement, ComponentType } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import {
  Compass,
  Crosshair,
  Cpu,
  Flame,
  Sparkles,
  Sword,
  Search,
  Star,
  Film,
  Heart,
  CheckCircle2,
  PlayCircle,
  X,
  LucideProps,
} from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import { DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { AnimeData, AnimeItem, SectionHeadingConfig } from '@/types/content'

const iconsMap: Record<string, ComponentType<LucideProps>> = {
  compass: Compass,
  crosshair: Crosshair,
  cpu: Cpu,
  flame: Flame,
  sparkles: Sparkles,
  sword: Sword,
}

interface StoryFuelProps {
  anime?: AnimeData | null
  heading?: SectionHeadingConfig
}

export default function StoryFuel({ anime, heading }: StoryFuelProps): ReactElement {
  const reduce = useSafeReducedMotion()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!selectedAnime) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAnime(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [selectedAnime])

  const h = { ...DEFAULT_SECTION_HEADINGS.anime, ...(heading || {}) }
  const watchedList = anime?.watchedAnime || []
  const chapters = anime?.chapters || []

  const allGenres = useMemo(() => {
    const genres = new Set<string>()
    watchedList.forEach((item) => {
      if (Array.isArray(item.genre)) {
        item.genre.forEach((g) => genres.add(g))
      }
    })
    return Array.from(genres).slice(0, 8)
  }, [watchedList])

  const filteredShows = useMemo(() => {
    return watchedList.filter((item) => {
      const title = String(item.title || '').toLowerCase()
      const jpTitle = String(item.jpTitle || '').toLowerCase()
      const note = String(item.note || item.review || '').toLowerCase()
      const query = search.toLowerCase().trim()

      const matchesSearch =
        !query || title.includes(query) || jpTitle.includes(query) || note.includes(query)
      if (!matchesSearch) return false

      if (activeFilter === 'all') return true
      if (activeFilter === 'favorites') return Boolean(item.favorite)
      if (activeFilter === 'completed') return String(item.status).toLowerCase() === 'completed'
      if (activeFilter === 'watching') return String(item.status).toLowerCase() === 'watching'

      if (Array.isArray(item.genre)) {
        return item.genre.some((g) => g.toLowerCase() === activeFilter.toLowerCase())
      }
      return false
    })
  }, [watchedList, search, activeFilter])

  const matchingChapters = useMemo(() => {
    if (!selectedAnime) return []
    return chapters.filter((ch) =>
      (ch.shows || []).some((s) => s.toLowerCase() === selectedAnime.title.toLowerCase()),
    )
  }, [selectedAnime, chapters])

  return (
    <section
      id="anime"
      className="portfolio-section relative overflow-hidden mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-full max-w-[780px] sm:h-[480px] rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--wash-a) 0%, transparent 70%)' }}
      />

      <div className="walkthrough-stage w-full relative z-10">
        <div className="watchlist-heading mb-6 relative z-10">
        <TitleCard
          className="mb-0"
          eyebrow={h.eyebrow}
          title={h.title}
          kicker={anime?.kicker || h.kicker}
        />
      </div>

      <div data-scroll-bar className="relative z-10 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-3 sm:p-3.5 shadow-xl">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search anime by title, Japanese name, tags..."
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
            onClick={() => setActiveFilter('all')}
            className={`anime-filter-chip text-[11px] sm:text-xs ${
              activeFilter === 'all' ? 'anime-filter-chip--active' : ''
            }`}
          >
            <span>All ({watchedList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('favorites')}
            className={`anime-filter-chip text-[11px] sm:text-xs ${
              activeFilter === 'favorites' ? 'anime-filter-chip--active' : ''
            }`}
          >
            <Heart size={12} className={activeFilter === 'favorites' ? 'fill-current' : ''} />
            <span>Masterpieces</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('completed')}
            className={`anime-filter-chip text-[11px] sm:text-xs ${
              activeFilter === 'completed' ? 'anime-filter-chip--active' : ''
            }`}
          >
            <CheckCircle2 size={12} />
            <span>Completed</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('watching')}
            className={`anime-filter-chip text-[11px] sm:text-xs ${
              activeFilter === 'watching' ? 'anime-filter-chip--active' : ''
            }`}
          >
            <PlayCircle size={12} />
            <span>Watching</span>
          </button>
          {allGenres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActiveFilter(g)}
              className={`anime-filter-chip text-[11px] sm:text-xs ${
                activeFilter === g ? 'anime-filter-chip--active' : ''
              }`}
            >
              <span>{g}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredShows.length > 0 ? (
        <div className="relative z-10 grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-14">
          <AnimatePresence>
            {filteredShows.map((show, idx) => {
              const isWatching = String(show.status).toLowerCase() === 'watching'
              return (
                <motion.div
                  key={show.id || show.title}
                  initial={reduce ? false : { opacity: 0, y: 18, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.38, delay: Math.min((idx % 3) * 0.05, 0.2) }}
                  layout
                  whileHover={reduce ? undefined : { y: -4 }}
                  onClick={() => setSelectedAnime(show)}
                  className="cursor-pointer"
                >
                  <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)]">
                    <div className="flex flex-col h-full p-4 sm:p-5">
                      {show.poster ? (
                        <div className="mb-3 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] aspect-[16/9]">
                          <img
                            src={show.poster}
                            alt={show.title}
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04]"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ) : null}

                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`anime-badge ${
                              isWatching ? 'anime-badge--cyan' : ''
                            } text-[9px] sm:text-[10px] py-0.5 px-2`}
                          >
                            {isWatching ? 'WATCHING NOW' : show.status || 'COMPLETED'}
                          </span>
                          {show.year ? (
                            <span className="font-mono text-[10px] text-[var(--muted)]">
                              {show.year}
                            </span>
                          ) : null}
                          {show.episodes ? (
                            <span className="font-mono text-[10px] text-[var(--muted)]">
                              · {show.episodes} ep
                            </span>
                          ) : null}
                        </div>

                        {show.rating ? (
                          <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-mono font-bold text-[var(--accent)] shadow-sm shrink-0">
                            <Star
                              size={11}
                              className="fill-[var(--accent)] text-[var(--accent)]"
                            />
                            <span>{show.rating}</span>
                          </div>
                        ) : null}
                      </div>

                      <div className="mb-2.5">
                        <h3 className="font-display text-base font-semibold tracking-tight text-[var(--text)]">
                          {show.title}
                        </h3>
                        {show.jpTitle ? (
                          <p className="font-mono text-xs text-[var(--muted)] mt-0.5 tracking-wider">
                            {show.jpTitle}
                          </p>
                        ) : null}
                      </div>

                      {show.note ? (
                        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] mb-3.5 flex-1 line-clamp-3">
                          {show.note}
                        </p>
                      ) : (
                        <div className="flex-1" />
                      )}

                      {Array.isArray(show.genre) && show.genre.length > 0 ? (
                        <div className="mt-auto pt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--line)]">
                          {show.genre.map((g) => (
                            <span
                              key={g}
                              className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </SpotlightCard>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="relative z-10 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-10 text-center mb-14">
          <Film size={32} className="mx-auto mb-2.5 text-[var(--muted)] opacity-50" />
          <p className="text-sm font-semibold text-[var(--text)]">
            No anime matched your search query
          </p>
          <p className="text-xs text-[var(--muted)] mt-1">
            Try searching for a different keyword or resetting filters.
          </p>
        </div>
      )}

      {chapters.length > 0 && (
        <div className="relative z-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="anime-badge anime-badge--purple mb-2 text-[10px]">
                <Sparkles size={10} />
                <span>CANON CHAPTERS</span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text)]">
                Thematic Worlds &amp; Story Arcs
              </h3>
            </div>
          </div>

          <div className="grid gap-4 sm:gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {chapters.map((ch) => {
              const Icon = iconsMap[ch.icon?.toLowerCase() || ''] || Sparkles
              return (
                <div
                  key={ch.id || ch.title}
                  data-scroll-card
                >
                  <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-5">
                    <div className="flex items-center gap-3 mb-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] border border-[var(--line-glow)] text-[var(--accent)]">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-base font-bold text-[var(--text)] truncate">
                          {ch.title}
                        </h4>
                        <span className="font-mono text-[10px] text-[var(--muted)]">
                          {ch.shows?.length || 0} CANON SERIES
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] mb-4">
                      {ch.note}
                    </p>

                    <div className="story-fuel-scroll flex flex-wrap gap-1.5 pr-2">
                      {ch.shows?.map((showTitle) => (
                        <span
                          key={showTitle}
                          className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text)] hover:border-[var(--accent)] transition-colors"
                        >
                          {showTitle}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </div>
              )
            })}
          </div>
        </div>
      )}
      </div>

      {/* Anime Detail Modal */}
      <AnimatePresence>
        {selectedAnime && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedAnime.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => setSelectedAnime(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="anime-badge text-[10px] py-0.5 px-2.5">
                      {selectedAnime.status || 'Completed'}
                    </span>
                    {selectedAnime.favorite && (
                      <span className="anime-badge anime-badge--purple text-[10px] py-0.5 px-2.5">
                        ★ MASTERPIECE
                      </span>
                    )}
                    {selectedAnime.rating && (
                      <span className="font-mono text-xs font-bold text-[var(--accent)]">
                        ★ {selectedAnime.rating}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)]">
                    {selectedAnime.title}
                  </h3>
                  {selectedAnime.jpTitle && (
                    <p className="font-mono text-xs text-[var(--muted)] mt-0.5">
                      {selectedAnime.jpTitle}
                    </p>
                  )}
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setSelectedAnime(null)}
                  aria-label="Close anime details"
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X size={16} />
                </button>
              </div>

              {selectedAnime.poster && (
                <div className="mb-4 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                  <img
                    src={selectedAnime.poster}
                    alt={selectedAnime.title}
                    className="w-full max-h-64 object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-4 text-xs font-mono text-[var(--muted)] mb-4">
                {selectedAnime.year && <span>Year: {selectedAnime.year}</span>}
                {selectedAnime.episodes && <span>Episodes: {selectedAnime.episodes}</span>}
              </div>

              {selectedAnime.note && (
                <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] mb-5">
                  {selectedAnime.note}
                </p>
              )}

              {selectedAnime.genre?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {selectedAnime.genre.map((g) => (
                    <span
                      key={g}
                      className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-mono text-[var(--text)]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {matchingChapters.length > 0 && (
                <div className="pt-3 border-t border-[var(--line)]">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-2">
                    Featured in Story Arcs
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchingChapters.map((ch) => (
                      <span
                        key={ch.id}
                        className="anime-badge anime-badge--cyan text-[10px] py-0.5 px-2.5"
                      >
                        {ch.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
