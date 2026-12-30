'use client'

import { ReactElement, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import ThemeStudioPopover from '@/components/ThemeStudioPopover'

interface SubpageHeaderProps {
  backHref: string
  backLabel: string
  secondaryLink?: { href: string; label: string }
  actions?: ReactNode
  maxWidthClass?: string
  progress?: number
}

/**
 * Shared sticky masthead for sub-pages (Notes, Case Studies, Novels, Changelog, Playground).
 */
export default function SubpageHeader({
  backHref,
  backLabel,
  secondaryLink,
  actions,
  maxWidthClass = 'max-w-5xl',
  progress,
}: SubpageHeaderProps): ReactElement {
  return (
    <header className="site-header sticky top-0 z-40">
      <div className={`mx-auto flex ${maxWidthClass} items-center justify-between gap-3 px-4 py-2.5 sm:px-6`}>
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href={backHref}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-mono font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:px-3 sm:text-xs"
          >
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>
          {secondaryLink && (
            <Link
              href={secondaryLink.href}
              className="hidden sm:inline-flex min-h-9 items-center rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-mono font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              {secondaryLink.label}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actions}
          <ThemeStudioPopover compact />
          <ThemeToggle />
        </div>
      </div>

      {typeof progress === 'number' && (
        <div className="h-[2px] w-full bg-[var(--line)]">
          <div
            className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--secondary)] transition-[width] duration-150"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      )}
    </header>
  )
}
