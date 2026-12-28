'use client'

import { ReactElement } from 'react'
import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import MagneticButton from './animations/MagneticButton'
import CodeBracketsIcon from '@/components/CodeBracketsIcon'
import { FooterLineAndWashPanorama } from './LineAndWashArt'
import { DEFAULT_FOOTER_CONFIG } from '@/lib/defaults'
import { Profile } from '@/types/content'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'
import { getProfileSocialLinks, isExternalSocialLink } from '@/lib/profileSocialLinks'

interface FooterProps {
  profile?: Profile | null
}

export default function Footer({ profile }: FooterProps): ReactElement {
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
    <footer className="chapter-tone chapter-tone--night relative z-20 overflow-hidden border-t border-[var(--line)] bg-[var(--bg)]">
      {/* Fine top ink hairline rule */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-2/3 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-45"
        aria-hidden="true"
      />

      {/* Editorial Columns & Colophon */}
      <div className="relative z-10 w-full px-4 pt-8 pb-3 sm:px-8 sm:pt-10 sm:pb-4 lg:px-12 2xl:px-16">
        <div className="flex flex-col xl:flex-row items-center justify-between gap-6 pb-8 border-b border-[var(--line)]">
          <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)] shadow-sm shrink-0">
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
                  className="flex items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface-glass)] px-3 py-2 sm:py-1.5 text-[var(--text-secondary)] hover:text-[var(--manga-ink)] hover:border-[var(--manga-ink)] transition-all"
                >
                  <Icon size={15} aria-hidden="true" className="text-[var(--manga-ink)]" />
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
              className="flex w-full xl:w-auto items-center justify-center gap-2 rounded-xl border border-[var(--line-glow)] bg-[var(--surface-glass)] px-4 py-2.5 sm:py-2 text-xs font-bold text-[var(--text)] hover:text-[var(--on-accent)] hover:bg-[var(--accent)] hover:border-[var(--accent)] transition-all shrink-0 cursor-pointer touch-manipulation"
            >
              <span>Back to top</span>
              <ArrowUp size={13} />
            </button>
          </MagneticButton>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 text-xs font-mono text-[var(--muted)] text-center sm:text-left">
          <p>
            © {currentYear} {profile?.name || 'Harsh Mani Singh'}. {copyrightNote}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="text-[var(--accent)] flex items-center gap-1.5 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              {statusText}
            </span>
            <Link href="/notes" className="hover:text-[var(--accent)] transition-colors">
              // Tech Notes
            </Link>
            <Link href="/changelog" className="hover:text-[var(--accent)] transition-colors">
              // Changelog
            </Link>
            <Link href="/resume" className="hover:text-[var(--accent)] transition-colors">
              // Web Resume
            </Link>
            <Link href="/admin" className="hover:text-[var(--accent)] transition-colors">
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
