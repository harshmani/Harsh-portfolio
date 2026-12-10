'use client'

import Image from 'next/image'
import dynamic from 'next/dynamic'
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Cpu,
  MapPin,
  Sparkles,
  Terminal,
} from 'lucide-react'
import { ReactElement, useEffect, useRef, useState } from 'react'

import SpotlightCard from './SpotlightCard'
import MagneticButton from './animations/MagneticButton'
import { DEFAULT_HERO_LABELS } from '@/lib/defaults'
import { Profile } from '@/types/content'
import { scrollToSection } from '@/lib/scrollToSection'
import { gsap, registerGsapMotion, SplitText, useGSAP } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'

const CosmicThreeAccent = dynamic(() => import('./CosmicThreeAccent'), { ssr: false })

interface HeroProps {
  profile?: Profile | null
  onOpenTerminal?: () => void
  onOpenRecruiterView?: () => void
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  )
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 13.97c-.25.7-1.44 1.34-2 1.42-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.65-.08.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.17 1.42z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
    </svg>
  )
}

function CosmicCompanion(): ReactElement {
  const [greeting, setGreeting] = useState('Tap to say hello')
  const [excited, setExcited] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current)
  }, [])

  const greet = () => {
    if (resetTimer.current) clearTimeout(resetTimer.current)
    setGreeting((current) => current === 'Tap to say hello' || current === 'Welcome aboard!' ? 'Hey there, explorer!' : 'Welcome aboard!')
    setExcited(true)
    resetTimer.current = setTimeout(() => {
      setGreeting('Tap to say hello')
      setExcited(false)
      resetTimer.current = null
    }, 2600)
  }

  return (
    <button
      type="button"
      className={`cosmic-companion${excited ? ' is-excited' : ''}`}
      onClick={greet}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setExcited(true) }}
      onPointerLeave={() => setExcited(false)}
      aria-label="Cosmic companion. Click or tap to say hello."
    >
      <span className="cosmic-companion__orb" aria-hidden="true">
        <span className="cosmic-companion__shine" />
        <span className="cosmic-companion__eyes"><i /><i /></span>
        <span className="cosmic-companion__smile" />
        <span className="cosmic-companion__spark cosmic-companion__spark--one">✦</span>
        <span className="cosmic-companion__spark cosmic-companion__spark--two">✧</span>
      </span>
      <span className="cosmic-companion__copy">
        <span className="cosmic-companion__name">Nova <span aria-hidden="true">✦</span></span>
        <span className="cosmic-companion__greeting" aria-live="polite">{greeting}</span>
      </span>
    </button>
  )
}

