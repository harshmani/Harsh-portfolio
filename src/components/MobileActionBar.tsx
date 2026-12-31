'use client'

import { useEffect, useMemo, useState, ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, Download, Mail, Search, Smartphone, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { usePwaInstall } from '@/hooks/usePwaInstall'
import { DEFAULT_SECTION_ORDER, mergeSectionOrder } from '@/lib/defaults'
import { THEME_PRESET_LIST } from '@/lib/themePresets'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setPreset } from '@/store/features/themeSlice'
import { Profile, ReorderableSectionKey } from '@/types/content'
import { scrollToSection } from '@/lib/scrollToSection'
import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

interface MobileActionBarProps {
  profile?: Profile | null
  onOpenPalette: () => void
}

const SECTION_LABELS: Record<ReorderableSectionKey, string> = {
  about: 'About',
  achievements: 'Wins',
  skills: 'Skills',
  learning: 'Learning',
  experience: 'Timeline',
  projects: 'Projects',
  anime: 'Anime Vault',
  novels: 'Novels',
  contact: 'Contact',
}

export default function MobileActionBar({
  profile,
  onOpenPalette,
}: MobileActionBarProps): ReactElement {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dismissedBanner, setDismissedBanner] = useState(true)
  const [heroPassed, setHeroPassed] = useState(false)
  const { canInstall, showIosGuide, setShowIosGuide, promptInstall } = usePwaInstall()
  useOverlayScrollLock(sheetOpen || showIosGuide)
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const preset = useAppSelector((s) => s.theme.preset)
  const sv = profile?.sectionVisibility

  useEffect(() => {
    try {
      setDismissedBanner(sessionStorage.getItem('pwa-banner-dismissed') === '1')
    } catch {
      setDismissedBanner(false)
    }
  }, [])

  useEffect(() => {
    if (!canInstall) return
    const hero = document.getElementById('hero')
    if (!hero || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      setHeroPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    }, { threshold: 0, rootMargin: '-72px 0px 0px' })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [canInstall])

  const dismissInstallBanner = () => {
    setDismissedBanner(true)
    try {
      sessionStorage.setItem('pwa-banner-dismissed', '1')
    } catch {
      // ignore
    }
  }
  const order = profile?.sectionOrder?.length ? profile.sectionOrder : DEFAULT_SECTION_ORDER

  const sections = useMemo(() => {
    const seen = new Set<ReorderableSectionKey>()
    const list: Array<{ id: string; label: string }> = []
    if (!sv || sv.hero !== false) list.push({ id: 'top', label: 'Top' })
    for (const k of mergeSectionOrder(order)) {
      if (seen.has(k) || !SECTION_LABELS[k]) continue
      seen.add(k)
      if (!sv || sv[k] !== false) list.push({ id: k, label: SECTION_LABELS[k] })
    }
    return list
  }, [order, sv])

  const jump = (id: string) => {
    setSheetOpen(false)
    window.setTimeout(() => scrollToSection(id), 60)
  }

  return (
    <>
      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="sm:hidden fixed inset-0 z-40 bg-black/55 backdrop-blur-xs flex items-end justify-center p-3 pb-20"
            onClick={() => setSheetOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Jump to section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="cosmic-modal w-full max-w-sm p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--line)]">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  Jump to Section
                </span>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close section menu"
                  className="rounded-[var(--ui-radius-sm)] border border-[var(--line)] bg-[var(--surface)] p-1 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jump(s.id)}
                    className="rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-left text-xs font-bold text-[var(--text)] active:border-[var(--accent)]"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t border-[var(--line)] pt-2.5">
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Theme Skin
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {THEME_PRESET_LIST.map((item) => {
                    const isCurrent = preset === item.id
                    const swatchAccent = mode === 'night' ? item.palette.shuGlowColor : item.palette.sealColor
                    const swatchPaper = mode === 'night' ? item.palette.nightWaterColor : item.palette.paperColor
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => dispatch(setPreset(item.id))}
                        aria-pressed={isCurrent}
                        className={`flex flex-col items-center gap-1 rounded-[var(--ui-radius)] border py-1.5 px-1 text-[10px] font-mono ${
                          isCurrent
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-bold text-[var(--text)]'
                            : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-4 w-4 items-center justify-center rounded-[var(--ui-radius-sm)] border font-serif text-[10px]"
                          style={{ background: swatchPaper, borderColor: swatchAccent, color: swatchAccent }}
                        >
                          {item.sealMark}
                        </span>
                        <span className="truncate max-w-full">{item.shortName}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setSheetOpen(false)
                    promptInstall()
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-[var(--ui-radius)] border border-[var(--line-glow)] bg-[var(--accent-soft)] px-3 py-2.5 text-xs font-bold text-[var(--accent)]"
                >
                  <Smartphone size={14} />
                  <span>Install App on Home Screen</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {canInstall && heroPassed && !dismissedBanner && !sheetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="mobile-install-banner sm:hidden fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-2 rounded-2xl border border-[var(--line-glow)] bg-[var(--bg-elevated)]/95 px-3 py-2 shadow-2xl backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => promptInstall()}
              className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-[var(--text)]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <Smartphone size={14} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">Install Portfolio App</span>
                <span className="block truncate text-[10px] text-[var(--muted)]">
                  Add to home screen for app mode
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={dismissInstallBanner}
              aria-label="Dismiss install banner"
              className="p-1 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showIosGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:p-4 backdrop-blur-sm"
            onClick={() => setShowIosGuide(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Install on iPhone or iPad"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="max-h-[min(80dvh,34rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
                <span className="font-display text-sm font-bold text-[var(--text)]">
                  Install on iPhone / iPad
                </span>
                <button
                  type="button"
                  onClick={() => setShowIosGuide(false)}
                  aria-label="Close install instructions"
                  className="text-[var(--muted)]"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs text-[var(--text-secondary)] list-decimal pl-4">
                <li>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch it like a native app.</li>
              </ol>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile quick actions"
        className="mobile-action-bar sm:hidden fixed inset-x-0 bottom-0 z-40 w-full border-t border-[var(--line)] bg-[var(--bg-elevated)]/95 backdrop-blur-xl px-2.5 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.45)]"
      >
        <div className="mx-auto flex w-full items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => setSheetOpen((v) => !v)}
            className="mobile-action-bar__button inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-mono font-semibold text-[var(--text)] active:border-[var(--accent)]"
            aria-label="Open section jump menu"
          >
            <Compass size={14} className="shrink-0 text-[var(--accent)]" />
            <span className="mobile-action-bar__label truncate">Sections</span>
          </button>

          <a
            href="#contact"
            onClick={(event) => { event.preventDefault(); jump('contact') }}
            className="mobile-action-bar__button inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 text-[11px] font-semibold text-[var(--text)] no-underline active:border-[var(--accent)]"
            aria-label="Go to contact section"
          >
            <Mail size={14} className="shrink-0 text-[var(--accent)]" />
            <span className="mobile-action-bar__label truncate">Contact</span>
          </a>

          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] text-[var(--text)]"
            aria-label="Quick search"
          >
            <Search size={15} className="shrink-0 text-[var(--accent)]" />
          </button>

          <a
            href="/api/resume"
            className="mobile-action-bar__button inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--ui-radius)] bg-[var(--accent)] px-2 py-1.5 text-[11px] font-semibold text-[var(--on-accent)] no-underline"
            aria-label="Download CV"
          >
            <Download size={13} className="shrink-0" />
            <span>CV</span>
          </a>

          <div id="mobile-music-control" className="mobile-music-control" />
          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </>
  )
}
