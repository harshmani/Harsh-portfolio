'use client'

import { ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'
import { THEME_PRESETS } from '@/lib/themePresets'

interface FilmStripProps {
  label?: string
  chapter?: string
  title?: string
}

const CHAPTER_MARKS: Record<string, string> = {
  '00': '始',
  '01': '源',
  '02': '鍛',
  '03': '具',
  '04': '道',
  '05': '匠',
  '06': '書',
  '07': '蔵',
  '08': '便',
  '09': '信',
}

export default function FilmStrip({ label = 'SEC // ARCHIVE', chapter, title }: FilmStripProps): ReactElement {
  const preset = useAppSelector((s) => s.theme.preset)
  const presetSeal = THEME_PRESETS[preset]?.sealMark || '墨'
  const displayLabel = chapter
    ? label.replace(/^(?:SEC|SECTION)\s*\/\/\s*\d+\s*[·:–-]\s*/i, '')
    : label

  return (
    <div className="anime-hud-divider my-2" role="separator" aria-label={chapter ? `Chapter ${chapter}: ${displayLabel}` : displayLabel}>
      <div className="anime-hud-divider__line" />
      <span className="chapter-sword-stroke" aria-hidden="true" />
      <div className="anime-hud-divider__center">
        {/* Soft watercolor wash smudge behind the folio label */}
        <span
          className="pointer-events-none absolute -inset-x-6 -inset-y-2 -z-10 rounded-full blur-md opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, var(--wash-a) 0%, var(--wash-b) 55%, transparent 100%)',
          }}
        />
        <span className="anime-hud-divider__node shrink-0" />
        <span
          lang="ja"
          aria-hidden="true"
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center border border-[var(--accent)] rounded-[var(--ui-radius-sm)] font-serif text-[10px] font-bold text-[var(--accent)]"
        >
          {presetSeal}
        </span>
        {chapter && <span className="manga-chapter-number font-mono text-[10px] tracking-wider">CH. {chapter}</span>}
        {chapter && CHAPTER_MARKS[chapter] && <span className="manga-chapter-kanji" aria-hidden="true">{CHAPTER_MARKS[chapter]}</span>}
        {title && <span className="manga-chapter-title">{title}</span>}
        <span className="manga-chapter-label font-mono text-[10px] tracking-wider">{displayLabel}</span>
        <span className="anime-hud-divider__node shrink-0" />
      </div>
      <div className="anime-hud-divider__line" />
    </div>
  )
}
