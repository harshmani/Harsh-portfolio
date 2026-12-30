'use client'

import { ReactElement, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, MousePointer, Palette, RotateCcw, SlidersHorizontal, Sun, Type, Zap } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  clearOverride,
  clearPresetOverride,
  clearTypeStyleOverride,
  setPreset,
  setTypeStyle,
  toggleCustomCursor,
  toggleLowFx,
  toggleTheme,
} from '@/store/features/themeSlice'
import { THEME_PRESET_LIST, TypographyStyleId } from '@/lib/themePresets'

interface ThemeStudioPopoverProps {
  progress?: number
  showProgress?: boolean
  compact?: boolean
}

const TYPE_OPTIONS: Array<{ id: TypographyStyleId; label: string }> = [
  { id: 'sumi-e', label: 'Sumi-e' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'modern', label: 'Modern' },
]

export default function ThemeStudioPopover({
  progress = 0,
  showProgress = false,
  compact = false,
}: ThemeStudioPopoverProps): ReactElement {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.theme.mode)
  const preset = useAppSelector((s) => s.theme.preset)
  const isPresetOverride = useAppSelector((s) => s.theme.isPresetOverride)
  const isManualOverride = useAppSelector((s) => s.theme.isManualOverride)
  const typeStyle = useAppSelector((s) => s.theme.typeStyle)
  const isTypeStyleOverride = useAppSelector((s) => s.theme.isTypeStyleOverride)
  const lowFx = useAppSelector((s) => s.theme.lowFx)
  const customCursor = useAppSelector((s) => s.theme.customCursor)

  useEffect(() => {
    if (!open) return
    const onDocClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const hasCustomizations = lowFx || isPresetOverride || isTypeStyleOverride

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Paper & Ink Theme Studio"
        aria-label="Display & Theme Studio"
        aria-expanded={open}
        className={`relative inline-flex h-8 items-center justify-center gap-1.5 rounded-[var(--ui-radius)] border px-2 text-xs font-mono transition-all ${
          open || hasCustomizations
            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]'
        }`}
      >
        <SlidersHorizontal size={13} />
        {!compact && <span className="hidden xl:inline text-[11px]">Studio</span>}
        {hasCustomizations && (
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-label="Theme and display controls"
            className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--bg-elevated)] p-3.5 shadow-2xl z-50 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text)]">
                <Palette size={12} className="text-[var(--accent)]" />
                Paper &amp; Ink Studio
              </span>
              {showProgress ? (
                <span className="text-[var(--accent)] font-bold">{progress}% read</span>
              ) : (
                <span>{preset}</span>
              )}
            </div>

            {/* 4 Theme Presets */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                <span>Theme Skin</span>
                {isPresetOverride && (
                  <button
                    type="button"
                    onClick={() => dispatch(clearPresetOverride())}
                    className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                  >
                    <RotateCcw size={10} />
                    Reset
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {THEME_PRESET_LIST.map((item) => {
                  const active = preset === item.id
                  const accent = mode === 'night' ? item.palette.shuGlowColor : item.palette.sealColor
                  const surface = mode === 'night' ? item.palette.nightWaterColor : item.palette.paperColor
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => dispatch(setPreset(item.id))}
                      aria-pressed={active}
                      className={`flex items-center gap-2 rounded-[var(--ui-radius)] border px-2.5 py-2 text-left transition-all ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                          : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--line-glow)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--ui-radius-sm)] border text-[11px] font-serif font-bold"
                        style={{
                          background: surface,
                          borderColor: accent,
                          color: accent,
                        }}
                      >
                        {item.sealMark}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-semibold">{item.shortName}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Typography Feel */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                <span className="inline-flex items-center gap-1">
                  <Type size={11} />
                  Typography
                </span>
                {isTypeStyleOverride && (
                  <button
                    type="button"
                    onClick={() => dispatch(clearTypeStyleOverride())}
                    className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                  >
                    <RotateCcw size={10} />
                    Reset
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] p-0.5">
                {TYPE_OPTIONS.map((opt) => {
                  const active = typeStyle === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => dispatch(setTypeStyle(opt.id))}
                      aria-pressed={active}
                      className={`rounded-[var(--ui-radius-sm)] px-2 py-1 text-[10px] font-mono font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-1 border-t border-[var(--line)] pt-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => dispatch(toggleTheme())}
                  className="flex flex-1 items-center justify-between rounded-[var(--ui-radius)] px-2 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {mode === 'night' ? <Sun size={13} className="text-[var(--accent)]" /> : <Moon size={13} className="text-[var(--accent)]" />}
                    <span>Surface Mode</span>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
                    {mode === 'night' ? 'Night Ink' : 'Day Paper'}
                  </span>
                </button>
                {isManualOverride && (
                  <button
                    type="button"
                    onClick={() => dispatch(clearOverride())}
                    title="Restore automatic schedule"
                    aria-label="Restore automatic schedule"
                    className="rounded-[var(--ui-radius)] border border-[var(--line)] p-1.5 text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => dispatch(toggleLowFx())}
                className="flex w-full items-center justify-between rounded-[var(--ui-radius)] px-2 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Zap size={13} className="text-[var(--accent)]" />
                  <span>Calm Reading</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--secondary)] uppercase">
                  {lowFx ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => dispatch(toggleCustomCursor())}
                className="flex w-full items-center justify-between rounded-[var(--ui-radius)] px-2 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <MousePointer size={13} className="text-[var(--secondary)]" />
                  <span>Ink Nib Cursor</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
                  {customCursor ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
