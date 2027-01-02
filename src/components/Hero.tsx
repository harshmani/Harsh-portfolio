'use client'

import Image from 'next/image'
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Cpu,
  MapPin,
  Terminal,
  ZoomIn,
} from 'lucide-react'
import { ReactElement, useEffect, useRef, useState } from 'react'

import SpotlightCard from './SpotlightCard'
import TicketButton from './TicketButton'
import MagneticButton from './animations/MagneticButton'
import { DEFAULT_HERO_LABELS } from '@/lib/defaults'
import { Profile } from '@/types/content'
import { scrollToSection } from '@/lib/scrollToSection'
import { gsap, registerGsapMotion, SplitText, useGSAP } from '@/lib/gsapMotion'
import { useAppSelector } from '@/store/hooks'
import { useSafeReducedMotion } from '@/hooks/useSafeReducedMotion'
import { getProfileSocialLinks, isExternalSocialLink } from '@/lib/profileSocialLinks'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'
import CodeBracketsIcon from '@/components/CodeBracketsIcon'
import KineticTypographyBg from '@/components/KineticTypographyBg'
import { THEME_PRESETS } from '@/lib/themePresets'

interface HeroProps {
  profile?: Profile | null
  onOpenTerminal?: () => void
  onOpenRecruiterView?: () => void
  onOpenWalkthrough?: () => void
}

