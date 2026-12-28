'use client'

import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, MouseEvent, ReactElement } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Menu,
  Bookmark,
  BookmarkCheck,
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

interface ReadingSpot {
  id: string
  label: string
  chapter: string
}

const READING_SPOT_KEY = 'harsh-portfolio-reading-spot'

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
  useOverlayScrollLock(open)
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1280px)')
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [activeTone, setActiveTone] = useState<'paper' | 'night'>('paper')
  const [readingSpot, setReadingSpot] = useState<ReadingSpot | null>(null)
  const [offerResume, setOfferResume] = useState(false)
  const prefsRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const customCursor = useAppSelector((s) => s.theme.customCursor)
  const { canInstall, promptInstall } = usePwaInstall()

  useEffect(() => {
    try {
      const saved = localStorage.getItem(READING_SPOT_KEY)
      if (!saved) return
      const parsed = JSON.parse(saved) as ReadingSpot
      if (parsed?.id && parsed?.label && parsed?.chapter) {
        setReadingSpot(parsed)
        setOfferResume(!window.location.hash && window.scrollY < 200)
      }
    } catch {
      try { localStorage.removeItem(READING_SPOT_KEY) } catch { /* Storage may be disabled. */ }
    }
  }, [])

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
      const tone = el.closest<HTMLElement>('[data-chapter-tone]')?.dataset.chapterTone
      setActiveTone(tone === 'night' ? 'night' : 'paper')
    }
  }

  const activeNavItem = links.find((link) => link.href.slice(1) === active)
  const activeChapter = activeNavItem
    ? String(links.findIndex((link) => link.key === activeNavItem.key) + 1).padStart(2, '0')
    : '00'

  const toggleReadingBookmark = () => {
    if (!activeNavItem) return
    if (readingSpot?.id === activeNavItem.key) {
      try { localStorage.removeItem(READING_SPOT_KEY) } catch { /* In-memory state still updates. */ }
      setReadingSpot(null)
      return
    }
    const nextSpot = { id: activeNavItem.key, label: activeNavItem.label, chapter: activeChapter }
    try { localStorage.setItem(READING_SPOT_KEY, JSON.stringify(nextSpot)) } catch { /* Keep this usable if storage is disabled. */ }
    setReadingSpot(nextSpot)
    setOfferResume(false)
  }

  const resumeReadingBookmark = () => {
    if (!readingSpot) return
    const target = document.getElementById(readingSpot.id)
    if (!target) {
      try { localStorage.removeItem(READING_SPOT_KEY) } catch { /* Storage may be disabled. */ }
      setReadingSpot(null)
      setOfferResume(false)
      return
    }
    smoothScrollTo(target)
    setOfferResume(false)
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
        setActiveTone('paper')
        return
      }

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const sec = sectionElements[i]
        if (sec.offsetTop <= scrollY) {
          setActive(sec.id)
          const tone = sec.closest<HTMLElement>('[data-chapter-tone]')?.dataset.chapterTone
          setActiveTone(tone === 'night' ? 'night' : 'paper')
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [links])

  return (
    <header
      className="site-header sticky top-0 z-40"
      data-scrolled={scrolled ? 'true' : 'false'}
      data-chapter-tone={activeTone}
    >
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
            <span className="font-display text-sm sm:text-base font-bold tracking-tight !text-[var(--text)] truncate">
              {brandName}
              <span className="text-[var(--accent)]">.DEV</span>
            </span>
            <span className="font-mono text-[8px] sm:text-[9px] font-bold tracking-widest !text-[var(--muted)] uppercase truncate max-w-[78px] min-[400px]:max-w-[125px] sm:max-w-[170px]">
              {brandTagline}
            </span>
          </div>
        </Link>

        {/* Center: Clean Floating Navigation Pill */}
        <nav
          className="hidden min-[1280px]:flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl p-1 shadow-sm"
          aria-label="Main navigation"
        >
          {links.map((l) => {
            const isActive = active === l.href.slice(1)
            return (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => handleNavClick(e, l.href)}
                className={`manga-ink-link relative px-2.5 xl:px-3 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold tracking-wide transition-colors whitespace-nowrap no-underline ${
                  isActive
                    ? '!text-[var(--on-accent)]'
                    : '!text-[var(--text)] hover:!text-[var(--accent)] hover:bg-[var(--surface-soft)]'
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
            aria-label={lowFx ? 'Calm reading is on. Switch to full motion' : 'Turn on Calm Reading'}
            title={lowFx ? 'Calm Reading · On' : 'Calm Reading · Off'}
            className={`hidden min-[381px]:inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all ${lowFx ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--secondary)] hover:text-[var(--text)]'}`}
          >
            <Zap size={14} aria-hidden="true" />
          </button>

          {/* Desktop Display Preferences Popover */}
          <div className="relative hidden min-[1280px]:block" ref={prefsRef}>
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
                      <span>Calm Reading</span>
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
              className="hidden min-[1280px]:inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold font-mono !text-[var(--text)] uppercase tracking-wider transition-all hover:border-[var(--accent)] hover:!text-[var(--accent)]"
            >
              <Terminal size={12} className="text-[var(--accent)]" />
              <span>Admin</span>
            </Link>
          </MagneticButton>

          <button
            type="button"
            className="inline-flex min-[1280px]:hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-mobile-navigation"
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

      {!open && offerResume && readingSpot ? (
        <div className="manga-sticky-indicator manga-sticky-indicator--resume" role="status">
          <span className="manga-sticky-indicator__chapter">BOOKMARK</span>
          <span className="truncate">{readingSpot.label}</span>
          <button type="button" onClick={resumeReadingBookmark} className="manga-ink-link" aria-label={`Resume reading at ${readingSpot.label}`}>
            Resume
          </button>
          <button type="button" onClick={() => setOfferResume(false)} aria-label="Dismiss reading bookmark"><X size={13} /></button>
        </div>
      ) : !open && scrolled && activeNavItem ? (
        <div className="manga-sticky-indicator">
          <span className="manga-sticky-indicator__chapter">CH. {activeChapter}</span>
          <span className="truncate">{activeNavItem.label}</span>
          <button
            type="button"
            onClick={toggleReadingBookmark}
            className="manga-sticky-indicator__bookmark"
            aria-label={readingSpot?.id === activeNavItem.key ? 'Remove bookmark from this chapter' : 'Bookmark this chapter'}
            title={readingSpot?.id === activeNavItem.key ? 'Remove saved chapter' : 'Save reading position'}
          >
            {readingSpot?.id === activeNavItem.key ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
          </button>
        </div>
      ) : null}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-mobile-navigation"
            className="site-mobile-nav min-[1280px]:hidden border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-2xl px-4 py-3 max-h-[calc(100svh-64px)] overflow-y-auto"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="grid grid-cols-1 gap-1.5">
              {links.map((l, index) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => handleNavClick(e, l.href)}
                  aria-current={active === l.href.slice(1) ? 'location' : undefined}
                  className={`flex min-h-11 items-center gap-3 border-b px-2 py-2.5 text-sm font-semibold transition-colors no-underline ${
                    active === l.href.slice(1)
                      ? 'manga-chapter-nav--active border-l-2 border-[var(--accent)]'
                      : 'border-[var(--line)] !text-[var(--text)] hover:border-[var(--accent)] hover:!text-[var(--accent)]'
                  }`}
                >
                  <span className="w-7 shrink-0 font-mono text-[10px] tracking-wider text-[var(--accent)]">{String(index + 1).padStart(2, '0')}</span>
                  <span>{l.label}</span>
                  <span lang="ja" aria-hidden="true" className="ml-auto font-display text-xs text-[var(--muted)]">{l.jp}</span>
                </a>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => dispatch(toggleLowFx())}
                className="flex min-h-11 items-center justify-between border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-semibold uppercase tracking-wider !text-[var(--text)]"
              >
                <span>Calm Reading: {lowFx ? 'ON' : 'OFF'}</span>
                <Zap size={14} className={lowFx ? 'text-[var(--accent)]' : ''} />
              </button>

              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center gap-2 border border-[var(--line)] bg-[var(--surface)] p-3 text-xs font-bold font-mono !text-[var(--accent)] uppercase tracking-wider"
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
                  className="col-span-full flex min-h-11 items-center justify-center gap-2 border border-[var(--line-glow)] bg-[var(--accent-soft)] p-3 text-xs font-bold font-mono !text-[var(--accent)] uppercase tracking-wider"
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
