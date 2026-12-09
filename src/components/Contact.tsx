'use client'

import { FormEvent, useState, ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import axios from 'axios'
import {
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Link as LinkIcon,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import TicketButton from './TicketButton'
import MagneticButton from './animations/MagneticButton'
import { useSiteToast } from './SiteToast'
import { DEFAULT_HERO_LABELS, DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { Profile } from '@/types/content'

interface ContactProps {
  profile?: Profile | null
}

export default function Contact({ profile }: ContactProps): ReactElement | null {
  const [copied, setCopied] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [msg, setMsg] = useState('')
  const [website, setWebsite] = useState('')
  const [sending, setSending] = useState(false)
  const [sentStatus, setSentStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const { showToast } = useSiteToast()

  if (!profile) return null

  const h = {
    ...DEFAULT_SECTION_HEADINGS.contact,
    ...(profile.sectionHeadings?.contact || {}),
  }
  const resumeLabel = profile.heroLabels?.resumeButtonLabel || DEFAULT_HERO_LABELS.resumeButtonLabel

  const handleCopyEmail = () => {
    if (profile.email) {
      navigator.clipboard.writeText(profile.email)
      setCopied(true)
      showToast('Email address copied!')
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    setSentStatus(null)
    try {
      await axios.post('/api/contact', {
        name,
        email,
        subject,
        message: msg,
        website,
      })
      setSentStatus({
        ok: true,
        text: 'Transmission received! Your message is encrypted and stored in the admin inbox.',
      })
      setName('')
      setEmail('')
      setSubject('')
      setMsg('')
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { error?: string } } }
      setSentStatus({
        ok: false,
        text: errorObj.response?.data?.error || 'Failed to send message. Please try email directly.',
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <section
      id="contact"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-full max-w-[680px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, var(--accent-soft) 0%, var(--secondary-soft) 45%, transparent 72%)' }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto w-full max-w-4xl">
        <TitleCard className="mb-5 sm:mb-6" eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Left: Quick Contact Links */}
          <div className="space-y-3.5">
            <Reveal>
              <SpotlightCard className="border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--line-glow)]">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider block">
                        Direct Email Address
                      </span>
                      <p className="font-display text-sm sm:text-[0.95rem] font-semibold text-[var(--text)] break-all">
                        {profile.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-all"
                  >
                    {copied ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        <span className="text-emerald-500">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </SpotlightCard>
            </Reveal>

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {profile.phone && (
                <Reveal delay={0.05}>
                  <a
                    href={`tel:${profile.phone}`}
                    className="group flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary-soft)] text-[var(--secondary)] transition-transform duration-200 group-hover:scale-105">
                      <Phone size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        Direct Phone
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)] truncate">
                        {profile.phone}
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.whatsapp && (
                <Reveal delay={0.08}>
                  <a
                    href={
                      profile.whatsapp.startsWith('http')
                        ? profile.whatsapp
                        : `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-emerald-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                      <MessageSquare size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        WhatsApp Chat
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Instant Chat
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.linkedin && (
                <Reveal delay={0.1}>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-sky-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-500">
                      <LinkIcon size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        LinkedIn
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Professional Network
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.github && (
                <Reveal delay={0.12}>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-[var(--accent)] hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                      <GitBranch size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        GitHub Repos
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Open Source & Code
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.instagram && (
                <Reveal delay={0.14}>
                  <a
                    href={profile.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-pink-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-500/10 text-pink-500">
                      <Sparkles size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        Instagram
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Social & Updates
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.facebook && (
                <Reveal delay={0.16}>
                  <a
                    href={profile.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-blue-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                      <ExternalLink size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        Facebook
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Community Profile
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.twitter && (
                <Reveal delay={0.18}>
                  <a
                    href={profile.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-slate-400 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-500/10 text-slate-300">
                      <span className="font-bold text-sm">𝕏</span>
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        X (Twitter)
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Broadcast Stream
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.youtube && (
                <Reveal delay={0.2}>
                  <a
                    href={profile.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-red-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                      <Sparkles size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        YouTube
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Tech Channel
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}

              {profile.discord && (
                <Reveal delay={0.22}>
                  <a
                    href={profile.discord}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all hover:border-indigo-500 hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                      <MessageSquare size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        Discord
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)]">
                        Direct Server
                      </p>
                    </div>
                  </a>
                </Reveal>
              )}
            </div>

            <div className="pt-2">
              <TicketButton label={resumeLabel} className="w-full sm:w-auto" />
            </div>
          </div>

          {/* Right: Direct Transmission Form */}
          <Reveal delay={0.1}>
            <SpotlightCard
              tilt={false}
              className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-5"
            >
              <div className="flex items-center gap-2 mb-3.5">
                <span className="anime-badge anime-badge--cyan text-[10px] py-0.5 px-2.5">
                  <Send size={11} />
                  <span>SEND DIRECT TRANSMISSION</span>
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Role opportunity / Architecture consulting"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Share project scope, timeline, or opportunity details..."
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none resize-y transition-colors"
                  />
                </div>

                <AnimatePresence>
                  {sentStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22 }}
                      className={`rounded-xl border p-3 text-xs font-medium ${
                        sentStatus.ok
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {sentStatus.text}
                    </motion.div>
                  )}
                </AnimatePresence>

                <MagneticButton className="w-full" strength={0.14}>
                  <button
                    type="submit"
                    disabled={sending}
                    className="framer-btn-primary w-full py-2.5 text-xs sm:text-sm disabled:opacity-60"
                  >
                    <Send size={14} />
                    <span>{sending ? 'Transmitting...' : 'Send Message'}</span>
                  </button>
                </MagneticButton>
              </form>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
