'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, MouseEvent, ReactElement } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Menu,
  Moon,
  MousePointer,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Terminal,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react'
import CodeBracketsIcon from '@/components/CodeBracketsIcon'
import ThemeToggle from './ThemeToggle'
import MagneticButton from './animations/MagneticButton'
import { usePwaInstall } from '@/hooks/usePwaInstall'
import { DEFAULT_SECTION_ORDER, mergeSectionOrder } from '@/lib/defaults'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleCustomCursor, toggleLowFx, toggleTheme } from '@/store/features/themeSlice'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { Profile, ReorderableSectionKey } from '@/types/content'

interface HeaderProps {
  profile?: Profile | null
  onOpenPalette?: () => void
  walkthroughOpen?: boolean
  onToggleWalkthrough?: () => void
}

interface NavItem {
  href: string
  label: string
  jp: string
  key: ReorderableSectionKey
}

const NAV_MAP: Record<ReorderableSectionKey, NavItem> = {
  about: { href: '#about', label: 'About', jp: '概要', key: 'about' },
  achievements: { href: '#achievements', label: 'Wins', jp: '実績', key: 'achievements' },
  skills: { href: '#skills', label: 'Skills', jp: 'スキル', key: 'skills' },
  learning: { href: '#learning', label: 'Learning', jp: '学習', key: 'learning' },
  experience: { href: '#experience', label: 'Timeline', jp: '経歴', key: 'experience' },
  projects: { href: '#projects', label: 'Projects', jp: '開発', key: 'projects' },
  anime: { href: '#anime', label: 'Anime', jp: 'アニメ', key: 'anime' },
  novels: { href: '#novels', label: 'Novels', jp: '小説', key: 'novels' },
  contact: { href: '#contact', label: 'Contact', jp: '連絡', key: 'contact' },
}

