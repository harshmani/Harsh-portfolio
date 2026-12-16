'use client'

import { ReactElement, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Clock, List, Share2 } from 'lucide-react'
import MarkdownArticle from '@/components/MarkdownArticle'
import ThemeToggle from '@/components/ThemeToggle'
import { useSiteToast } from '@/components/SiteToast'
import { estimateReadingMinutes, extractHeadings } from '@/lib/readingTime'
import { EngineeringNote } from '@/types/content'

interface NoteReaderClientProps {
  note: EngineeringNote | null
  adjacent?: { prev?: EngineeringNote | null; next?: EngineeringNote | null }
  related?: EngineeringNote[]
}

export default function NoteReaderClient({
  note,
  adjacent,
  related = [],
}: NoteReaderClientProps): ReactElement {
  const [progress, setProgress] = useState(0)
  const { showToast } = useSiteToast()

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!note) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] px-4 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2">
          Engineering Note Not Found
        </h1>
        <Link href="/notes" className="framer-btn-primary text-xs mt-3">
          <ArrowLeft size={14} />
          <span>Back to Notes</span>
        </Link>
      </div>
    )
  }

  const mins = estimateReadingMinutes(note.content, note.readingMinutes)
  const headings = extractHeadings(note.content)

  const share = () => {
    navigator.clipboard.writeText(window.location.href)
    showToast(`Copied link for "${note.title}"`)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Link
              href="/notes"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] transition-colors"
            >
              <ArrowLeft size={13} />
              <span>All Notes</span>
            </Link>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            >
              Portfolio
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--secondary)] transition-colors cursor-pointer"
            >
              <Share2 size={13} className="text-[var(--secondary)]" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
        <div className="h-[2px] w-full bg-[var(--line)]">
          <div
            className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--secondary)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-6 sm:p-10 shadow-xl">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--muted)] mb-3">
            <span className="inline-flex items-center gap-1 text-[var(--accent)] font-bold">
              <BookOpen size={12} /> ENGINEERING NOTE
            </span>
            <span>·</span>
            <span>{note.publishedAt}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[var(--secondary)] font-bold">
              <Clock size={12} /> {mins} min read
            </span>
          </div>

          <h1 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
            {note.title}
          </h1>
          {note.subtitle && (
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
              {note.subtitle}
            </p>
          )}

          {note.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {note.tags.map((t) => (
                <Link
                  key={t}
                  href={`/?skill=${encodeURIComponent(t)}#projects`}
                  className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 py-0.5 text-xs font-mono text-[var(--text)] hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {headings.length > 1 && (
            <nav
              aria-label="Table of contents"
              className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-2">
                <List size={12} /> Contents
              </div>
              <ul className="space-y-1 text-xs sm:text-sm">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                    >
                      → {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="mt-8 border-t border-[var(--line)] pt-7">
            <MarkdownArticle content={note.content} />
          </div>
        </article>

        {(adjacent?.prev || adjacent?.next) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {adjacent.prev ? (
              <Link
                href={`/notes/${encodeURIComponent(adjacent.prev.id)}`}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 hover:border-[var(--accent)] transition-colors no-underline"
              >
                <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                  ← Previous Note
                </span>
                <p className="mt-1 font-display text-sm font-bold text-[var(--text)]">
                  {adjacent.prev.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
            {adjacent.next && (
              <Link
                href={`/notes/${encodeURIComponent(adjacent.next.id)}`}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 hover:border-[var(--accent)] transition-colors no-underline sm:text-right"
              >
                <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                  Next Note →
                </span>
                <p className="mt-1 font-display text-sm font-bold text-[var(--text)]">
                  {adjacent.next.title}
                </p>
              </Link>
            )}
          </div>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-notes-title">
            <h2 id="related-notes-title" className="mb-3 font-display text-lg font-bold">Related notes</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/notes/${encodeURIComponent(item.id)}`} className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 no-underline transition-colors hover:border-[var(--accent)]">
                  <span className="font-mono text-[10px] text-[var(--muted)]">{estimateReadingMinutes(item.content, item.readingMinutes)} min read</span>
                  <h3 className="mt-1 font-display text-sm font-bold text-[var(--text)]">{item.title}</h3>
                  {item.subtitle && <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{item.subtitle}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
