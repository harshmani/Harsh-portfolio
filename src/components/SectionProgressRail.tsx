'use client'

import { useEffect, useMemo, useState, ReactElement } from 'react'
import { motion } from 'framer-motion'
import { DEFAULT_SECTION_ORDER } from '@/lib/defaults'
import { Profile, ReorderableSectionKey } from '@/types/content'

interface SectionProgressRailProps {
  profile?: Profile | null
}

const LABELS: Record<ReorderableSectionKey, string> = {
  about: 'About',
  achievements: 'Wins',
  skills: 'Skills',
  experience: 'Timeline',
  projects: 'Projects',
  anime: 'Anime',
  novels: 'Novels',
  contact: 'Contact',
}

export default function SectionProgressRail({
  profile,
}: SectionProgressRailProps): ReactElement | null {
  const [active, setActive] = useState<string>('hero')
  const sv = profile?.sectionVisibility
  const order = profile?.sectionOrder?.length ? profile.sectionOrder : DEFAULT_SECTION_ORDER

  const sections = useMemo(() => {
    const items: Array<{ id: string; code: string; label: string }> = []
    if (!sv || sv.hero !== false) {
      items.push({ id: 'top', code: '00', label: 'Hero' })
    }
    const seen = new Set<ReorderableSectionKey>()
    let num = 1
    for (const k of [...order, ...DEFAULT_SECTION_ORDER]) {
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
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <aside
      aria-label="Section progress rail"
      className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-md px-2 py-2.5 shadow-lg"
    >
      {sections.map((s) => {
        const isActive = active === s.id
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => jumpTo(s.id)}
            aria-label={`Jump to ${s.label}`}
            className="group relative flex min-h-10 items-center gap-2 px-1.5"
            aria-current={isActive ? 'location' : undefined}
          >
            <span
              className={`pointer-events-none rounded-md border border-[var(--line)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-bold shadow-md transition-all ${
                isActive
                  ? 'opacity-100 text-[var(--accent)]'
                  : 'opacity-0 group-hover:opacity-100 text-[var(--text)]'
              } absolute right-full mr-2 whitespace-nowrap`}
            >
              {s.code} · {s.label}
            </span>
            <span
                className={`font-mono text-[11px] font-bold transition-colors ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
              }`}
            >
              {s.code}
            </span>
            {isActive ? (
              <motion.span
                layoutId="section-progress-marker"
                className="h-2 w-4 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]"
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              />
            ) : (
              <span className="h-2 w-2 rounded-full bg-[var(--line)] transition-colors group-hover:bg-[var(--secondary)]" />
            )}
          </button>
        )
      })}
    </aside>
  )
}
