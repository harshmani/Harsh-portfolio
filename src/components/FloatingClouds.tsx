'use client'

import { ReactElement } from 'react'

interface FloatingCloudsProps {
  variant?: 'footer' | 'backdrop'
}

/**
 * Multi-layered drifting Pen-and-Ink stippled & watercolor-wash clouds
 * moving smoothly with GPU-only translate3d animations.
 */
export default function FloatingClouds({ variant = 'footer' }: FloatingCloudsProps): ReactElement {
  const isFooter = variant === 'footer'

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${
        isFooter ? 'top-0 h-[58%] z-20' : 'top-[6vh] h-[44vh] z-10'
      }`}
      aria-hidden="true"
    >
      {/* Cloud Bank 1 — wide slow watercolor mist drifting left-to-right */}
      <div className={`floating-cloud cloud-drift-slow ${isFooter ? 'opacity-78' : 'opacity-42'}`}>
        <svg viewBox="0 0 1200 180" fill="none" className="w-[140%] max-w-none h-24 sm:h-32 md:h-36">
          <defs>
            <radialGradient id={`cloudWash1-${variant}`} cx="50%" cy="60%" r="55%">
              <stop offset="0%" stopColor="var(--cloud-fill)" stopOpacity="0.95" />
              <stop offset="68%" stopColor="var(--cloud-tint)" stopOpacity="0.52" />
              <stop offset="100%" stopColor="var(--cloud-tint)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M40 122 C88 86, 165 78, 224 102 C272 56, 368 58, 412 96 C468 74, 535 88, 566 122 Z"
            fill={`url(#cloudWash1-${variant})`}
            stroke="var(--cloud-stroke)"
            strokeWidth="0.9"
            strokeOpacity="0.32"
          />
          <path
            d="M680 132 C725 94, 808 82, 872 108 C928 60, 1020 62, 1068 104 C1122 84, 1175 96, 1196 132 Z"
            fill={`url(#cloudWash1-${variant})`}
            stroke="var(--cloud-stroke)"
            strokeWidth="0.85"
            strokeOpacity="0.28"
          />
        </svg>
      </div>

      {/* Cloud Bank 2 — delicate wispy pen-and-ink cloud band drifting right-to-left */}
      <div className={`floating-cloud cloud-drift-mid absolute top-6 sm:top-10 ${isFooter ? 'opacity-65' : 'opacity-32'}`}>
        <svg viewBox="0 0 1200 150" fill="none" className="w-[140%] max-w-none h-16 sm:h-24 md:h-28">
          <defs>
            <radialGradient id={`cloudWash2-${variant}`} cx="50%" cy="55%" r="55%">
              <stop offset="0%" stopColor="var(--cloud-fill)" stopOpacity="0.9" />
              <stop offset="72%" stopColor="var(--cloud-tint)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--cloud-tint)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M160 100 C210 68, 286 64, 336 86 C378 52, 462 56, 502 90 C542 74, 594 82, 622 100 Z"
            fill={`url(#cloudWash2-${variant})`}
            stroke="var(--cloud-stroke)"
            strokeWidth="0.75"
            strokeOpacity="0.26"
          />
          <path
            d="M840 108 C882 78, 954 74, 996 94 C1038 62, 1112 66, 1152 108 Z"
            fill={`url(#cloudWash2-${variant})`}
            stroke="var(--cloud-stroke)"
            strokeWidth="0.7"
            strokeOpacity="0.22"
          />
        </svg>
      </div>

      {/* Cloud Bank 3 — high wisps drifting softly */}
      <div className={`floating-cloud cloud-drift-fast absolute top-2 ${isFooter ? 'opacity-50' : 'opacity-24'}`}>
        <svg viewBox="0 0 1200 110" fill="none" className="w-[140%] max-w-none h-12 sm:h-16">
          <path
            d="M390 74 C432 52, 492 50, 526 68 C562 46, 616 48, 646 74 Z"
            fill="var(--cloud-fill)"
            fillOpacity="0.55"
            stroke="var(--cloud-stroke)"
            strokeWidth="0.65"
            strokeOpacity="0.2"
          />
          <path
            d="M10 66 C48 48, 96 48, 128 66 Z"
            fill="var(--cloud-fill)"
            fillOpacity="0.45"
            stroke="var(--cloud-stroke)"
            strokeWidth="0.6"
            strokeOpacity="0.18"
          />
        </svg>
      </div>
    </div>
  )
}
