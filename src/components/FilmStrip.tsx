'use client'

import { ReactElement } from 'react'

interface FilmStripProps {
  label?: string
}

export default function FilmStrip({ label = 'SEC // ARCHIVE' }: FilmStripProps): ReactElement {
  return (
    <div className="anime-hud-divider my-2" aria-hidden="true">
      <div className="anime-hud-divider__line" />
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
        <span className="font-mono text-[10px] tracking-wider">{label}</span>
        <span className="anime-hud-divider__node shrink-0" />
      </div>
      <div className="anime-hud-divider__line" />
    </div>
  )
}
