'use client'

import { useEffect, useMemo, useState, ReactElement } from 'react'
import { ArrowUp, ZoomIn } from 'lucide-react'
import { DEFAULT_SECTION_ORDER, mergeSectionOrder } from '@/lib/defaults'
import { Profile, ReorderableSectionKey } from '@/types/content'
import { smoothScrollTo } from '@/lib/smoothScroll'

interface SectionProgressRailProps {
  profile?: Profile | null
  walkthroughOpen?: boolean
  onToggleWalkthrough?: () => void
}

const LABELS: Record<ReorderableSectionKey, string> = {
  about: 'About',
  achievements: 'Wins',
  skills: 'Skills',
  learning: 'Learning',
  experience: 'Timeline',
  projects: 'Projects',
  anime: 'Anime',
  novels: 'Novels',
  contact: 'Contact',
}

export default function SectionProgressRail({
  profile,
  walkthroughOpen = false,
  onToggleWalkthrough,
}: SectionProgressRailProps): ReactElement | null {
  const [active, setActive] = useState<string>('top')
  const sv = profile?.sectionVisibility
  const order = profile?.sectionOrder?.length ? profile.sectionOrder : DEFAULT_SECTION_ORDER

  const sections = useMemo(() => {
    const items: Array<{ id: string; code: string; label: string }> = []
    if (!sv || sv.hero !== false) {
      items.push({ id: 'top', code: '00', label: 'Hero' })
    }
    const seen = new Set<ReorderableSectionKey>()
    let num = 1
    for (const k of mergeSectionOrder(order)) {
      if (seen.has(k) || !LABELS[k]) continue
      seen.add(k)
      if (!sv || sv[k] !== false) {
        items.push({
          id: k,
          code: String(num).padStart(2, '0'),
          label: LABELS[k],
        })
        num += 1
      }
    }
    return items
  }, [order, sv])

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 260) {
        setActive('top')
        return
      }
      const scrollY = window.scrollY + window.innerHeight * 0.35
      for (let i = sections.length - 1; i >= 0; i--) {
        const s = sections[i]
        if (s.id === 'top') continue
        const el = document.getElementById(s.id)
        if (el && el.offsetTop <= scrollY) {
          setActive(s.id)
          return
        }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [sections])

  const jumpTo = (id: string) => {
    if (id === 'top') {
      smoothScrollTo(0)
      return
    }
    const el = document.getElementById(id)
    if (el) smoothScrollTo(el)
  }

  return (
    <aside
      aria-label="Section progress rail"
      className="hidden xl:flex fixed right-2.5 2xl:right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1 rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--surface-glass)] backdrop-blur-md px-2 py-2.5 shadow-lg"
    >
      {sections.map((s) => {
        const isActive = active === s.id
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => jumpTo(s.id)}
            aria-label={`Jump to ${s.label}`}
            aria-current={isActive ? 'location' : undefined}
            title={`${s.code} · ${s.label}`}
            className={`manga-chapter-nav group relative flex items-center gap-2 py-1 px-1.5 ${isActive ? 'manga-chapter-nav--active' : ''}`}
          >
            <span
              className={`pointer-events-none rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-bold shadow-md transition-all ${
                isActive
                  ? 'opacity-0 group-hover:opacity-100 text-[var(--accent)]'
                  : 'opacity-0 group-hover:opacity-100 text-[var(--text)]'
              } absolute right-full mr-2 whitespace-nowrap`}
            >
              {s.code} · {s.label}
            </span>
            <span
              className={`font-mono text-[9px] font-bold transition-colors ${
                isActive ? 'text-[var(--on-accent)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
              }`}
            >
              {s.code}
            </span>
            <span
              className={`h-[2px] transition-all ${
                isActive
                  ? 'w-4 bg-[var(--on-accent)]'
                  : 'w-2 bg-[var(--line-glow)] group-hover:w-3 group-hover:bg-[var(--accent)]'
              }`}
            />
          </button>
        )
      })}

      <div className="mt-1 flex w-full flex-col items-center gap-1 border-t border-[var(--line)] pt-1.5">
        {onToggleWalkthrough && (
          <button
            type="button"
            onClick={onToggleWalkthrough}
            aria-pressed={walkthroughOpen}
            title="Walkthrough Zoom Tour"
            aria-label="Toggle walkthrough zoom tour"
            className={`flex h-7 w-full items-center justify-center rounded-[var(--ui-radius-sm)] border transition-colors ${
              walkthroughOpen
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
            }`}
          >
            <ZoomIn size={13} />
          </button>
        )}
        <button
          type="button"
          onClick={() => smoothScrollTo(0)}
          title="Scroll back to top"
          aria-label="Scroll back to top"
          className="flex h-6 w-full items-center justify-center gap-0.5 rounded-[var(--ui-radius-sm)] border border-[var(--line)] bg-[var(--surface)] font-mono text-[9px] font-bold text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <ArrowUp size={11} />
          <span>TOP</span>
        </button>
      </div>
    </aside>
  )
}
