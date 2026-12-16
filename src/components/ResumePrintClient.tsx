'use client'

import { ReactElement, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Layers,
  Mail,
  MapPin,
  Phone,
  Printer,
  Sparkles,
} from 'lucide-react'
import { getProfileSocialLinks } from '@/lib/profileSocialLinks'
import { getProfileEmails, getProfilePhoneNumbers } from '@/lib/profileContacts'
import { SOCIAL_ICON_MAP } from '@/lib/socialIcons'
import {
  AchievementItem,
  ExperienceItem,
  Profile,
  ProjectItem,
  ResumeTrack,
  SkillsData,
} from '@/types/content'

interface ResumePrintClientProps {
  profile: Profile | null
  skills: SkillsData
  experience: ExperienceItem[]
  projects: ProjectItem[]
  achievements: AchievementItem[]
  tracks?: ResumeTrack[]
  initialFocus?: string
}

export default function ResumePrintClient({
  profile,
  skills,
  experience,
  projects,
  achievements,
  tracks = [],
  initialFocus = '',
}: ResumePrintClientProps): ReactElement {
  const router = useRouter()
  const [focus, setFocus] = useState(initialFocus)
  const [copiedLink, setCopiedLink] = useState(false)

  const activeTrack = useMemo(
    () =>
      focus
        ? tracks.find((t) => t.slug.toLowerCase() === focus.trim().toLowerCase()) || null
        : null,
    [focus, tracks],
  )

  const prioritizedCategories = useMemo(() => {
    const cats = [...(skills?.categories || [])]
    if (!activeTrack?.featuredSkillCategories?.length) return cats
    const wanted = activeTrack.featuredSkillCategories.map((x) => x.toLowerCase())
    return cats.sort((a, b) => {
      const aMatch =
        wanted.includes(a.id.toLowerCase()) || wanted.includes(a.name.toLowerCase())
      const bMatch =
        wanted.includes(b.id.toLowerCase()) || wanted.includes(b.name.toLowerCase())
      if (aMatch === bMatch) return 0
      return aMatch ? -1 : 1
    })
  }, [skills, activeTrack])

  const prioritizedProjects = useMemo(() => {
    const visible = (projects || []).filter((p) => p.visible !== false)
    if (!activeTrack?.featuredProjectIds?.length) return visible.slice(0, 6)
    const order = activeTrack.featuredProjectIds
    const sorted = [...visible].sort((a, b) => {
      const ai = order.indexOf(a.id)
      const bi = order.indexOf(b.id)
      if (ai === -1 && bi === -1) return 0
      if (ai === -1) return 1
      if (bi === -1) return -1
      return ai - bi
    })
    return sorted.slice(0, 6)
  }, [projects, activeTrack])

  const prioritizedExperience = useMemo(() => {
    const list = [...(experience || [])]
    if (!activeTrack?.featuredExperienceIds?.length) return list
    const order = activeTrack.featuredExperienceIds
    return list.sort((a, b) => {
      const ai = order.indexOf(a.id)
      const bi = order.indexOf(b.id)
      if (ai === -1 && bi === -1) return 0
      if (ai === -1) return 1
      if (bi === -1) return -1
      return ai - bi
    })
  }, [experience, activeTrack])

  const selectTrack = (slug: string) => {
    setFocus(slug)
    router.replace(slug ? `/resume?focus=${encodeURIComponent(slug)}` : '/resume')
  }

  const copyShareUrl = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 1600)
  }

  return (
    <div className="min-h-screen bg-[#F2E8D9] text-[#0F2557] py-6 px-3 sm:px-6 print:bg-white print:p-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm 12mm;
          }
          body {
            background: #ffffff !important;
            color: #0F2557 !important;
          }
          body::before,
          body::after {
            display: none !important;
          }
          .resume-no-print {
            display: none !important;
          }
          .resume-sheet {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      {/* Top Non-Print Action Toolbar */}
      <div className="resume-no-print mx-auto mb-5 max-w-4xl space-y-3 rounded-2xl border border-[#234B90]/20 bg-[#F9F1E6] px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#234B90]/20 bg-[#F2E8D9] px-3 py-1.5 text-xs font-semibold text-[#0F2557] hover:border-[#234B90] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Portfolio</span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#234B90]/10 border border-[#234B90]/25 px-2.5 py-1 text-[11px] font-mono font-semibold text-[#234B90]">
              <Sparkles size={11} />
              <span>Synced Live with Admin Store</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyShareUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#234B90]/20 bg-[#FCF8F1] px-3 py-1.5 text-xs font-semibold text-[#0F2557] hover:border-[#234B90] transition-colors cursor-pointer"
            >
              {copiedLink ? <Check size={13} className="text-[#234B90]" /> : <Copy size={13} />}
              <span>{copiedLink ? 'Copied Link' : 'Share Track Link'}</span>
            </button>
            <a
              href="/api/resume"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#234B90]/20 bg-[#FCF8F1] px-3 py-1.5 text-xs font-semibold text-[#0F2557] hover:border-[#234B90] transition-colors"
            >
              <Download size={13} />
              <span>Uploaded PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#234B90] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#16336B] transition-colors cursor-pointer"
            >
              <Printer size={13} />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        {/* Role Track Filter Bar */}
        {tracks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#234B90]/15">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-[#4B6593] mr-1">
              <Layers size={12} /> Role Focus:
            </span>
            <button
              type="button"
              onClick={() => selectTrack('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                !activeTrack
                  ? 'bg-[#0F2557] text-white'
                  : 'bg-[#F2E8D9] text-[#1E3F7D] hover:bg-[#E7DAC6]'
              }`}
            >
              General
            </button>
            {tracks.map((t) => {
              const isSelected = activeTrack?.slug === t.slug
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => selectTrack(t.slug)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#234B90] text-white'
                      : 'bg-[#F2E8D9] text-[#1E3F7D] hover:bg-[#E7DAC6]'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Executive Print-Ready Resume Sheet (White Paper & Blue Ink) */}
      <article className="resume-sheet mx-auto max-w-4xl rounded-2xl border border-[#234B90]/20 bg-[#F9F1E6] p-6 sm:p-10 shadow-xl">
        {activeTrack?.accentNote && (
          <div className="resume-no-print mb-4 rounded-lg border border-[#234B90]/25 bg-[#234B90]/8 px-3 py-1.5 text-xs font-mono text-[#234B90]">
            Track Focus: <strong>{activeTrack.label}</strong> — {activeTrack.accentNote}
          </div>
        )}

        {/* Header */}
        <header className="border-b-2 border-[#0F2557] pb-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2557] uppercase">
                {profile?.name || 'Harsh Mani Singh'}
              </h1>
              <p className="text-sm sm:text-base font-bold text-[#234B90] mt-0.5">
                {activeTrack?.headline || profile?.title || 'Software Developer | Aspiring Software Architect'}
              </p>
            </div>
            <div className="text-xs font-mono text-[#4B6593] space-y-1 sm:text-right">
              {getProfileEmails(profile).map((email) => (
                <div key={email} className="flex sm:justify-end items-center gap-1.5">
                  <Mail size={11} />
                  <a href={`mailto:${email}`} className="hover:underline text-[#0F2557]">{email}</a>
                </div>
              ))}
              <div className="flex flex-wrap sm:justify-end items-center gap-3">
                {getProfilePhoneNumbers(profile).map((phone, index) => (
                  <a key={`${phone}-${index}`} href={`tel:${phone}`} className="inline-flex items-center gap-1 text-[#1E3F7D] hover:underline">
                    <Phone size={11} /> {phone}
                  </a>
                ))}
                {profile?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {profile.location}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap sm:justify-end items-center gap-3 text-[11px]">
                {getProfileSocialLinks(profile).map((link, index) => {
                  const Icon = SOCIAL_ICON_MAP[link.icon] || SOCIAL_ICON_MAP.FaGlobe
                  return (
                    <a key={link.id || `${link.url}-${index}`} href={link.url} className="inline-flex items-center gap-1 text-[#1E3F7D] hover:underline">
                      <Icon size={10} className="text-[var(--accent)]" /> {link.label}
                    </a>
                  )
                })}
                {profile?.siteUrl && (
                  <a href={profile.siteUrl} className="inline-flex items-center gap-1 text-[#1E3F7D] hover:underline">
                    Portfolio
                  </a>
                )}
              </div>
            </div>
          </div>

          {(activeTrack?.summary || profile?.about || profile?.tagline) && (
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#1E3F7D]">
              {activeTrack?.summary || profile?.about || profile?.tagline}
            </p>
          )}
        </header>

        {/* Impact Telemetry Strip */}
        {achievements?.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#4B6593] mb-2.5">
              Key Production Impact
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {achievements.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="rounded-lg border border-[#234B90]/20 bg-[#F2E8D9]/60 px-3 py-2"
                >
                  <p className="font-display text-lg font-bold text-[#234B90] leading-tight">{a.value}</p>
                  <p className="text-[11px] font-bold text-[#0F2557]">{a.label}</p>
                  <p className="text-[10px] text-[#4B6593] line-clamp-2">{a.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Technical Skills */}
        {prioritizedCategories.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#4B6593] border-b border-[#234B90]/20 pb-1 mb-3">
              Technical Skills
            </h2>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              {prioritizedCategories.map((cat) => (
                <div key={cat.id} className="flex flex-col sm:flex-row sm:gap-2">
                  <span className="font-bold text-[#0F2557] shrink-0 min-w-[120px]">
                    {cat.name}:
                  </span>
                  <span className="text-[#1E3F7D]">{(cat.items || []).join(', ')}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {prioritizedExperience.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#4B6593] border-b border-[#234B90]/20 pb-1 mb-3">
              Professional Experience
            </h2>
            <div className="space-y-4">
              {prioritizedExperience.map((exp) => (
                <div key={exp.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F2557]">{exp.role}</h3>
                      <p className="text-xs font-semibold text-[#234B90]">
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#4B6593]">
                      {exp.start} — {exp.end}
                    </span>
                  </div>
                  {exp.bullets?.length > 0 && (
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-[#1E3F7D] leading-relaxed">
                      {exp.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Shipped Projects */}
        {prioritizedProjects.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#4B6593] border-b border-[#234B90]/20 pb-1 mb-3">
              Selected Engineering Projects
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {prioritizedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-lg border border-[#234B90]/20 p-3 break-inside-avoid"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-[#0F2557]">{proj.title}</h3>
                    <Link
                      href={`/projects/${encodeURIComponent(proj.id)}`}
                      className="resume-no-print text-[10px] font-mono font-bold text-[#234B90] hover:underline shrink-0"
                    >
                      Case Study →
                    </Link>
                  </div>
                  {proj.subtitle && (
                    <p className="text-[11px] font-medium text-[#4B6593] mt-0.5">{proj.subtitle}</p>
                  )}
                  <p className="text-xs text-[#1E3F7D] mt-1.5 leading-relaxed line-clamp-3">
                    {proj.description}
                  </p>
                  {proj.tech?.length > 0 && (
                    <p className="mt-2 text-[10px] font-mono font-semibold text-[#4B6593]">
                      Stack: {proj.tech.join(' · ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {profile?.education && profile.education.length > 0 && (
          <section>
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#4B6593] border-b border-[#234B90]/20 pb-1 mb-3">
              Education
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {profile.education.map((ed) => (
                <div key={ed.id} className="flex items-baseline justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-[#0F2557]">{ed.degree}</p>
                    <p className="text-[#4B6593]">{ed.school}</p>
                  </div>
                  <span className="font-mono text-[#4B6593] shrink-0">{ed.years}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  )
}
