'use client'

import { ReactElement } from 'react'
import Image from 'next/image'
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
          <linearGradient id="heroFogWash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--bg)" stopOpacity="0" />
            <stop offset=".48" stopColor="var(--bg)" stopOpacity=".78" />
            <stop offset="1" stopColor="var(--bg)" stopOpacity="0" />
          </linearGradient>
          <pattern id="heroCrossHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--accent)" strokeWidth="0.65" strokeOpacity="0.22" />
          </pattern>
        <clipPath id="hero-ridgeline-ink-mask">
          <circle data-hero-ink-mask cx="280" cy="280" r="420" />
        </clipPath>
        </defs>

        {/* Soft watercolor wash blooms framing the portrait */}
        <g data-ink-wash>
          <ellipse cx="220" cy="185" rx="195" ry="155" fill="url(#heroWashA)" />
          <ellipse cx="355" cy="365" rx="185" ry="150" fill="url(#heroWashB)" />
        </g>

        {/* Original layered sumi-e ridgeline: atmospheric depth behind the portrait. */}
        <g data-hero-landscape clipPath="url(#hero-ridgeline-ink-mask)" fill="var(--manga-ink)" stroke="var(--manga-ink)" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <g data-hero-landscape-layer="far">
            <path d="M4 345 82 281 118 294 194 221 230 242 308 164 347 190 417 126 454 158 556 92V560H4Z" opacity=".1" strokeWidth="2" />
            <path d="m42 320 77-26 75-69 35 20 78-70 39 24 73-56 38 31 99-65" fill="none" opacity=".2" strokeWidth="2.5" />
          </g>
          <g className="hero-fog-layer hero-fog-layer--far" stroke="none">
            <path d="M-50 302c68-26 127-12 185-4 59 8 104-34 177-24 69 9 118 37 194 18 51-13 93-29 117-22v88H-50Z" fill="url(#heroFogWash)" />
          </g>
          <g data-hero-landscape-layer="mid">
            <path d="M0 366c66-26 117-15 174-36 57-22 98-7 152-29 72-30 131-16 230-48v91H0Z" opacity=".075" stroke="none" />
            <path d="M18 382c81-29 136-11 204-39 76-31 162-11 319-58" fill="none" opacity=".2" strokeWidth="1.2" />
          </g>
          <g className="hero-fog-layer hero-fog-layer--near" stroke="none">
            <path d="M-60 363c86-25 145 6 218 3s103-41 178-34 116 35 204 17c45-9 78-25 98-21v82H-60Z" fill="url(#heroFogWash)" />
          </g>
          <g data-hero-landscape-layer="near">
            <path d="M58 360c8-19 7-34 2-48m-2 18-13-12m14 6 13-16m-13 28-15-4m15-5 16-7M484 312c6-22 4-38-2-55m2 20-13-13m13 5 13-17m-13 30-16-4m16-7 17-7" fill="none" opacity=".26" strokeWidth="2.2" />
            <path d="M0 407c81-23 139-8 202-24 93-24 189-16 358-52" fill="none" opacity=".1" strokeWidth="1" />
          </g>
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
 * Footer-owned manga artwork, contained by the footer so it scrolls with the page.
 */
export function FooterLineAndWashPanorama(): ReactElement {
  const mode = useAppSelector((s) => s.theme.mode)
  const profile = useAppSelector((s) => s.content.profile)
  const isNight = mode === 'night'
  const footerArtwork = profile?.themeConfig?.footerArtworkUrl || '/art/ronin-hero.webp'

  return (
    <div
      className="footer-panorama-wrap absolute inset-0 z-0 overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Readability wash lets the full-bleed samurai art sit behind footer content. */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--bg) 94%, transparent) 0%, color-mix(in srgb, var(--bg) 78%, transparent) 34%, color-mix(in srgb, var(--bg) 48%, transparent) 68%, color-mix(in srgb, var(--bg) 28%, transparent) 100%)',
        }}
      />

      <div className="footer-panorama-zoom absolute inset-0 z-10 h-full w-full origin-center">
        <Image
          src={footerArtwork}
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          className={`manga-footer-art block h-full w-full object-cover object-[center_56%] ${isNight ? 'manga-footer-art--night' : ''}`}
        />
      </div>
    </div>
  )
}
