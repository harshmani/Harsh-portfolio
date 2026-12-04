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
        <span className="anime-hud-divider__node shrink-0" />
        <span className="font-mono text-[10px] tracking-wider">{label}</span>
        <span className="anime-hud-divider__node shrink-0" />
      </div>
      <div className="anime-hud-divider__line" />
    </div>
  )
}
