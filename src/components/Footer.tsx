'use client'

import { ReactElement } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import Link from 'next/link'
import MagneticButton from './animations/MagneticButton'
import { DEFAULT_FOOTER_CONFIG } from '@/lib/defaults'
import { Profile } from '@/types/content'
import { smoothScrollTo } from '@/lib/smoothScroll'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'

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
  const socialLinks = profile?.socialLinks !== undefined
    ? profile.socialLinks.filter((link) => link.label.trim() && link.url.trim())
    : [
        { id: 'linkedin', label: 'LinkedIn', url: profile?.linkedin || '', icon: profile?.socialIcons?.linkedin || 'FaLinkedin' },
        { id: 'github', label: 'GitHub', url: profile?.github || '', icon: profile?.socialIcons?.github || 'FaGithub' },
        {
          id: 'whatsapp',
          label: 'WhatsApp',
          url: profile?.whatsapp
            ? profile.whatsapp.startsWith('http')
              ? profile.whatsapp
              : `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
            : '',
          icon: profile?.socialIcons?.whatsapp || 'FaWhatsapp',
        },
        { id: 'instagram', label: 'Instagram', url: profile?.instagram || '', icon: profile?.socialIcons?.instagram || 'FaInstagram' },
        { id: 'facebook', label: 'Facebook', url: profile?.facebook || '', icon: profile?.socialIcons?.facebook || 'FaFacebook' },
        { id: 'twitter', label: 'X / Twitter', url: profile?.twitter || '', icon: profile?.socialIcons?.twitter || 'FaXTwitter' },
        { id: 'youtube', label: 'YouTube', url: profile?.youtube || '', icon: profile?.socialIcons?.youtube || 'FaYoutube' },
        { id: 'discord', label: 'Discord', url: profile?.discord || '', icon: profile?.socialIcons?.discord || 'FaDiscord' },
      ].filter((link) => link.url.trim())

  const scrollToTop = () => {
    smoothScrollTo(0)
  }

  return (
    <footer className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl">
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-2/3 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-60"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-28 sm:py-12 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[var(--line)]">
          <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--line-glow)] shrink-0">
              <Sparkles size={16} />
            </div>
            <div>
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[var(--text)]">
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
              const external = /^https?:\/\//i.test(link.url)
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  aria-label={link.label}
                  title={link.label}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 sm:py-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--secondary)] transition-all"
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              )
            })}
          </div>
          <MagneticButton className="w-full md:w-auto relative z-10" strength={0.2}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex w-full md:w-auto items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 sm:py-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-all shrink-0 cursor-pointer touch-manipulation"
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
            <span className="text-emerald-500 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {statusText}
            </span>
            <Link href="/notes" className="hover:text-[var(--accent)] transition-colors">
              // Tech Notes
            </Link>
            <Link href="/resume" className="hover:text-[var(--secondary)] transition-colors">
              // Web Resume
            </Link>
            <Link href="/admin" className="hover:text-[var(--accent)] transition-colors">
              // Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
