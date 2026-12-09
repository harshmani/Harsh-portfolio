'use client'

import Link from 'next/link'
import { ArrowLeft, RefreshCw, Rocket } from 'lucide-react'

export default function MaintenancePage() {
  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center gap-5 bg-[var(--bg)] px-4 py-12 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--line-glow)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_0_28px_var(--accent-glow)]">
        <Rocket size={28} />
      </div>

      <span className="anime-badge text-[11px] py-1 px-3">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
        <span>SYS // DEPLOYING UPDATE</span>
      </span>

      <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
        Scheduled Maintenance in Progress
      </h1>

      <p className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        A fresh build is currently being deployed to the portfolio. Everything will be back online shortly.
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
        <button
          type="button"
          onClick={() => window.location.assign('/')}
          className="framer-btn-primary w-full sm:w-auto text-xs sm:text-sm"
        >
          <RefreshCw size={14} />
          <span>Check Again</span>
        </button>

        <Link href="/" className="framer-btn-secondary w-full sm:w-auto text-xs sm:text-sm">
          <ArrowLeft size={14} className="text-[var(--secondary)]" />
          <span>Try Home</span>
        </Link>
      </div>
    </main>
  )
}