export default function Hero({
  profile,
  onOpenTerminal,
  onOpenRecruiterView,
  onOpenWalkthrough,
}: HeroProps): ReactElement | null {
  const portraitConfigured = profile?.portraitImage || '/harsh-portrait.jpeg'
  const [portraitSrc, setPortraitSrc] = useState(portraitConfigured)
  const [portraitLoaded, setPortraitLoaded] = useState(true)
  const portraitImgRef = useRef<HTMLImageElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const lowFx = useAppSelector((state) => state.theme.lowFx)
  const mode = useAppSelector((state) => state.theme.mode)
  const preset = useAppSelector((state) => state.theme.preset)
  const reducedMotion = useSafeReducedMotion()
  const activePreset = THEME_PRESETS[preset] || THEME_PRESETS['sumi-e']
  const activeSeal = activePreset.sealMark

  useEffect(() => {
    setPortraitSrc(portraitConfigured)
    const img = portraitImgRef.current
    if (img && img.complete && img.naturalWidth > 0) {
      setPortraitLoaded(true)
    } else {
      setPortraitLoaded(false)
    }
  }, [portraitConfigured])

  useGSAP(
    () => {
      const root = heroRef.current
      const heading = root?.querySelector('h1')
      if (!root || !heading || lowFx || reducedMotion) return

      registerGsapMotion()
      const split = new SplitText(heading, { type: 'words', mask: 'words', aria: 'auto' })
      const copyColumn = root.querySelector<HTMLElement>('[data-hero-depth="copy"]')
      const portraitColumn = root.querySelector<HTMLElement>('[data-hero-depth="portrait"]')
      const artwork = root.querySelector<HTMLElement>('[data-hero-artwork]')
      const landscapeLayers = gsap.utils.toArray<SVGElement>('[data-hero-landscape-layer]')
      const parallaxEnabled = profile?.themeConfig?.enableParallax !== false
      const parallaxMultiplier = Math.max(0, Math.min(16, profile?.themeConfig?.parallaxStrength ?? 8)) / 8

      if (artwork && parallaxEnabled) {
        gsap.fromTo(
          artwork,
          { scale: 1.075 },
          {
            scale: 1.015,
            transformOrigin: '50% 50%',
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      const pointerParallax = (parallaxEnabled ? landscapeLayers : []).map((layer, index) => ({
        layer,
        strength: ([5, 8, 11][index] || 5) * parallaxMultiplier,
        xTo: gsap.quickTo(layer, 'x', { duration: 1.15, ease: 'power2.out' }),
        yTo: gsap.quickTo(layer, 'y', { duration: 1.15, ease: 'power2.out' }),
      }))
      if (artwork && parallaxEnabled) {
        pointerParallax.unshift({
          layer: artwork as unknown as SVGElement,
          strength: 4 * parallaxMultiplier,
          xTo: gsap.quickTo(artwork, 'x', { duration: 1.35, ease: 'power2.out' }),
          yTo: gsap.quickTo(artwork, 'y', { duration: 1.35, ease: 'power2.out' }),
        })
      }
      const onHeroPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch' || pointerParallax.length === 0) return
        const bounds = root.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5
        const y = (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5
        pointerParallax.forEach(({ strength, xTo, yTo }) => {
          xTo(-x * strength)
          yTo(-y * strength * 0.55)
        })
      }
      if (window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
        root.addEventListener('pointermove', onHeroPointerMove, { passive: true })
      }

      if (copyColumn && parallaxEnabled) {
        gsap.fromTo(
          copyColumn,
          { y: 8 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        )
      }
      if (portraitColumn && parallaxEnabled) {
        gsap.fromTo(
          portraitColumn,
          { y: 20 },
          {
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.05,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      const intro = gsap.timeline({ delay: 0.04 })
      if (artwork) {
        intro.fromTo(
          artwork,
          { clipPath: 'circle(0% at 42% 50%)' },
          { clipPath: 'circle(115% at 42% 50%)', duration: 1.45, ease: 'power2.inOut' },
          0,
        )
      }
      const inkMask = root.querySelector<SVGCircleElement>('[data-hero-ink-mask]')
      if (inkMask) {
        intro.fromTo(
          inkMask,
          { attr: { r: 0 } },
          { attr: { r: 420 }, duration: 1.05, ease: 'power2.out' },
          0,
        )
      }
      const chapterSeal = root.querySelector<HTMLElement>('[data-hero-seal]')
      if (chapterSeal) {
        intro.fromTo(
          chapterSeal,
          { autoAlpha: 0, scale: 1.28, rotation: -5, transformOrigin: '85% 15%' },
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' },
          0.2,
        )
      }
      intro.from(split.words, {
        yPercent: 58,
        autoAlpha: 0,
        duration: 0.82,
        stagger: 0.085,
        ease: 'power3.inOut',
        clearProps: 'transform,opacity,visibility',
      })
      intro.from(
        root.querySelectorAll(window.matchMedia('(max-width: 767px)').matches
          ? '[data-hero-enter]:not(.hero-actions)'
          : '[data-hero-enter]'),
        {
          autoAlpha: 0,
          y: 16,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power2.out',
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
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
          },
          0.12,
        )
      }

      return () => {
        root.removeEventListener('pointermove', onHeroPointerMove)
        landscapeLayers.forEach((layer) => gsap.killTweensOf(layer))
        split.revert()
      }
    },
    { scope: heroRef, dependencies: [lowFx, reducedMotion, profile?.name, profile?.themeConfig?.enableParallax, profile?.themeConfig?.parallaxStrength], revertOnUpdate: true },
  )

  if (!profile) return null

  const hl = { ...DEFAULT_HERO_LABELS, ...(profile.heroLabels || {}) }
  const socialLinks = getProfileSocialLinks(profile)
  const bypassImageOptimizer =
    portraitSrc.startsWith('data:') || portraitSrc.startsWith('/api/')

  const chapterTone = mode === 'night' ? 'night' : 'paper'

  return (
    <section
      id="hero"
      ref={heroRef}
      data-chapter-tone={chapterTone}
      className="portfolio-section w-full chapter-tone manga-ronin-hero relative overflow-hidden"
    >
      <div className="hero-ronin-art" aria-hidden="true">
        <picture className="hero-ronin-art__picture">
          <source media="(max-width: 767px)" srcSet={profile.themeConfig?.heroArtworkMobileUrl || '/art/ronin-hero-mobile.webp'} />
          <Image
            src={profile.themeConfig?.heroArtworkUrl || '/art/ronin-hero.webp'}
            alt=""
            fill
            priority
            sizes="100vw"
            data-hero-artwork
            className="hero-ronin-art__image"
          />
        </picture>
        <span className="hero-ronin-art__waterline" />
        <span className="hero-ink-mist" />
      </div>
      <KineticTypographyBg profile={profile} />
      <div className="manga-hero-chapter font-mono" data-hero-seal aria-label={`Chapter 00, ${activePreset.shortName} theme`}>
        <span>CH. 00</span>
        <span aria-hidden="true">/</span>
        <span>{activePreset.shortName.toUpperCase()}</span>
      </div>
      <span className="hero-kanji" lang="ja" aria-hidden="true">始</span>
      {/* Subtle watercolor wash ambient pools */}
      <div
        className="pointer-events-none absolute top-1/4 -left-32 h-[320px] w-[320px] sm:h-[480px] sm:w-[480px] rounded-full opacity-55"
        style={{ background: 'radial-gradient(circle, var(--wash-a) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-32 h-[360px] w-[360px] sm:h-[540px] sm:w-[540px] rounded-full opacity-50"
        style={{ background: 'radial-gradient(circle, var(--wash-b) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div className="hero-ink-particles" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>

      <div className="hero-content-stage walkthrough-stage relative z-10 mx-auto grid w-full max-w-6xl items-center gap-7 sm:gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:gap-8">
        {/* Left Column: Editorial Typography & Pen-Ink Stamps */}
        <div data-hero-depth="copy" className="hero-copy-column flex flex-col items-start min-w-0">
          <div className="mb-3 sm:mb-4 flex flex-wrap items-center gap-2 max-w-full">
            <div data-hero-enter className="hero-status flex items-center gap-2 text-[11px] sm:text-xs py-1 px-3 max-w-full">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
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
            <h1 className="hero-name font-display text-3xl min-[400px]:text-4xl sm:text-5xl lg:text-[3.35rem] xl:text-[3.7rem] font-semibold tracking-tight leading-[1.04] text-[var(--text)] break-words">
              {profile.name}
            </h1>
            <div data-hero-enter className="mt-2.5 flex items-center gap-2.5">
              <span
                className="hero-role-rule h-[1.5px] w-7 sm:w-9 shrink-0 bg-[var(--accent)]"
                aria-hidden="true"
              />
              <p className="hero-role font-serif italic text-xs sm:text-sm lg:text-base font-medium tracking-wide text-[var(--accent)]">
                {profile.title}
              </p>
            </div>
          </div>

          <p data-hero-enter className="hero-intro mt-3.5 sm:mt-4 max-w-xl text-sm sm:text-[0.96rem] leading-relaxed text-[var(--text-secondary)]">
            {profile.tagline ||
              'Building high-scale business engines, real-time distributed platforms, and full-stack software architectures with relentless precision.'}
          </p>

          {/* Keep one clear next step close to the role and intro on small screens. */}
          <div data-hero-enter className="hero-primary-action mt-3 sm:hidden">
            <MagneticButton strength={0.2}>
              <TicketButton label={hl.resumeButtonLabel} />
            </MagneticButton>
          </div>

          {profile.bioLine?.trim() && (
            <p data-hero-enter className="hero-bio-line" aria-label="Personal bio">
              {profile.bioLine.trim()}
            </p>
          )}

          <div data-hero-enter className="developer-signature" aria-label={`Developer profile: ${profile.title}`}>
            <span className="developer-signature__keyword">const</span>
            <span className="developer-signature__variable">role</span>
            <span className="developer-signature__operator">=</span>
            <span className="developer-signature__string">&quot;{profile.title}&quot;</span>
            <span className="developer-signature__operator">;</span>
            <span className="developer-signature__comment">// building systems, one commit at a time</span>
          </div>

          {/* Archival Metrics Index */}
          <div data-hero-enter className="hero-metrics mt-4 sm:mt-5 grid grid-cols-3 w-full max-w-lg">
            <div className="hero-metric text-left">
              <p className="font-display text-lg min-[400px]:text-xl sm:text-2xl font-semibold text-[var(--accent)]">
                {profile.experienceYears || '2+ Yrs'}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                {hl.experienceLabel}
              </p>
            </div>
            <div className="hero-metric text-left">
              <p className="font-display text-lg min-[400px]:text-xl sm:text-2xl font-semibold text-[var(--text)]">
                {profile.systemUptime || '99.9%'}
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                {hl.systemUptimeLabel}
              </p>
            </div>
            <div className="hero-metric text-left">
              <p className="font-display text-lg min-[400px]:text-xl sm:text-2xl font-semibold text-[var(--text)]">
                Full-stack
              </p>
              <p className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] truncate">
                Development
              </p>
            </div>
          </div>

          {/* CTAs: 2-tier action hierarchy */}
          <div data-hero-enter className="hero-actions-stack mt-4 sm:mt-5">
            <div className="hero-actions__primary">
              <div className="hidden sm:block">
                <MagneticButton strength={0.2}>
                  <TicketButton label={hl.resumeButtonLabel} />
                </MagneticButton>
              </div>
              <MagneticButton strength={0.2}>
                <button type="button" onClick={onOpenRecruiterView} className="framer-btn-secondary group text-xs sm:text-sm">
                  <span>Recruiter View</span>
                  <ArrowUpRight size={13} aria-hidden="true" className="text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </MagneticButton>
              <a href="#projects" onClick={(event) => { event.preventDefault(); scrollToSection('projects') }} className="framer-btn-secondary group text-xs sm:text-sm">
                <Code2 size={14} className="text-[var(--accent)]" aria-hidden="true" />
                <span>{hl.projectsButtonLabel}</span>
              </a>
            </div>

            <div className="hero-actions__utility">
              <button
                type="button"
                onClick={onOpenTerminal}
                aria-label="Open the interactive developer terminal"
                title="Open developer terminal"
                className="hero-utility-link dev-terminal-launch group"
              >
                <CodeBracketsIcon size={14} className="text-[var(--accent)]" />
                <span className="hidden max-[480px]:inline">Terminal</span>
                <span className="dev-terminal-launch__prompt max-[480px]:hidden" aria-hidden="true">
                  <span className="dev-terminal-launch__user">dev@harsh:~$</span>
                  <span> help</span>
                  <span className="dev-terminal-launch__caret">▌</span>
                </span>
              </button>
              {onOpenWalkthrough && (
                <button type="button" onClick={onOpenWalkthrough} className="hero-utility-link group">
                  <ZoomIn size={13} className="text-[var(--accent)]" aria-hidden="true" />
                  <span>Walkthrough Zoom</span>
                </button>
              )}
              <a href="/resume" className="hero-utility-link group">
                <span>Live Resume</span>
                <ArrowUpRight size={12} className="text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Ink Social Badges */}
          <div data-hero-enter className="hero-socials mt-4 sm:mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-medium text-[var(--text-secondary)]">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[var(--muted)] text-[11px] sm:text-xs">
                <MapPin size={12} className="text-[var(--accent)]" aria-hidden="true" /> {profile.location}
              </span>
            )}

            {socialLinks.map((link, index) => {
              const Icon = SOCIAL_ICON_MAP[link.icon] || SOCIAL_ICON_MAP.FaGlobe
              const external = isExternalSocialLink(link.url)
              return (
                <a
                  key={link.id || `${link.url}-${index}`}
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  aria-label={link.label}
                  className="hero-social-link inline-flex items-center gap-1.5 border-b border-[var(--line)] px-1.5 py-1.5 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:text-xs"
                >
                  <Icon size={12} aria-hidden="true" className="text-[var(--accent)]" />
                  <span>{link.label}</span>
                </a>
              )
            })}
          </div>

          <a
            data-hero-enter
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

        {/* Right Column: Portrait Etching Plate & Line-and-Wash Stage */}
        <div data-hero-depth="portrait" className="hero-stage flex justify-center w-full min-w-0 relative px-2 sm:px-0">
          <div className="hero-portrait-container relative z-10 w-full max-w-[300px] sm:max-w-[350px] lg:max-w-[420px]">
            <div className="hero-portrait-aura" aria-hidden="true" />
            <SpotlightCard className="anime-portrait-frame relative p-2 sm:p-2.5">
              {hl.portraitHudTop && (
                <div className="floating-hud-tag floating-hud-tag--top -top-2.5 left-3 sm:-top-3 sm:-left-3 text-[10px] sm:text-xs">
                  <Terminal size={12} className="text-[var(--accent)]" aria-hidden="true" />
                  <span>{hl.portraitHudTop}</span>
                </div>
              )}

              {hl.portraitHudBottom && (
                <div className="floating-hud-tag floating-hud-tag--bottom -bottom-2.5 right-3 sm:-bottom-3 sm:-right-3 text-[10px] sm:text-xs">
                  <Cpu size={12} className="text-[var(--secondary)]" aria-hidden="true" />
                  <span>{hl.portraitHudBottom}</span>
                </div>
              )}

              <div data-hero-portrait-media className="relative overflow-hidden rounded-[var(--ui-radius)] bg-[var(--surface)] aspect-[4/4.6]">
                {!portraitLoaded && (
                  <div className="ui-skeleton absolute inset-0 z-0 pointer-events-none" aria-hidden="true" />
                )}
                <Image
                  ref={portraitImgRef}
                  src={portraitSrc}
                  alt={profile.name || 'Harsh Mani Singh'}
                  width={440}
                  height={506}
                  priority
                  sizes="(max-width: 640px) 330px, (max-width: 1023px) 380px, 440px"
                  unoptimized={bypassImageOptimizer}
                  className="anime-portrait-img relative z-[1] transition-opacity duration-300"
                  onLoad={() => setPortraitLoaded(true)}
                  onError={() => {
                    if (portraitSrc !== '/harsh-portrait.jpeg') {
                      setPortraitSrc('/harsh-portrait.jpeg')
                    } else {
                      setPortraitLoaded(true)
                    }
                  }}
                />

                {hl.portraitCornerTag && (
                  <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10">
                    <span className="anime-badge bg-[var(--bg-elevated)]/90 text-[9px] sm:text-[10px] py-0.5 px-2 backdrop-blur-md">
                      {/anime|otaku/i.test(hl.portraitCornerTag) ? 'Software Engineer' : hl.portraitCornerTag}
                    </span>
                  </div>
                )}

                <div className="anime-portrait-overlay p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold tracking-widest uppercase" style={{ color: 'var(--portrait-plate-sub)' }}>
                        {hl.portraitOverlayLabel}
                      </p>
                      <p className="font-display text-base sm:text-xl font-semibold mt-0.5" style={{ color: 'var(--portrait-plate-text)' }}>
                        {profile.name}
                      </p>
                    </div>
                    <span className="hero-portrait-seal shrink-0" lang="ja" aria-hidden="true">
                      {activeSeal}
                    </span>
                  </div>
                  <p className="text-xs mt-1 line-clamp-2 leading-relaxed opacity-90" style={{ color: 'var(--portrait-plate-sub)' }}>
                    {/anime|otaku/i.test(hl.portraitOverlayNote) ? 'Building scalable, mission-critical software with precision and focus.' : hl.portraitOverlayNote}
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
