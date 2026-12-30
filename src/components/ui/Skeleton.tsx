import type { ReactElement } from 'react'

export function SkeletonBlock({
  className = '',
  subtle = false,
}: {
  className?: string
  subtle?: boolean
}): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={`ui-skeleton ${subtle ? 'ui-skeleton--subtle' : ''} ${className}`}
    />
  )
}

export function HeroAndSectionsSkeleton(): ReactElement {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
    >
      {/* Top Masthead Bar Skeleton */}
      <div className="border-b border-[var(--glass-border)] bg-[var(--glass-base)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-8 w-8" />
            <div className="space-y-1.5">
              <SkeletonBlock className="h-4 w-24" subtle />
              <SkeletonBlock className="h-2.5 w-32" subtle />
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2">
            <SkeletonBlock className="h-8 w-64" subtle />
          </div>
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-8 w-16" subtle />
            <SkeletonBlock className="h-8 w-8" subtle />
            <SkeletonBlock className="h-8 w-16" subtle />
          </div>
        </div>
      </div>

      {/* Hero Stage Skeleton (8pt Grid) */}
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:py-16">
        <div className="space-y-6">
          <SkeletonBlock className="h-6 w-48" subtle />
          <div className="space-y-3">
            <SkeletonBlock className="h-12 w-4/5 sm:h-14" />
            <SkeletonBlock className="h-6 w-3/5" subtle />
          </div>
          <div className="space-y-2 max-w-xl">
            <SkeletonBlock className="h-4 w-full" subtle />
            <SkeletonBlock className="h-4 w-11/12" subtle />
            <SkeletonBlock className="h-4 w-4/5" subtle />
          </div>
          <div className="grid grid-cols-3 gap-4 max-w-lg pt-2">
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <SkeletonBlock className="h-11 w-36" />
            <SkeletonBlock className="h-11 w-36" subtle />
            <SkeletonBlock className="h-11 w-32" subtle />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[360px]">
          <SkeletonBlock className="aspect-[4/4.6] w-full" />
        </div>
      </div>

      {/* Chapter Preview Strip Skeleton */}
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <SkeletonBlock className="h-48" />
          <SkeletonBlock className="h-48" />
        </div>
      </div>
    </div>
  )
}

export function GridArchiveSkeleton({
  badge = 'ARCHIVE',
  cardCount = 6,
}: {
  badge?: string
  cardCount?: number
}): ReactElement {
  return (
    <div aria-busy="true" aria-label={`Loading ${badge}`} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="border-b border-[var(--glass-border)] bg-[var(--glass-base)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <SkeletonBlock className="h-8 w-36" />
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-8 w-20" subtle />
            <SkeletonBlock className="h-8 w-8" subtle />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-4">
          <SkeletonBlock className="h-6 w-32" subtle />
          <SkeletonBlock className="h-10 w-80 max-w-full" />
          <SkeletonBlock className="h-4 w-2/3" subtle />
        </div>

        <div className="flex flex-wrap gap-2">
          <SkeletonBlock className="h-8 w-20" subtle />
          <SkeletonBlock className="h-8 w-28" subtle />
          <SkeletonBlock className="h-8 w-24" subtle />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cardCount }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[var(--ui-radius)] border border-[var(--glass-border)] bg-[var(--glass-base)] p-6 space-y-4"
            >
              <div className="flex justify-between gap-2">
                <SkeletonBlock className="h-4 w-20" subtle />
                <SkeletonBlock className="h-4 w-16" subtle />
              </div>
              <SkeletonBlock className="h-6 w-4/5" />
              <div className="space-y-2">
                <SkeletonBlock className="h-3.5 w-full" subtle />
                <SkeletonBlock className="h-3.5 w-5/6" subtle />
              </div>
              <div className="flex gap-2 pt-2">
                <SkeletonBlock className="h-6 w-16" subtle />
                <SkeletonBlock className="h-6 w-20" subtle />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export function ArticlePageSkeleton({ badge = 'DOCUMENT' }: { badge?: string }): ReactElement {
  return (
    <div aria-busy="true" aria-label={`Loading ${badge}`} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="border-b border-[var(--glass-border)] bg-[var(--glass-base)] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <SkeletonBlock className="h-8 w-36" />
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-8 w-20" subtle />
            <SkeletonBlock className="h-8 w-8" subtle />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-4">
          <SkeletonBlock className="h-6 w-36" subtle />
          <SkeletonBlock className="h-12 w-4/5" />
          <SkeletonBlock className="h-5 w-2/3" subtle />
          <div className="flex gap-3 pt-1">
            <SkeletonBlock className="h-6 w-24" subtle />
            <SkeletonBlock className="h-6 w-24" subtle />
          </div>
        </div>

        <SkeletonBlock className="h-64 w-full" />

        <div className="grid gap-6 md:grid-cols-2">
          <SkeletonBlock className="h-44" />
          <SkeletonBlock className="h-44" />
        </div>

        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-full" subtle />
          <SkeletonBlock className="h-4 w-11/12" subtle />
          <SkeletonBlock className="h-4 w-10/12" subtle />
          <SkeletonBlock className="h-4 w-9/12" subtle />
        </div>
      </main>
    </div>
  )
}

export function ResumePageSkeleton(): ReactElement {
  return (
    <div aria-busy="true" aria-label="Loading resume" className="min-h-screen bg-[var(--bg)] text-[var(--text)] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <SkeletonBlock className="h-24 w-full" />
        <div className="rounded-[var(--ui-radius)] border border-[var(--glass-border)] bg-[var(--glass-elevated)] p-6 sm:p-10 space-y-8">
          <div className="space-y-3 border-b border-[var(--line)] pb-6">
            <SkeletonBlock className="h-10 w-64" />
            <SkeletonBlock className="h-5 w-96 max-w-full" subtle />
            <div className="flex flex-wrap gap-3 pt-2">
              <SkeletonBlock className="h-4 w-40" subtle />
              <SkeletonBlock className="h-4 w-32" subtle />
              <SkeletonBlock className="h-4 w-28" subtle />
            </div>
          </div>
          <div className="space-y-4">
            <SkeletonBlock className="h-6 w-40" />
            <SkeletonBlock className="h-20 w-full" subtle />
          </div>
          <div className="space-y-4">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-28 w-full" subtle />
            <SkeletonBlock className="h-28 w-full" subtle />
          </div>
        </div>
      </div>
    </div>
  )
}

export function AdminConsoleSkeleton(): ReactElement {
  return (
    <div aria-busy="true" aria-label="Loading admin console" className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      <aside className="hidden lg:flex w-[250px] shrink-0 flex-col gap-3 border-r border-[var(--line)] bg-[var(--bg-elevated)] p-4">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--line)]">
          <SkeletonBlock className="h-9 w-9" />
          <div className="space-y-1.5 flex-1">
            <SkeletonBlock className="h-4 w-24" subtle />
            <SkeletonBlock className="h-2.5 w-20" subtle />
          </div>
        </div>
        {Array.from({ length: 10 }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-9 w-full" subtle />
        ))}
      </aside>

      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <SkeletonBlock className="h-8 w-48" />
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-8 w-24" subtle />
            <SkeletonBlock className="h-8 w-24" subtle />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
        </div>
        <SkeletonBlock className="h-72 w-full" />
      </div>
    </div>
  )
}
