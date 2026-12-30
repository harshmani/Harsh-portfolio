'use client'

import { ReactElement } from 'react'

/**
 * Lightweight cotton rag paper grain & folio corner registration marks.
 * WebGL rendering is owned solely by SiteArchitecture3DBg so only a single
 * 3D canvas context runs across the entire site.
 */
export default function LineAndWashBackdrop(): ReactElement {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="ambient-light-orb ambient-light-orb--primary" />
      <div className="ambient-light-orb ambient-light-orb--secondary" />
      <div className="manga-background-texture absolute inset-0" />
      <svg
        className="relative z-10 h-full w-full opacity-[0.045]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="cotton-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cotton-paper-grain)" />
      </svg>

      {/* Subtle Printmaker Corner Registration Marks */}
      <div className="hidden sm:block absolute top-16 left-5 h-5 w-5 border-t border-l border-[var(--line-glow)] opacity-45" />
      <div className="hidden sm:block absolute top-16 right-5 h-5 w-5 border-t border-r border-[var(--line-glow)] opacity-45" />
      <div className="hidden sm:block absolute bottom-5 left-5 h-5 w-5 border-b border-l border-[var(--line-glow)] opacity-45" />
      <div className="hidden sm:block absolute bottom-5 right-5 h-5 w-5 border-b border-r border-[var(--line-glow)] opacity-45" />
    </div>
  )
}
