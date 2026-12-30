'use client'

import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

import { useEffect, useMemo, useState, ReactElement, ReactNode } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, List, Share2, X } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import ThemeStudioPopover from '@/components/ThemeStudioPopover'
import { useSiteToast } from '@/components/SiteToast'
import { NovelItem } from '@/types/content'

type ReaderTheme = 'default' | 'paper' | 'sepia' | 'midnight'

const READER_THEME_STYLES: Record<
  ReaderTheme,
  { label: string; cardBg: string; cardText: string; border: string }
> = {
  default: {
    label: 'Site Theme',
    cardBg: 'var(--surface-glass)',
    cardText: 'var(--text)',
    border: 'var(--line)',
  },
  paper: {
    label: 'Paper',
    cardBg: '#fcfaf5',
    cardText: '#1c1917',
    border: 'rgba(28, 25, 23, 0.14)',
  },
  sepia: {
    label: 'Sepia',
    cardBg: '#f4ecd8',
    cardText: '#3b2f23',
    border: 'rgba(59, 47, 35, 0.18)',
  },
  midnight: {
    label: 'Midnight',
    cardBg: '#090c14',
    cardText: '#e2e8f0',
    border: 'rgba(226, 232, 240, 0.14)',
  },
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return <strong key={i}>{tok.slice(2, -2)}</strong>
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return <em key={i}>{tok.slice(1, -1)}</em>
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[0.85em]"
        >
          {tok.slice(1, -1)}
        </code>
      )
    }
    return tok
  })
}

function RichNovelContent({ content, fontSize }: { content: string; fontSize: number }) {
  const blocks = content.split(/\n{2,}/)
  return (
    <div
      className="space-y-4 leading-[1.9] break-words"
      style={{ fontFamily: 'Georgia, serif', fontSize: `${fontSize}px` }}
    >
      {blocks.map((block, idx) => {
        const trimmed = block.trim()
        if (!trimmed) return null
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={idx} className="my-6 border-current opacity-20" />
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="font-display text-xl font-bold pt-2">
              {renderInlineMarkdown(trimmed.slice(3))}
            </h3>
          )
        }
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-[var(--accent)] pl-4 italic opacity-90"
            >
              {renderInlineMarkdown(trimmed.slice(2))}
            </blockquote>
          )
        }
        return (
          <p key={idx} style={{ whiteSpace: 'pre-wrap' }}>
            {renderInlineMarkdown(block)}
          </p>
        )
      })}
    </div>
  )
}

interface NovelReaderClientProps {
  novel: NovelItem | null
}