export default function Hero({ profile, onOpenTerminal, onOpenRecruiterView }: HeroProps): ReactElement | null {
  const portraitConfigured = profile?.portraitImage || '/harsh-portrait.jpeg'
  const [portraitSrc, setPortraitSrc] = useState(portraitConfigured)
  const heroRef = useRef<HTMLElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)

  useEffect(() => {
    setPortraitSrc(portraitConfigured)
  }, [portraitConfigured])

  useGSAP(
    () => {
      const root = heroRef.current
      const heading = root?.querySelector('h1')
      if (!root || !heading || lowFx) return

      registerGsapMotion()
      const split = new SplitText(heading, { type: 'chars', mask: 'chars', aria: 'auto' })
      const copyColumn = root.querySelector<HTMLElement>('[data-hero-depth="copy"]')
      const portraitColumn = root.querySelector<HTMLElement>('[data-hero-depth="portrait"]')

      if (copyColumn) {
        gsap.fromTo(copyColumn, { y: 8 }, {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        })
      }
      if (portraitColumn) {
        gsap.fromTo(portraitColumn, { y: 20 }, {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.05,
            invalidateOnRefresh: true,
          },
        })
      }

      const intro = gsap.timeline({ delay: 0.04 })
      intro.from(split.chars, {
        yPercent: 105,
        autoAlpha: 0,
        duration: 0.76,
        stagger: 0.018,
        ease: 'power4.out',
        clearProps: 'transform,opacity,visibility',
      })
      intro.from(
        root.querySelectorAll('[data-hero-enter]'),
        {
          autoAlpha: 0,
          y: 16,
          duration: 0.56,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        },
        '-=0.48',
      )

      const portraitMedia = root.querySelector<HTMLElement>('[data-hero-portrait-media]')
      if (portraitMedia) {
        intro.fromTo(
          portraitMedia,
          { clipPath: 'inset(10% 0% 0% 0%)', scale: 1.06 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: 0.9,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
          },
          0.12,
        )
      }

      return () => {
        split.revert()
      }
    },
    { scope: heroRef, dependencies: [lowFx, profile?.name], revertOnUpdate: true },
  )

  if (!profile) return null

  const hl = { ...DEFAULT_HERO_LABELS, ...(profile.heroLabels || {}) }
  const bypassImageOptimizer =
    portraitSrc.startsWith('data:') || portraitSrc.startsWith('/api/')

  return (
    <section id="hero" ref={heroRef} className="portfolio-section relative overflow-hidden">
      <div
        className="pointer-events-none absolute top-1/4 -left-32 h-[320px] w-[320px] sm:h-[480px] sm:w-[480px] rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-32 h-[360px] w-[360px] sm:h-[540px] sm:w-[540px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, var(--secondary-soft) 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-7 sm:gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:gap-8">
        {/* Left Column */}
        <div data-hero-depth="copy" className="flex flex-col items-start min-w-0">
          <div className="mb-3 sm:mb-4 flex flex-wrap items-center gap-2 max-w-full">
            <div data-hero-enter className="anime-badge flex items-center gap-2 text-[11px] sm:text-xs py-1 px-3 max-w-full">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="truncate">
                {profile.statusText || 'ONLINE // AVAILABLE FOR ROLES'}
              </span>
            </div>
            {hl.jpBadge && (
              <span data-hero-enter className="text-[11px] font-mono font-semibold tracking-wider text-[var(--muted)]">
                {hl.jpBadge}
              </span>
            )}
          </div>

          <div className="w-full">
            <h1 className="font-display text-2xl min-[400px]:text-3xl sm:text-4xl lg:text-5xl xl:text-[3.4rem] font-bold tracking-tight leading-[1.06] text-[var(--text)] break-words">
              {profile.name}
            </h1>
            <div data-hero-enter className="mt-2.5 flex items-center gap-2.5">
              <span
                className="h-[2px] w-6 sm:w-8 shrink-0 bg-gradient-to-r from-[var(--accent)] to-[var(--secondary)]"
                aria-hidden="true"
              />
              <p className="font-mono text-[11px] sm:text-xs lg:text-sm font-medium tracking-wider text-[var(--accent)] uppercase">
                {profile.title}
              </p>
            </div>
          </div>

          <p data-hero-enter className="mt-3.5 sm:mt-4 max-w-xl text-sm sm:text-[0.95rem] leading-relaxed text-[var(--text-secondary)]">
            {profile.tagline ||
              'Building high-scale business engines, real-time distributed platforms, and full-stack software architectures with relentless precision.'}
          </p>

          {/* Metrics Bar */}
          <div data-hero-enter className="mt-4 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-lg">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-2 sm:p-2.5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]">
              <p className="font-display text-base min-[400px]:text-lg sm:text-xl font-semibold text-[var(--accent)]">
                {profile.experienceYears || '2+ Yrs'}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                {hl.experienceLabel}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-2 sm:p-2.5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--secondary)]">
              <p className="font-display text-base min-[400px]:text-lg sm:text-xl font-semibold text-[var(--secondary)]">
                {profile.systemUptime || '99.9%'}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                {hl.systemUptimeLabel}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-2 sm:p-2.5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--tertiary)]">
              <p className="font-display text-base min-[400px]:text-lg sm:text-xl font-semibold text-[var(--tertiary)]">
                {profile.animeLogged || '60+'}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                {hl.animeLoggedLabel}
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div data-hero-enter className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-2.5">
            <CosmicCompanion />
            <MagneticButton strength={0.2}>
              <button type="button" onClick={onOpenRecruiterView} className="framer-btn-primary group text-xs sm:text-sm">
                <span>Recruiter View</span>
                <ArrowUpRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </MagneticButton>
            <button type="button" onClick={onOpenTerminal} className="framer-btn-secondary group text-xs sm:text-sm">
              <Terminal size={14} className="text-[var(--accent)]" aria-hidden="true" />
              <span>Terminal</span>
            </button>
            <a href="/resume" className="framer-btn-secondary group text-xs sm:text-sm">
              <Code2 size={14} className="text-[var(--secondary)]" aria-hidden="true" />
              <span>Live Resume</span>
            </a>
            <a href="#projects" onClick={(event) => { event.preventDefault(); scrollToSection('projects') }} className="framer-btn-secondary group text-xs sm:text-sm">
              <Code2 size={14} className="text-[var(--secondary)]" aria-hidden="true" />
              <span>{hl.projectsButtonLabel}</span>
            </a>
            <a href="#anime" onClick={(event) => { event.preventDefault(); scrollToSection('anime') }} className="framer-btn-secondary group text-xs sm:text-sm">
              <Sparkles size={14} className="text-[var(--accent)]" aria-hidden="true" />
              <span>{hl.animeButtonLabel}</span>
            </a>
          </div>

          {/* Social Badges */}
          <div data-hero-enter className="mt-4 sm:mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-medium text-[var(--text-secondary)]">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[var(--muted)] text-[11px] sm:text-xs">
                <MapPin size={12} className="text-[var(--accent)]" aria-hidden="true" /> {profile.location}
              </span>
            )}

            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
              >
                <LinkedInIcon className="text-[var(--secondary)]" />
                <span>LinkedIn</span>
              </a>
            )}

            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <GitHubIcon className="text-[var(--accent)]" />
                <span>GitHub</span>
              </a>
            )}

            {profile.whatsapp && (
              <a
                href={
                  profile.whatsapp.startsWith('http')
                    ? profile.whatsapp
                    : `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-emerald-500 hover:text-emerald-500"
              >
                <WhatsAppIcon className="text-emerald-500" />
                <span>WhatsApp</span>
              </a>
            )}

            {profile.instagram && (
              <a
                href={profile.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <InstagramIcon className="text-[var(--accent)]" />
                <span>Instagram</span>
              </a>
            )}

            {profile.facebook && (
              <a
                href={profile.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-blue-500 hover:text-blue-500"
              >
                <FacebookIcon className="text-blue-500" />
                <span>Facebook</span>
              </a>
            )}

            {profile.twitter && (
              <a
                href={profile.twitter}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-slate-400 hover:text-slate-300"
              >
                <span className="font-bold text-[11px]" aria-hidden="true">𝕏</span>
                <span>Twitter</span>
              </a>
            )}

            {profile.youtube && (
              <a
                href={profile.youtube}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-red-500 hover:text-red-500"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
                <span>YouTube</span>
              </a>
            )}

            {profile.discord && (
              <a
                href={profile.discord}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] sm:text-xs transition-colors hover:border-indigo-500 hover:text-indigo-500"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
                <span>Discord</span>
              </a>
            )}
          </div>

          <a data-hero-enter
            href="#about"
            onClick={(event) => { event.preventDefault(); scrollToSection('about') }}
            aria-label="Scroll to profile section"
            className="scroll-cue scroll-cue--inline mt-4 hidden sm:inline-flex"
          >
            <span className="scroll-cue__mouse">
              <span className="scroll-cue__dot" />
            </span>
            <span className="scroll-cue__label">{hl.scrollCueLabel}</span>
            <ChevronDown size={13} className="animate-bounce" aria-hidden="true" />
          </a>
        </div>

        {/* Right Column: Portrait Stage */}
        <div data-hero-depth="portrait" className="hero-stage flex justify-center w-full min-w-0 relative px-2 sm:px-0">
          <div className="hero-stage__backdrop" aria-hidden="true" />
          <CosmicThreeAccent />

          <div data-hero-enter className="hero-portrait-container relative z-10 w-full max-w-[300px] sm:max-w-[350px] lg:max-w-[365px]">
            <div className="hero-portrait-aura" aria-hidden="true" />
            <SpotlightCard className="anime-portrait-frame relative p-2 sm:p-2.5">
              {hl.portraitHudTop && (
                <div className="floating-hud-tag floating-hud-tag--top top-3 left-2 sm:top-5 sm:-left-4 text-[10px] sm:text-xs">
                  <Terminal size={12} className="text-[var(--accent)]" aria-hidden="true" />
                  <span>{hl.portraitHudTop}</span>
                </div>
              )}

              {hl.portraitHudBottom && (
                <div className="floating-hud-tag floating-hud-tag--bottom bottom-2 right-2 sm:-bottom-3 sm:-right-3 text-[10px] sm:text-xs">
                  <Cpu size={12} className="text-[var(--secondary)]" aria-hidden="true" />
                  <span>{hl.portraitHudBottom}</span>
                </div>
              )}

              <div data-hero-portrait-media className="relative overflow-hidden rounded-xl bg-[var(--bg-elevated)] aspect-[4/4.6]">
                <Image
                  src={portraitSrc}
                  alt={profile.name || 'Harsh Mani Singh'}
                  width={440}
                  height={506}
                  priority
                  sizes="(max-width: 640px) 330px, 380px"
                  unoptimized={bypassImageOptimizer}
                  className="anime-portrait-img"
                  onError={() => {
                    if (portraitSrc !== '/harsh-portrait.jpeg') {
                      setPortraitSrc('/harsh-portrait.jpeg')
                    }
                  }}
                />

                {hl.portraitCornerTag && (
                  <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10">
                    <span className="anime-badge anime-badge--cyan text-[9px] sm:text-[10px] py-0.5 px-2 backdrop-blur-md">
                      {hl.portraitCornerTag}
                    </span>
                  </div>
                )}

                <div className="anime-portrait-overlay p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-widest text-[var(--secondary)] uppercase">
                    {hl.portraitOverlayLabel}
                  </p>
                  <p className="font-display text-base sm:text-xl font-semibold text-white mt-0.5">
                    {profile.name}
                  </p>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {hl.portraitOverlayNote}
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  )
}
