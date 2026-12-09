'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, RefreshCw, Wrench } from 'lucide-react'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Route error boundary caught:', error)
  }, [error])

  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center gap-5 bg-[var(--bg)] px-4 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-400 shadow-[0_0_28px_rgba(244,63,94,0.25)]">
        <AlertTriangle size={28} />
      </div>

      <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-400">
        ERR // 500 · SYSTEM FAULT
      </span>

      <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
        Something Went Off-Orbit
      </h1>

      <p className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        An unexpected error occurred — this can also happen briefly while a new deployment is rolling out.
      </p>

      {error?.digest && (
        <p className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)]">
          Reference ID: {error.digest}
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
        <button
          type="button"
          onClick={() => reset()}
          className="framer-btn-primary w-full sm:w-auto text-xs sm:text-sm"
        >
          <RefreshCw size={14} />
          <span>Try Again</span>
        </button>

        <Link href="/" className="framer-btn-secondary w-full sm:w-auto text-xs sm:text-sm">
          <ArrowLeft size={14} className="text-[var(--secondary)]" />
          <span>Return Home</span>
        </Link>

        <Link href="/maintenance" className="framer-btn-secondary w-full sm:w-auto text-xs sm:text-sm">
          <Wrench size={14} className="text-[var(--accent)]" />
          <span>System Status</span>
        </Link>
      </div>
    </main>
  )
}
