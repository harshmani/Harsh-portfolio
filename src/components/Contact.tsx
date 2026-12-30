'use client'

import { FormEvent, useState, ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import axios from 'axios'
import {
  Check,
  Copy,
  Mail,
  Phone,
  Send,
} from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import TicketButton from './TicketButton'
import MagneticButton from './animations/MagneticButton'
import { useSiteToast } from './SiteToast'
import { DEFAULT_HERO_LABELS, DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { Profile } from '@/types/content'
import { getProfileEmails, getProfilePhoneNumbers } from '@/lib/profileContacts'
import { getProfileSocialLinks, isExternalSocialLink } from '@/lib/profileSocialLinks'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'

interface ContactProps {
  profile?: Profile | null
}

export default function Contact({ profile }: ContactProps): ReactElement | null {
  const [copiedEmail, setCopiedEmail] = useState('')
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
  const socialLinks = getProfileSocialLinks(profile)
  const emails = getProfileEmails(profile)
  const phoneNumbers = getProfilePhoneNumbers(profile)

  const handleCopyEmail = (address: string) => {
    if (address) {
      navigator.clipboard.writeText(address)
      setCopiedEmail(address)
      showToast('Email address copied!')
      setTimeout(() => setCopiedEmail(''), 2500)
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
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-full max-w-[680px] rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, var(--wash-a) 0%, var(--wash-b) 45%, transparent 72%)' }}
        aria-hidden="true"
      />
      <div className="walkthrough-stage relative z-10 mx-auto w-full max-w-4xl">
        <TitleCard className="mb-5 sm:mb-6" eyebrow={h.eyebrow} title={h.title} kicker={h.kicker} />

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Left: Quick Contact Links */}
          <div className="space-y-3.5">
            {emails.length > 0 && <Reveal>
              <SpotlightCard className="border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--ui-radius)] bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--line-glow)]">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider block">
                        {emails.length > 1 ? 'Email Addresses' : 'Direct Email Address'}
                      </span>
                      <div className="mt-2 space-y-2">
                        {emails.map((address) => (
                          <div key={address} className="flex flex-wrap items-center justify-between gap-2">
                            <a href={`mailto:${address}`} className="font-display text-sm sm:text-[0.95rem] font-semibold text-[var(--text)] break-all hover:text-[var(--accent)]">
                              {address}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyEmail(address)}
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-all"
                            >
                              {copiedEmail === address ? <><Check size={13} className="text-[var(--accent)]" /><span className="text-[var(--accent)]">Copied!</span></> : <><Copy size={13} /><span>Copy</span></>}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                </div>
              </SpotlightCard>
            </Reveal>}

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {phoneNumbers.map((phone, index) => (
                <Reveal key={`${phone}-${index}`} delay={Math.min(0.05 + index * 0.03, 0.2)}>
                  <a
                    href={`tel:${phone}`}
                    className="group flex items-center gap-3 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--ui-radius)] bg-[var(--secondary-soft)] text-[var(--secondary)] transition-transform duration-200 group-hover:scale-105">
                      <Phone size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase block">
                        {phoneNumbers.length > 1 ? `Phone ${index + 1}` : 'Direct Phone'}
                      </span>
                      <p className="font-mono text-xs font-bold text-[var(--text)] truncate">
                        {phone}
                      </p>
                    </div>
                  </a>
                </Reveal>
              ))}

              {socialLinks.map((link, index) => {
                const Icon = SOCIAL_ICON_MAP[link.icon] || SOCIAL_ICON_MAP.FaGlobe
                const external = isExternalSocialLink(link.url)
                return (
                  <Reveal key={link.id || `${link.url}-${index}`} delay={Math.min(0.08 + index * 0.02, 0.3)}>
                    <a
                      href={link.url}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer' : undefined}
                      aria-label={link.label}
                      className="group flex min-w-0 items-center gap-3 rounded-[var(--ui-radius)] border border-[var(--line)] bg-[var(--surface-glass)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--ui-radius)] bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-200 group-hover:scale-105">
                        <Icon size={16} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-sm font-bold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">{link.label}</span>
                      </div>
                    </a>
                  </Reveal>
                )
              })}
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

              <form onSubmit={handleSubmit} className="ui-form space-y-3">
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
                  <label htmlFor="contact-name" className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Role opportunity / Architecture consulting"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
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
                      className={`rounded-[var(--ui-radius)] border p-3 text-xs font-medium ${
                        sentStatus.ok
                          ? 'border-[var(--line-glow)] bg-[var(--accent-soft)] text-[var(--text)]'
                          : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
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