export default function NovelReaderClient({ novel }: NovelReaderClientProps): ReactElement {
  const [pageIndex, setPageIndex] = useState<number>(0)
  const [direction, setDirection] = useState<number>(1)
  const [fontSize, setFontSize] = useState<number>(17)
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('default')
  const [tocOpen, setTocOpen] = useState<boolean>(false)
  useOverlayScrollLock(tocOpen)
  const { showToast } = useSiteToast()

  useEffect(() => {
    if (!novel) return
    axios.post('/api/analytics', { type: 'novel', id: novel.id }).catch(() => {})

    try {
      const savedFs = Number(localStorage.getItem('novel-reader-font-size'))
      if (savedFs >= 14 && savedFs <= 24) setFontSize(savedFs)
      const savedRt = localStorage.getItem('novel-reader-theme') as ReaderTheme | null
      if (savedRt && READER_THEME_STYLES[savedRt]) setReaderTheme(savedRt)
      const savedPage = Number(localStorage.getItem(`novel-progress-${novel.id}`))
      if (!Number.isNaN(savedPage) && savedPage >= 0 && savedPage < (novel.pages || []).length) {
        setPageIndex(savedPage)
      } else {
        setPageIndex(0)
      }
    } catch {
      setPageIndex(0)
    }
  }, [novel])

  useEffect(() => {
    if (!novel) return
    try {
      localStorage.setItem(`novel-progress-${novel.id}`, String(pageIndex))
    } catch {
      // ignore storage errors
    }
  }, [novel, pageIndex])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && tocOpen) {
        setTocOpen(false)
        return
      }
      if (!novel) return
      const pages = novel.pages || []
      if (e.key === 'ArrowRight' && pageIndex < pages.length - 1) {
        setDirection(1)
        setPageIndex((i) => i + 1)
      }
      if (e.key === 'ArrowLeft' && pageIndex > 0) {
        setDirection(-1)
        setPageIndex((i) => i - 1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [novel, pageIndex, tocOpen])

  const pages = novel?.pages || []
  const page = pages[pageIndex]
  const total = pages.length

  const readingMinutes = useMemo(() => {
    const words = String(page?.content || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length
    return Math.max(1, Math.ceil(words / 200))
  }, [page?.content])

  function adjustFont(delta: number) {
    setFontSize((prev) => {
      const next = Math.min(24, Math.max(14, prev + delta))
      try {
        localStorage.setItem('novel-reader-font-size', String(next))
      } catch {}
      return next
    })
  }

  function changeReaderTheme(t: ReaderTheme) {
    setReaderTheme(t)
    try {
      localStorage.setItem('novel-reader-theme', t)
    } catch {}
  }

  function goNext() {
    if (pageIndex < total - 1) {
      setDirection(1)
      setPageIndex((i) => i + 1)
    }
  }

  function goPrev() {
    if (pageIndex > 0) {
      setDirection(-1)
      setPageIndex((i) => i - 1)
    }
  }

  if (!novel || novel.visible === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[var(--bg)] px-4 text-center">
        <BookOpen size={48} className="text-[var(--muted)] opacity-40" />
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
          Novel Not Found
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          This manuscript does not exist in the archive or is currently hidden.
        </p>
        <Link
          href="/#novels"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Novel Archive
        </Link>
      </div>
    )
  }

  const themeStyle = READER_THEME_STYLES[readerTheme]
  const variants = {
    enter: (d: number) => ({ x: d > 0 ? '40%' : '-40%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? '-40%' : '40%', opacity: 0 }),
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col overflow-x-hidden">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-8 py-3 sm:py-4 border-b border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur-xl">
        <Link
          href="/#novels"
          className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold font-mono text-[var(--muted)] hover:text-[var(--accent)] transition-colors uppercase tracking-wider shrink-0"
        >
          <ArrowLeft size={14} />
          <span className="hidden sm:inline">Novel Archive</span>
          <span className="sm:hidden">Back</span>
        </Link>

        <div className="flex items-center gap-2 min-w-0">
          {novel.coverColor && (
            <div
              className="h-4 w-1.5 rounded-full shrink-0"
              style={{ background: novel.coverColor }}
            />
          )}
          <BookOpen size={16} className="text-[var(--accent)] shrink-0 hidden sm:block" />
          <span className="font-display font-bold text-sm sm:text-base text-[var(--text)] truncate">
            {novel.title}
          </span>
          {novel.jpTitle && (
            <span className="hidden md:block font-mono text-xs text-[var(--muted)] shrink-0">
              {novel.jpTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href)
              showToast('Novel link copied to clipboard!')
            }}
            aria-label="Share novel link"
            title="Share novel link"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Share2 size={13} />
          </button>
          {total > 0 && (
            <button
              type="button"
              onClick={() => setTocOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-mono font-bold text-[var(--text-secondary)] hover:border-[var(--accent)]"
              title="Table of Contents"
            >
              <List size={13} />
              <span className="hidden sm:inline">Chapters</span>
            </button>
          )}
          <span className="font-mono text-xs font-bold text-[var(--accent)] whitespace-nowrap">
            {total > 0 ? `${pageIndex + 1}/${total}` : '0'}
          </span>
          <ThemeStudioPopover compact />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start px-4 sm:px-8 py-6 sm:py-12 max-w-3xl mx-auto w-full">
        {total === 0 ? (
          <div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-8 sm:p-10 text-center">
            <BookOpen size={32} className="mx-auto mb-4 text-[var(--muted)] opacity-40" />
            <p className="text-sm font-semibold text-[var(--text)]">No pages written yet</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Add pages from the admin panel to start reading.
            </p>
          </div>
        ) : (
          <>
            {/* Reader Toolbar */}
            <div className="mb-6 w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] px-3 py-2 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--muted)]">~{readingMinutes} min read</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => adjustFont(-1)}
                    className="px-2 py-1 hover:bg-[var(--accent-soft)] text-[var(--text)]"
                    aria-label="Decrease font size"
                  >
                    A-
                  </button>
                  <span className="px-2 text-[10px] text-[var(--muted)]">{fontSize}px</span>
                  <button
                    type="button"
                    onClick={() => adjustFont(1)}
                    className="px-2 py-1 hover:bg-[var(--accent-soft)] text-[var(--text)]"
                    aria-label="Increase font size"
                  >
                    A+
                  </button>
                </div>

                <select
                  aria-label="Reader color theme"
                  value={readerTheme}
                  onChange={(e) => changeReaderTheme(e.target.value as ReaderTheme)}
                  className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1 text-[11px] text-[var(--text)]"
                >
                  {(Object.keys(READER_THEME_STYLES) as ReaderTheme[]).map((k) => (
                    <option key={k} value={k}>
                      {READER_THEME_STYLES[k].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {page && (
              <div className="mb-5 w-full text-center">
                <p className="font-mono text-xs font-bold tracking-widest text-[var(--accent)] uppercase mb-1">
                  {page.chapter || 'Chapter'}
                </p>
                {page.chapterTitle && (
                  <h1 className="font-display text-xl sm:text-3xl font-bold text-[var(--text)]">
                    {page.chapterTitle}
                  </h1>
                )}
              </div>
            )}

            <div className="relative w-full overflow-hidden">
              <AnimatePresence custom={direction} mode="wait">
                <motion.div
                  key={pageIndex}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  style={{
                    background: themeStyle.cardBg,
                    color: themeStyle.cardText,
                    borderColor: themeStyle.border,
                  }}
                  className="w-full rounded-2xl border backdrop-blur-md p-5 sm:p-10 shadow-2xl"
                >
                  <RichNovelContent content={page?.content || ''} fontSize={fontSize} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full">
              <button
                type="button"
                onClick={goPrev}
                disabled={pageIndex === 0}
                className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={14} />
                Prev
              </button>

              {total <= 15 ? (
                <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-xs">
                  {pages.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setDirection(i > pageIndex ? 1 : -1)
                        setPageIndex(i)
                      }}
                      className={`h-2 rounded-full transition-all ${
                        i === pageIndex
                          ? 'w-6 bg-[var(--accent)]'
                          : 'w-2 bg-[var(--line)] hover:bg-[var(--muted)]'
                      }`}
                      aria-label={`Go to page ${i + 1}`}
                    />
                  ))}
                </div>
              ) : (
                <select
                  aria-label="Jump to page"
                  value={pageIndex}
                  onChange={(e) => {
                    const nextIdx = Number(e.target.value)
                    setDirection(nextIdx > pageIndex ? 1 : -1)
                    setPageIndex(nextIdx)
                  }}
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-mono font-bold text-[var(--text)]"
                >
                  {pages.map((p, i) => (
                    <option key={p.id || i} value={i}>
                      Page {i + 1} — {p.chapter || 'Chapter'}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={goNext}
                disabled={pageIndex === total - 1}
                className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="mt-8 w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs font-mono text-[var(--muted)] text-center">
              <span>By {novel.author || 'Harsh Mani Singh'}</span>
              <span>•</span>
              <span className="text-[var(--accent)] font-bold">{novel.status}</span>
              <span>•</span>
              {(novel.genre || []).map((g) => (
                <span
                  key={g}
                  className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5"
                >
                  {g}
                </span>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Table of Contents Drawer */}
      <AnimatePresence>
        {tocOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
            onClick={() => setTocOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2 }}
              className="h-full w-full max-w-sm border-l border-[var(--line)] bg-[var(--bg-elevated)] p-5 overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--line)]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--text)]">
                    Table of Contents
                  </h2>
                  <p className="font-mono text-[11px] text-[var(--muted)]">{total} pages</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTocOpen(false)}
                  aria-label="Close chapters drawer"
                  className="rounded-lg border border-[var(--line)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-2">
                {pages.map((p, idx) => (
                  <button
                    key={p.id || idx}
                    type="button"
                    onClick={() => {
                      setDirection(idx > pageIndex ? 1 : -1)
                      setPageIndex(idx)
                      setTocOpen(false)
                    }}
                    className={`w-full text-left rounded-xl border p-3 transition-all ${
                      idx === pageIndex
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--accent)]">
                      <span>{p.chapter || 'Chapter'}</span>
                      <span>P{idx + 1}</span>
                    </div>
                    <p className="text-sm font-bold text-[var(--text)] mt-0.5 truncate">
                      {p.chapterTitle || `Page ${idx + 1}`}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
