import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-[var(--bg)] px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--line-glow)] bg-[var(--accent-soft)] text-[var(--accent)]">
        <Compass size={26} />
      </div>
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
        ERR // 404
      </p>
      <h1 className="font-display text-3xl sm:text-5xl font-black text-[var(--text)]">
        Sector Not Found
      </h1>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">
        The route you requested does not exist in this archive.
      </p>
      <Link href="/" className="framer-btn-primary text-xs sm:text-sm">
        <ArrowLeft size={14} />
        <span>Return to Portfolio</span>
      </Link>
    </div>
  )
}
