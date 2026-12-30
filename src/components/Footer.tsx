'use client'

import { ReactElement } from 'react'
import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import MagneticButton from './animations/MagneticButton'
import CodeBracketsIcon from '@/components/CodeBracketsIcon'
import { FooterLineAndWashPanorama } from './LineAndWashArt'
import { DEFAULT_FOOTER_CONFIG } from '@/lib/defaults'
import { THEME_PRESETS } from '@/lib/themePresets'
import { useAppSelector } from '@/store/hooks'
import { Profile } from '@/types/content'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'
import { getProfileSocialLinks, isExternalSocialLink } from '@/lib/profileSocialLinks'

interface FooterProps {
  profile?: Profile | null
}

export default function Footer({ profile }: FooterProps): ReactElement {
  const mode = useAppSelector((s) => s.theme.mode)
  const preset = useAppSelector((s) => s.theme.preset)
  const activePreset = THEME_PRESETS[preset] || THEME_PRESETS['sumi-e']
  const chapterTone = mode === 'night' ? 'night' : 'paper'
  const brandName =
    profile?.themeConfig?.brandShort ||
    (profile?.name ? profile.name.split(' ')[0].toUpperCase() : 'HARSH')
  const brandTagline = profile?.themeConfig?.brandTagline || '// FULL-STACK SOFTWARE ARCHITECT'
  const copyrightNote =
    profile?.footerConfig?.copyrightNote || DEFAULT_FOOTER_CONFIG.copyrightNote
  const statusText = profile?.footerConfig?.statusText || DEFAULT_FOOTER_CONFIG.statusText
  const currentYear = new Date().getFullYear()
  const socialLinks = getProfileSocialLinks(profile)

  const scrollToTop = () => {
    smoothScrollTo(0)
  }

  return (
    <footer
      data-chapter-tone={chapterTone}
      className="chapter-tone footer-colophon relative z-20 overflow-hidden border-t-2 border-[var(--manga-panel-line)] bg-[var(--bg)] text-[var(--text)]"
    >
      {/* Fine top ink hairline rule & colophon chapter label */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-2/3 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-55"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)] uppercase">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-[var(--ui-radius-sm)] bg-[var(--accent)]" aria-hidden="true" />
            <span>COLOPHON // END OF FOLIO</span>
          </span>
          <span lang="ja" className="text-[var(--accent)] font-semibold">
            {activePreset.sealMark} · {activePreset.shortName.toUpperCase()} EDITION
          </span>
        </div>
      </div>

      {/* Editorial Columns & Colophon */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-6 sm:px-6 sm:pt-8 sm:pb-8">
        <div className="flex flex-col xl:flex-row items-center justify-between gap-6 pb-7 border-b border-[var(--line)]">
          <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--ui-radius)] border border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] shadow-sm shrink-0">
              <CodeBracketsIcon size={17} />
            </div>
            <div>
              <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
                {brandName}
                <span className="text-[var(--accent)]">.DEV</span>
              </span>
              <p className="font-mono text-[10px] text-[var(--muted)] tracking-wider uppercase">
                {brandTagline}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 min-[400px]:grid-cols-3 sm:flex sm:w-auto sm:flex-wrap items-center justify-center gap-2 text-xs font-mono">
            {socialLinks.map((link) => {
              const Icon = SOCIAL_ICON_MAP[link.icon] || SOCIAL_ICON_MAP.FaGlobe
              const external = isExternalSocialLink(link.url)
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  aria-label={link.label}
                  title={link.label}
                  className="flex items-center justify-center gap-2 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-md px-3 py-2 sm:py-1.5 text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] transition-all"
                >
                  <Icon size={15} aria-hidden="true" className="text-[var(--accent)]" />
                  <span>{link.label}</span>
                </a>
              )
            })}
          </div>

          <MagneticButton className="w-full xl:w-auto relative z-10" strength={0.2}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex w-full xl:w-auto items-center justify-center gap-2 rounded-[var(--ui-radius)] border border-[var(--manga-panel-line)] bg-[var(--surface-glass)] backdrop-blur-md px-4 py-2.5 sm:py-2 text-xs font-bold text-[var(--text)] hover:text-[var(--on-accent)] hover:bg-[var(--accent)] hover:border-[var(--accent)] transition-all shrink-0 cursor-pointer touch-manipulation"
            >
              <span>Back to top</span>
              <ArrowUp size={13} />
            </button>
          </MagneticButton>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 text-xs font-mono text-[var(--muted)] text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <p className="text-[var(--text-secondary)]">
              © {currentYear} {profile?.name || 'Harsh Mani Singh'}. {copyrightNote}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius-sm)] border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
              <span lang="ja" aria-hidden="true" className="text-[var(--accent)]">{activePreset.sealMark}</span>
              <span>SKIN // {activePreset.shortName.toUpperCase()}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-md px-3 py-1.5">
            <span className="text-[var(--accent)] flex items-center gap-1.5 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              {statusText}
            </span>
            <Link href="/notes" className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors">
              // Tech Notes
            </Link>
            <Link href="/changelog" className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors">
              // Changelog
            </Link>
            <Link href="/resume" className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors">
              // Web Resume
            </Link>
            <Link href="/admin" className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors">
              // Admin Console
            </Link>
          </div>
        </div>
      </div>

      {/* Samurai artwork fills the footer background behind its content. */}
      <FooterLineAndWashPanorama />
    </footer>
  )
}