export default function Header({
  profile,
  onOpenPalette,
  walkthroughOpen = false,
  onToggleWalkthrough,
}: HeaderProps): ReactElement {
  const [open, setOpen] = useState(false)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const prefsRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const customCursor = useAppSelector((s) => s.theme.customCursor)
  const { canInstall, promptInstall } = usePwaInstall()

  const sv = profile?.sectionVisibility
  const order = profile?.sectionOrder?.length ? profile.sectionOrder : DEFAULT_SECTION_ORDER

  const links = useMemo(() => {
    const seen = new Set<ReorderableSectionKey>()
    const ordered: NavItem[] = []
    for (const k of mergeSectionOrder(order)) {
      if (seen.has(k) || !NAV_MAP[k]) continue
      seen.add(k)
      if (!sv || sv[k] !== false) ordered.push(NAV_MAP[k])
    }
    return ordered
  }, [order, sv])

  const brandName =
    profile?.themeConfig?.brandShort ||
    (profile?.name ? profile.name.split(' ')[0].toUpperCase() : 'HARSH')
  const brandTagline = profile?.themeConfig?.brandTagline || '// SOFTWARE ARCHITECT'

  const scrollToTarget = (targetId: string) => {
    const el = document.getElementById(targetId)
    if (el) {
      smoothScrollTo(el)
      setActive(targetId)
    }
  }

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    const targetId = href.slice(1)
    setOpen(false)

    if (pathname !== '/') {
      router.push(`/${href}`)
    } else {
      setTimeout(() => scrollToTarget(targetId), 40)
    }
  }

  useEffect(() => {
    const onDocClick = (e: globalThis.MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  useEffect(() => {
    let rafId = 0
    const updateProgress = () => {
      rafId = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }
      const nextScrolled = window.scrollY > 16
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))
      if (prefsOpen) {
        const pct = Math.round(ratio * 100)
        setProgress((prev) => (prev === pct ? prev : pct))
      }
    }
    const onScrollOrResize = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress)
    }
    updateProgress()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [prefsOpen])

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 140
      const sectionElements = links
        .map(({ href }) => document.querySelector<HTMLElement>(href))
        .filter((el): el is HTMLElement => el !== null)

      if (sectionElements.length && scrollY < sectionElements[0].offsetTop) {
        setActive('')
        return
      }

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const sec = sectionElements[i]
        if (sec.offsetTop <= scrollY) {
          setActive(sec.id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [links])

  return (
    <header className="site-header sticky top-0 z-40" data-scrolled={scrolled ? 'true' : 'false'}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 px-3 py-2 sm:px-6 sm:py-2.5">
        {/* Left: Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0"
          aria-label="Home"
        >
          <div className="nav-brand__mark shrink-0">
            <CodeBracketsIcon size={16} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text)] truncate">
              {brandName}
              <span className="text-[var(--accent)]">.DEV</span>
            </span>
            <span className="font-mono text-[8px] sm:text-[9px] font-bold tracking-widest text-[var(--muted)] uppercase truncate max-w-[125px] sm:max-w-[170px]">
              {brandTagline}
            </span>
          </div>
        </Link>

        {/* Center: Clean Floating Navigation Pill */}
        <nav
          className="hidden lg:flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl p-1 shadow-sm"
          aria-label="Main navigation"
        >
          {links.map((l) => {
            const isActive = active === l.href.slice(1)
            return (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => handleNavClick(e, l.href)}
                style={isActive ? { color: 'var(--on-accent)' } : undefined}
                className={`relative px-2.5 xl:px-3 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold tracking-wide transition-colors whitespace-nowrap no-underline ${
                  isActive
                    ? '!text-[var(--on-accent)]'
                    : 'text-[var(--text)]/80 hover:text-[var(--text)] hover:bg-[var(--surface-soft)]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 rounded-full shadow-sm"
                    style={{
                      background: 'var(--accent)',
                      boxShadow: '0 4px 14px -2px var(--accent-glow)',
                    }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{l.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Right: Focused Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onToggleWalkthrough && (
            <button
              type="button"
              onClick={onToggleWalkthrough}
              aria-pressed={walkthroughOpen}
              title="Interactive Walkthrough Zoom Tour"
              aria-label="Toggle walkthrough zoom"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-mono transition-all ${
                walkthroughOpen
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] font-semibold'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]'
              }`}
            >
              <ZoomIn size={13} />
              <span className="hidden xl:inline text-[11px]">Walkthrough</span>
            </button>
          )}

          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              title="Quick Search (Ctrl+K)"
              aria-label="Open command palette"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)] transition-all"
            >
              <Search size={13} className="text-[var(--accent)]" />
              <span className="hidden xl:inline text-[11px]">Ctrl+K</span>
            </button>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          <button
            type="button"
            onClick={() => dispatch(toggleLowFx())}
            aria-pressed={lowFx}
            aria-label={lowFx ? 'Calm viewing mode is on. Switch to full space effects' : 'Switch to calm viewing mode'}
            title={lowFx ? 'Calm view on — click for full space effects' : 'Calm view off — click to reduce motion'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all ${lowFx ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--secondary)] hover:text-[var(--text)]'}`}
          >
            <Zap size={14} aria-hidden="true" />
          </button>

          {/* Desktop Display Preferences Popover */}
          <div className="relative hidden lg:block" ref={prefsRef}>
            <button
              type="button"
              onClick={() => setPrefsOpen((v) => !v)}
              title="Display & FX Preferences"
              aria-label="Display & FX Preferences"
              aria-expanded={prefsOpen}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                prefsOpen || lowFx
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--secondary)] hover:text-[var(--text)]'
              }`}
            >
              <SlidersHorizontal size={13} />
            </button>

            <AnimatePresence>
              {prefsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-3 shadow-2xl z-50 space-y-2"
                >
                  <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[var(--line)] text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                    <span>Display Controls</span>
                    <span className="text-[var(--secondary)] font-bold">{progress}% read</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(toggleTheme())}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      {mode === 'night' ? <Sun size={13} /> : <Moon size={13} />}
                      <span>Paper Mode</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
                      {mode === 'night' ? 'Dark Paper' : 'White Paper'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch(toggleLowFx())}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Zap size={13} className="text-[var(--accent)]" />
                      <span>Ink &amp; Wash FX</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--secondary)] uppercase">
                      {lowFx ? 'Calm' : 'Full'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch(toggleCustomCursor())}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <MousePointer size={13} className="text-[var(--secondary)]" />
                      <span>Ink Nib Cursor</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
                      {customCursor ? 'On' : 'Off'}
                    </span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <MagneticButton strength={0.18}>
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold font-mono text-[var(--text-secondary)] uppercase tracking-wider transition-all hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              <Terminal size={12} className="text-[var(--accent)]" />
              <span>Admin</span>
            </Link>
          </MagneticButton>

          <button
            type="button"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Thin GPU-composited scroll progress indicator */}
      <div className="h-[2px] w-full bg-[var(--line)] overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--secondary)] to-[var(--tertiary)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            className="lg:hidden border-b border-[var(--line)] bg-[var(--bg-elevated)]/95 backdrop-blur-2xl px-4 py-4 max-h-[calc(100svh-64px)] overflow-y-auto"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => handleNavClick(e, l.href)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold uppercase tracking-wider transition-colors no-underline ${
                    active === l.href.slice(1)
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text)]/85 hover:text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span>{l.label}</span>
                  <span className="font-mono text-[10px] text-[var(--muted)]">{l.jp}</span>
                </a>
              ))}

              <button
                type="button"
                onClick={() => dispatch(toggleLowFx())}
                className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                <span>{lowFx ? 'Low-FX: ON' : 'Ink FX: ON'}</span>
                <Zap size={14} className={lowFx ? 'text-[var(--accent)]' : ''} />
              </button>

              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-bold font-mono text-[var(--accent)] uppercase tracking-wider"
              >
                <Terminal size={14} />
                <span>Admin Console</span>
              </Link>

              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    promptInstall()
                  }}
                  className="col-span-full flex items-center justify-center gap-2 rounded-xl border border-[var(--line-glow)] bg-[var(--accent-soft)] p-3 text-xs font-bold font-mono text-[var(--accent)] uppercase tracking-wider"
                >
                  <Smartphone size={14} />
                  <span>Install Mobile App</span>
                </button>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
