'use client'

import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

import { useEffect, useMemo, useState, ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  BookOpen,
  Code2,
  Download,
  Feather,
  Film,
  Layers,
  Moon,
  Palette,
  Search,
  Sun,
  Terminal,
  X,
  Zap,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { setPreset, toggleLowFx, toggleTheme } from '@/store/features/themeSlice'
import { THEME_PRESET_LIST } from '@/lib/themePresets'
import { PublicContent } from '@/types/content'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  content: PublicContent
}

interface PaletteItem {
  id: string
  group: string
  title: string
  subtitle?: string
  icon: ReactElement
  onSelect: () => void
}

export default function CommandPalette({
  open,
  onClose,
  content,
}: CommandPaletteProps): ReactElement | null {
  useOverlayScrollLock(open)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const router = useRouter()
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [open])

  const items = useMemo<PaletteItem[]>(() => {
    const list: PaletteItem[] = []
    const jump = (hash: string) => {
      onClose()
      const el = document.getElementById(hash)
      if (el) smoothScrollTo(el)
      else router.push(`/#${hash}`)
    }

    const sections: Array<{ id: string; label: string; sub: string }> = [
      { id: 'about', label: 'About & Philosophy', sub: 'Origin arc & education' },
      { id: 'achievements', label: 'Production Telemetry', sub: 'Measured impact metrics' },
      { id: 'skills', label: 'Technical Arsenal', sub: 'Stacks, databases & tools' },
      { id: 'experience', label: 'Career Timeline', sub: 'Work experience history' },
      { id: 'projects', label: 'Featured Projects', sub: 'Platforms & modules' },
      { id: 'anime', label: 'Anime Vault', sub: 'Watched series & canon arcs' },
      { id: 'novels', label: 'Novel Codex', sub: 'Original manuscripts' },
      { id: 'contact', label: 'Direct Uplink', sub: 'Email, socials & inquiry form' },
    ]
    sections.forEach((s) => {
      list.push({
        id: `sec-${s.id}`,
        group: 'Sections',
        title: s.label,
        subtitle: s.sub,
        icon: <Feather size={14} className="text-[var(--accent)]" />,
        onSelect: () => jump(s.id),
      })
    })

    list.push(
      {
        id: 'act-cv',
        group: 'Actions',
        title: 'Download Resume PDF',
        subtitle: 'Harsh_Mani_Singh_Resume.pdf',
        icon: <Download size={14} className="text-[var(--secondary)]" />,
        onSelect: () => {
          onClose()
          window.location.href = '/api/resume'
        },
      },
      {
        id: 'act-web-resume',
        group: 'Actions',
        title: 'Live Synced Web Resume (Print / PDF)',
        subtitle: '/resume',
        icon: <BookOpen size={14} className="text-[var(--accent)]" />,
        onSelect: () => {
          onClose()
          router.push('/resume')
        },
      },
      {
        id: 'act-notes',
        group: 'Actions',
        title: 'Technical Notes & Engineering Blog',
        subtitle: '/notes',
        icon: <BookOpen size={14} className="text-[var(--secondary)]" />,
        onSelect: () => {
          onClose()
          router.push('/notes')
        },
      },
      {
        id: 'act-theme',
        group: 'Actions',
        title: mode === 'night' ? 'Switch to Daybreak Paper Mode' : 'Switch to Night Ink Mode',
        subtitle: 'Toggle light & dark paper scheme',
        icon: mode === 'night' ? <Sun size={14} /> : <Moon size={14} />,
        onSelect: () => {
          dispatch(toggleTheme())
          onClose()
        },
      },
      ...THEME_PRESET_LIST.map((presetItem) => ({
        id: `act-preset-${presetItem.id}`,
        group: 'Theme Skins',
        title: `Theme Skin: ${presetItem.name}`,
        subtitle: presetItem.tagline,
        icon: <Palette size={14} className="text-[var(--accent)]" />,
        onSelect: () => {
          dispatch(setPreset(presetItem.id))
          onClose()
        },
      })),
      {
        id: 'act-fx',
        group: 'Actions',
        title: lowFx ? 'Enable Full Ink & Wash FX' : 'Enable Calm / Low-FX Mode',
        subtitle: 'Toggle animated paper washes & walkthrough zoom',
        icon: <Zap size={14} className="text-[var(--accent)]" />,
        onSelect: () => {
          dispatch(toggleLowFx())
          onClose()
        },
      },
      {
        id: 'act-admin',
        group: 'Actions',
        title: 'Open Admin Console',
        subtitle: '/admin',
        icon: <Terminal size={14} className="text-[var(--accent)]" />,
        onSelect: () => {
          onClose()
          router.push('/admin')
        },
      },
    )

    ;(content.projects || [])
      .filter((p) => p.visible !== false)
      .forEach((p) => {
        list.push({
          id: `proj-${p.id}`,
          group: 'Projects',
          title: p.title,
          subtitle: p.tech?.join(' · '),
          icon: <Code2 size={14} className="text-[var(--secondary)]" />,
          onSelect: () => jump('projects'),
        })
      })

    ;(content.notes || [])
      .filter((n) => n.visible !== false)
      .forEach((n) => {
        list.push({
          id: `note-${n.id}`,
          group: 'Engineering Notes',
          title: n.title,
          subtitle: (n.tags || []).join(' · '),
          icon: <BookOpen size={14} className="text-[var(--secondary)]" />,
          onSelect: () => {
            onClose()
            router.push(`/notes/${encodeURIComponent(n.id)}`)
          },
        })
      })

    ;(content.novels || [])
      .filter((n) => n.visible !== false)
      .forEach((n) => {
        list.push({
          id: `novel-${n.id}`,
          group: 'Novels',
          title: n.title,
          subtitle: `${n.pages?.length || 0} pages · ${n.status}`,
          icon: <BookOpen size={14} className="text-[var(--accent)]" />,
          onSelect: () => {
            onClose()
            router.push(`/novels/${n.id}`)
          },
        })
      })

    ;(content.skills?.categories || []).forEach((cat) => {
      list.push({
        id: `skill-${cat.id}`,
        group: 'Skills',
        title: cat.name,
        subtitle: cat.items?.slice(0, 6).join(', '),
        icon: <Layers size={14} className="text-[var(--tertiary)]" />,
        onSelect: () => jump('skills'),
      })
    })

    ;(content.anime?.watchedAnime || []).slice(0, 20).forEach((a) => {
      list.push({
        id: `anime-${a.id}`,
        group: 'Anime Vault',
        title: a.title,
        subtitle: `${a.status || 'Completed'} · ★ ${a.rating || '—'}`,
        icon: <Film size={14} className="text-[var(--secondary)]" />,
        onSelect: () => jump('anime'),
      })
    })

    return list
  }, [content, dispatch, lowFx, mode, onClose, router])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 14)
    return items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          (it.subtitle || '').toLowerCase().includes(q) ||
          it.group.toLowerCase().includes(q),
      )
      .slice(0, 16)
  }, [items, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        )
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault()
        filtered[activeIndex].onSelect()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, activeIndex, onClose])

  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-16 sm:pt-24"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0, scale: 0.96, y: -12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          transition={{ duration: 0.18 }}
          className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
            <Search size={16} className="text-[var(--accent)] shrink-0" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to section, project, skill, novel, or action..."
              className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none border-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close command palette"
              className="rounded-lg p-1 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X size={16} />
            </button>
          </div>

          <div className="max-h-[min(60dvh,calc(100dvh-11rem))] overflow-y-auto overscroll-contain p-2 space-y-1">
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-xs font-mono text-[var(--muted)]">
                No matching items found.
              </div>
            ) : (
              filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    idx === activeIndex
                      ? 'bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)]">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[var(--text)] truncate">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-[11px] font-mono text-[var(--muted)] truncate">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]">
                    {item.group}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="hidden sm:flex items-center justify-between border-t border-[var(--line)] px-4 py-2 text-[10px] font-mono text-[var(--muted)]">
            <span>↑↓ navigate · ↵ select</span>
            <span>ESC to close</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
