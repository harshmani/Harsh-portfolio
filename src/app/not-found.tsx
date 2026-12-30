import Link from 'next/link'
import { ArrowLeft, BookOpen, Compass, Mail } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center gap-5 bg-[var(--bg)] px-4 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[4px_4px_0_color-mix(in_srgb,var(--manga-panel-shadow)_55%,transparent)]">
        <Compass size={28} />
      </div>

      <span className="anime-badge text-[11px] py-1 px-3">
        ERR // 404 · SECTOR NOT FOUND
      </span>

      <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text)]">
        Lost in Deep Space
      </h1>

      <p className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        The route you requested does not exist or was moved during a recent folio revision.
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
        <Link href="/" className="framer-btn-primary w-full sm:w-auto text-xs sm:text-sm">
          <ArrowLeft size={14} />
          <span>Return to Portfolio</span>
        </Link>
        <Link href="/notes" className="framer-btn-secondary w-full sm:w-auto text-xs sm:text-sm">
          <BookOpen size={14} className="text-[var(--secondary)]" />
          <span>Engineering Notes</span>
        </Link>
        <Link href="/#contact" className="framer-btn-secondary w-full sm:w-auto text-xs sm:text-sm">
          <Mail size={14} className="text-[var(--accent)]" />
          <span>Contact</span>
        </Link>
      </div>
    </main>
  )
}
