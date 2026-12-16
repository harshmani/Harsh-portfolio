'use client'

import { ReactElement } from 'react'
import { useAppSelector } from '@/store/hooks'

/**
 * Manga-inspired monochrome drafting plate, adapting between white paper with
 * black ink and dark paper with white ink.
 */

export function HeroLineAndWashStage(): ReactElement {
  return (
    <div
      className="cosmic-three-accent flex items-center justify-center"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 560 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[540px] select-none"
      >
        <defs>
          <radialGradient id="heroWashA" cx="35%" cy="30%" r="55%">
            <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.18" />
            <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.07" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroWashB" cx="72%" cy="72%" r="52%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.16" />
            <stop offset="65%" stopColor="var(--secondary)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0" />
          </radialGradient>
          <pattern id="heroCrossHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--accent)" strokeWidth="0.65" strokeOpacity="0.22" />
          </pattern>
        </defs>

        {/* Soft watercolor wash blooms framing the portrait */}
        <g data-ink-wash>
          <ellipse cx="220" cy="185" rx="195" ry="155" fill="url(#heroWashA)" />
          <ellipse cx="355" cy="365" rx="185" ry="150" fill="url(#heroWashB)" />
        </g>

        {/* Subtle Pen-and-Ink Drafting Compass & Etching Marks */}
        <g stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round">
          <circle
            data-ink-draw
            cx="280"
            cy="280"
            r="228"
            strokeWidth="0.85"
            strokeOpacity="0.28"
            strokeDasharray="4 6"
          />
          <circle
            data-ink-draw
            cx="280"
            cy="280"
            r="192"
            strokeWidth="0.7"
            strokeOpacity="0.2"
          />
          <path
            d="M110 405 C154 302, 406 302, 450 405 Z"
            fill="url(#heroCrossHatch)"
            opacity="0.32"
          />
          {/* Corner calligraphic bracket ticks */}
          <path d="M56 76 L56 56 L76 56" strokeWidth="1.2" strokeOpacity="0.52" />
          <path d="M484 56 L504 56 L504 76" strokeWidth="1.2" strokeOpacity="0.52" />
          <path d="M56 484 L56 504 L76 504" strokeWidth="1.2" strokeOpacity="0.52" />
          <path d="M484 504 L504 504 L504 484" strokeWidth="1.2" strokeOpacity="0.52" />
        </g>

        <g fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="9" opacity="0.68">
          <text x="64" y="48">FIG. 01 // ETCHING PLATE</text>
          <text x="392" y="518">LINE &amp; WASH · ARCHIVE</text>
        </g>
      </svg>
    </div>
  )
}

/**
 * Footer-owned manga page artwork. It stays in normal document
 * flow so the landscape travels with the footer instead of sticking to the viewport.
 */
export function FooterLineAndWashPanorama(): ReactElement {
  const mode = useAppSelector((s) => s.theme.mode)
  const isNight = mode === 'night'

  return (
    <div
      className="footer-panorama-wrap absolute inset-0 z-0 overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Seamless paper dissolve into the footer editorial header above */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-24 sm:h-36 md:h-48"
        style={{
          background:
            'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg) 76%, transparent) 36%, color-mix(in srgb, var(--bg) 20%, transparent) 72%, transparent 100%)',
        }}
      />

      <div className="footer-panorama-zoom absolute inset-x-0 bottom-0 z-10 mx-auto h-[clamp(8rem,18vw,13rem)] w-full max-w-3xl origin-bottom">
        <img
          src="/images/manga-footer-original.svg"
          alt=""
          width={1100}
          height={340}
          loading="lazy"
          decoding="async"
          className={`manga-footer-art block w-full h-full object-contain ${isNight ? 'manga-footer-art--night' : ''}`}
        />
      </div>
    </div>
  )
}
