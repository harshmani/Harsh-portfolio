'use client'

import { ReactElement, useEffect } from 'react'
import { ArrowDownToLine, ArrowUpRight, Mail, MapPin, Phone, X } from 'lucide-react'
import { PublicContent } from '@/types/content'
import { getProfileEmails, getProfilePhoneNumbers } from '@/lib/profileContacts'
import { useOverlayScrollLock } from '@/hooks/useOverlayScrollLock'

interface RecruiterQuickViewProps { open: boolean; onClose: () => void; content: PublicContent }

export default function RecruiterQuickView({ open, onClose, content }: RecruiterQuickViewProps): ReactElement | null {
  useOverlayScrollLock(open)
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null

  const { profile, skills, experience, achievements, projects } = content
  const visibleProjects = projects.filter((project) => project.visible !== false).slice(0, 4)
  const visibleExperience = experience.slice(0, 2)
  return (
    <div className="cosmic-terminal-backdrop fixed inset-0 z-[90] overflow-y-auto overscroll-contain p-2 sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="recruiter-title" className="cosmic-modal mx-auto my-2 max-h-[calc(100dvh-1rem)] w-full max-w-5xl overflow-y-auto rounded-2xl p-4 text-[var(--text)] sm:my-8 sm:max-h-none sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div className="min-w-0 flex-1"><p className="font-mono text-[10px] uppercase tracking-[.22em] text-[var(--accent)]">Recruiter quick view</p><h2 id="recruiter-title" className="mt-1 break-words font-display text-2xl font-bold sm:text-4xl">{profile?.name}</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">{profile?.title}</p><p className="mt-3 max-w-2xl break-words text-sm leading-relaxed text-[var(--muted)]">{profile?.tagline || profile?.about}</p></div>
          <button type="button" onClick={onClose} aria-label="Close recruiter view" className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text)]"><X size={18}/></button>
        </header>
        <div className="mt-5 flex flex-wrap gap-2 text-xs [&>a]:min-h-10 [&>a]:max-w-full [&>a]:break-all">
          {profile?.location && <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2"><MapPin size={13}/>{profile.location}</span>}
          {getProfileEmails(profile).map((email) => <a key={email} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2 hover:border-[var(--accent)]" href={`mailto:${email}`}><Mail size={13}/>{email}</a>)}
          {getProfilePhoneNumbers(profile).map((phone, index) => <a key={`${phone}-${index}`} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2 hover:border-[var(--accent)]" href={`tel:${phone}`}><Phone size={13}/>{phone}</a>)}
          <a className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 font-bold text-[var(--on-accent)]" href="/api/resume"><ArrowDownToLine size={14}/>Download CV</a>
          <a className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2 hover:border-[var(--accent)]" href="/resume">Live resume <ArrowUpRight size={13}/></a>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><h3 className="font-mono text-xs uppercase tracking-wider text-[var(--secondary)]">Experience</h3><div className="mt-3 space-y-4">{visibleExperience.map((item) => <article key={item.id} className="break-words"><h4 className="font-semibold">{item.role} <span className="font-normal text-[var(--muted)]">· {item.company}</span></h4><p className="text-xs text-[var(--muted)]">{item.start} — {item.end} · {item.location}</p><p className="mt-1 text-sm text-[var(--text-secondary)]">{item.bullets[0]}</p></article>)}</div></section>
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><h3 className="font-mono text-xs uppercase tracking-wider text-[var(--secondary)]">Skills</h3><div className="mt-3 space-y-3">{skills.categories.slice(0, 4).map((category) => <div key={category.id}><p className="mb-1 text-xs text-[var(--muted)]">{category.name}</p><div className="flex flex-wrap gap-1.5">{category.items.slice(0, 6).map((item) => <span key={item} className="rounded-md border border-[var(--line)] px-2 py-1 text-[11px]">{item}</span>)}</div></div>)}</div></section>
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><h3 className="font-mono text-xs uppercase tracking-wider text-[var(--secondary)]">Selected projects</h3><ul className="mt-3 space-y-3">{visibleProjects.map((project) => <li key={project.id}><h4 className="text-sm font-semibold">{project.title}</h4><p className="text-xs text-[var(--muted)]">{project.subtitle}</p><p className="mt-1 text-xs text-[var(--text-secondary)]">{project.tech.join(' · ')}</p></li>)}</ul></section>
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><h3 className="font-mono text-xs uppercase tracking-wider text-[var(--secondary)]">Selected impact</h3><ul className="mt-3 space-y-3">{achievements.slice(0, 5).map((item) => <li key={item.id}><strong className="text-[var(--accent)]">{item.value}</strong><span className="ml-2 text-sm font-semibold">{item.label}</span><p className="mt-0.5 text-xs text-[var(--muted)]">{item.detail}</p></li>)}</ul></section>
        </div>
      </section>
    </div>
  )
}
