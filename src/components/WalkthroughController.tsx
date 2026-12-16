'use client'

import { ReactElement, useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Compass, Pause, Play, X, ZoomIn } from 'lucide-react'
import { DEFAULT_SECTION_HEADINGS, DEFAULT_SECTION_ORDER, mergeSectionOrder } from '@/lib/defaults'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useAppSelector } from '@/store/hooks'
import { Profile, ReorderableSectionKey } from '@/types/content'

export interface WalkthroughStop {
  id: string
  folio: string
  title: string
  subtitle: string
}

interface WalkthroughControllerProps {
  open: boolean
  onClose: () => void
  profile?: Profile | null
  hasLearning?: boolean
  hasNotes?: boolean
  hasNovels?: boolean
}

export default function WalkthroughController({
  open,
  onClose,
  profile,
  hasLearning = true,
  hasNotes = true,
  hasNovels = true,
}: WalkthroughControllerProps): ReactElement | null {
  const [index, setIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [zoomFocus, setZoomFocus] = useState(true)
  const reduceMotion = useSafeReducedMotion()
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  const stops = useMemo<WalkthroughStop[]>(() => {
    const sv = profile?.sectionVisibility
    const sh = profile?.sectionHeadings
    const list: WalkthroughStop[] = []

    if (!sv || sv.hero !== false) {
      list.push({
        id: 'hero',
        folio: 'PLATE 00',
        title: profile?.name || 'Harsh Mani Singh',
        subtitle: profile?.title || 'Editorial Frontispiece & Introduction',
      })
    }

    const order = profile?.sectionOrder?.length ? profile.sectionOrder : DEFAULT_SECTION_ORDER
    const seen = new Set<ReorderableSectionKey>()
    let num = 1

    for (const key of mergeSectionOrder(order)) {
      if (seen.has(key)) continue
      seen.add(key)
      if (sv && sv[key] === false) continue
      if (key === 'learning' && !hasLearning) continue
      if (key === 'novels' && !hasNovels) continue

      const heading = { ...DEFAULT_SECTION_HEADINGS[key], ...(sh?.[key] || {}) }
      list.push({
        id: key,
        folio: `PLATE ${String(num).padStart(2, '0')}`,
        title: heading.title,
        subtitle: heading.eyebrow,
      })
      num += 1

      if (key === 'projects' && hasNotes) {
        list.push({
          id: 'notes',
          folio: `PLATE ${String(num).padStart(2, '0')}`,
          title: 'Engineering Notes',
          subtitle: 'Technical Monograph Studies',
        })
        num += 1
      }
    }

    return list
  }, [profile, hasLearning, hasNotes, hasNovels])

  const focusStop = useCallback(
    (targetIdx: number) => {
      const stop = stops[targetIdx]
      if (!stop) return
      const el = document.getElementById(stop.id)
      if (!el) return

      document.querySelectorAll('.walkthrough-active-lens').forEach((node) => {
        node.classList.remove('walkthrough-active-lens')
      })

      if (stop.id === 'hero') {
        smoothScrollTo(0)
      } else {
        smoothScrollTo(el)
      }

      if (zoomFocus && !reduceMotion && !lowFx) {
        let observer: IntersectionObserver | null = null
        let fallback = 0
        let done = false
        const revealFocus = () => {
          if (done) return
          done = true
          observer?.disconnect()
          window.clearTimeout(fallback)
          const stage = el.querySelector<HTMLElement>('.walkthrough-stage') || el
          stage.classList.add('walkthrough-active-lens')
          const animation = stage.animate(
            [
              { transform: 'scale(0.975)' },
              { transform: 'scale(1.012)' },
              { transform: 'scale(1)' },
            ],
            { duration: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          )
          animation.onfinish = () => stage.classList.remove('walkthrough-active-lens')
        }
        observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) revealFocus()
        }, { threshold: 0.12 })
        observer.observe(el)
        fallback = window.setTimeout(revealFocus, 1800)
      }
    },
    [stops, zoomFocus, reduceMotion, lowFx],
  )

  useEffect(() => {
    if (!open) {
      setAutoPlay(false)
      document.querySelectorAll('.walkthrough-active-lens').forEach((node) => {
        node.classList.remove('walkthrough-active-lens')
      })
      return
    }
    focusStop(index)
  }, [open, index, focusStop])

  useEffect(() => {
    if (!open || !autoPlay) return
    const stop = stops[index]
    const section = stop ? document.getElementById(stop.id) : null
    const timers: number[] = []
    let cancelled = false

    // Give every plate a moment to settle, then walk down oversized sections
    // one viewport at a time before advancing to the next chapter.
    const headerHeight = Number.parseFloat(
      window.getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
    ) || 72
    const viewport = Math.max(1, window.innerHeight - headerHeight - 24)
    const overflow = section ? Math.max(0, section.scrollHeight - viewport + 28) : 0
    const stepSize = viewport * 0.76
    const steps = Math.min(5, Math.ceil(overflow / stepSize))
    const visitNext = () => {
      if (!cancelled) setIndex((current) => (current + 1 >= stops.length ? 0 : current + 1))
    }

    timers.push(window.setTimeout(() => {
      if (cancelled || !section) {
        visitNext()
        return
      }
      if (steps === 0) {
        timers.push(window.setTimeout(visitNext, 3500))
        return
      }

      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const startTop = Math.max(0, sectionTop - headerHeight)
      const maxTop = Math.max(startTop, sectionTop + section.scrollHeight - window.innerHeight + 28)
      for (let step = 1; step <= steps; step += 1) {
        timers.push(window.setTimeout(() => {
          if (cancelled) return
          smoothScrollTo(Math.min(startTop + step * stepSize, maxTop))
        }, step * 1550))
      }
      timers.push(window.setTimeout(visitNext, steps * 1550 + 1250))
    }, 1100))

    return () => {
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [open, autoPlay, index, stops])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        setIndex((c) => Math.min(stops.length - 1, c + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIndex((c) => Math.max(0, c - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, stops.length, onClose])

  const current = stops[index] || stops[0]

  return (
    <AnimatePresence>
      {open && current && (
        <motion.aside
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Walkthrough zoom navigator"
          className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,34rem)] rounded-2xl border border-[var(--line-glow)] bg-[var(--bg-elevated)]/95 backdrop-blur-xl p-2.5 sm:p-3 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)]">
                <Compass size={15} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-widest text-[var(--accent)] uppercase">
                    {current.folio} / {String(stops.length - 1).padStart(2, '0')}
                  </span>
                  <span className="hidden sm:inline font-mono text-[10px] text-[var(--muted)] truncate">
                    · Walkthrough Zoom
                  </span>
                </div>
                <p className="font-display text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                  {current.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setZoomFocus((v) => !v)}
                aria-pressed={zoomFocus}
                title={zoomFocus ? 'Zoom lens pulse enabled' : 'Zoom lens pulse paused'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors ${
                  zoomFocus
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]'
                }`}
              >
                <ZoomIn size={14} />
              </button>

              <button
                type="button"
                onClick={() => setIndex((c) => Math.max(0, c - 1))}
                disabled={index === 0}
                aria-label="Previous plate"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-35 hover:border-[var(--accent)] transition-colors"
              >
                <ChevronLeft size={14} />
              </button>

              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? 'Pause auto walkthrough' : 'Play auto walkthrough'}
                title={autoPlay ? 'Pause auto tour' : 'Auto-walkthrough tour'}
                className="inline-flex h-8 px-2.5 items-center justify-center gap-1 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-[11px] font-mono font-bold transition-transform hover:scale-[1.03]"
              >
                {autoPlay ? <Pause size={12} /> : <Play size={12} />}
                <span className="hidden sm:inline">{autoPlay ? 'Pause' : 'Tour'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIndex((c) => Math.min(stops.length - 1, c + 1))}
                disabled={index >= stops.length - 1}
                aria-label="Next plate"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-35 hover:border-[var(--accent)] transition-colors"
              >
                <ChevronRight size={14} />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close walkthrough zoom"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Slim folio progress bar */}
          <div className="mt-2 flex items-center gap-1">
            {stops.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Jump to ${s.title}`}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  i === index
                    ? 'bg-[var(--accent)]'
                    : i < index
                      ? 'bg-[var(--secondary)] opacity-50'
                      : 'bg-[var(--line)] hover:bg-[var(--line-glow)]'
                }`}
              />
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
