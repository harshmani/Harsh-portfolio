'use client'

import { ReactElement } from 'react'
import { BookOpen, GraduationCap, Terminal, UserRound } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import DeveloperDashboard from './DeveloperDashboard'
import { DEFAULT_ABOUT_LABELS, DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { EngineeringNote, Profile, SkillsData } from '@/types/content'

interface AboutProps {
  profile?: Profile | null
  skills?: SkillsData | null
  learningNotes?: EngineeringNote[]
  dashboardNotes?: EngineeringNote[]
}

export default function About({
  profile,
  skills,
  learningNotes = [],
  dashboardNotes = [],
}: AboutProps): ReactElement | null {
  if (!profile) return null

  const heading = {
    ...DEFAULT_SECTION_HEADINGS.about,
    ...(profile.sectionHeadings?.about || {}),
  }
  const al = { ...DEFAULT_ABOUT_LABELS, ...(profile.aboutLabels || {}) }
  const strengths = (skills?.categories || []).flatMap((category) => category.items || []).slice(0, 6)
  const currentStudies = skills?.currentlyLearning?.length
    ? skills.currentlyLearning.slice(0, 4)
    : learningNotes.slice(0, 3).map((note) => note.title)
  const focusPillars = (skills?.categories || []).slice(0, 3).map((c) => c.name)

  return (
    <section
      id="about"
      className="portfolio-section relative mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="walkthrough-stage w-full">
        <TitleCard
          eyebrow={heading.eyebrow}
          title={heading.title}
          kicker={heading.kicker}
        />

        <div className="grid gap-6 lg:grid-cols-[1.28fr_.72fr] lg:items-stretch">
          <Reveal className="h-full">
            <SpotlightCard className="h-full p-6 sm:p-8">
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="anime-badge text-[10px] py-0.5 px-2.5">
                      <Terminal size={11} />
                      <span>{al.ethosBadge}</span>
                    </span>
                  </div>

                  <p className="text-sm sm:text-[0.98rem] md:text-[1.03rem] leading-[1.8] text-[var(--text-secondary)] whitespace-pre-line">
                    {profile.about}
                  </p>
                </div>

                <div className="space-y-4">
                  {focusPillars.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {focusPillars.map((pillar) => (
                        <span key={pillar} className="ui-badge text-[11px]">
                          {pillar}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--muted)]">
                    <span>{al.specialtyLabel}</span>
                    <span className="text-[var(--accent)] font-semibold">{al.levelTag}</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal>
              <aside className="manga-character-sheet" aria-label="Character profile sheet">
                <div className="manga-character-sheet__heading">
                  <UserRound size={14} className="shrink-0" aria-hidden="true" />
                  <span>Character file // Author&apos;s notes</span>
                </div>
                <div className="manga-character-sheet__row">
                  <span>Current role</span>
                  <strong>{profile.title}</strong>
                </div>
                {strengths.length > 0 && (
                  <div className="manga-character-sheet__row">
                    <span>Core strengths</span>
                    <strong>{strengths.join(' · ')}</strong>
                  </div>
                )}
                {currentStudies.length > 0 && (
                  <div className="manga-character-sheet__row">
                    <span>
                      <BookOpen size={11} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <span>Currently studying</span>
                    </span>
                    <strong>{currentStudies.join(' · ')}</strong>
                  </div>
                )}
              </aside>
            </Reveal>

            {profile.education?.map((ed, idx) => (
              <Reveal key={ed.id || idx} delay={idx * 0.08}>
                <SpotlightCard className="p-4 sm:p-6 transition-colors hover:border-[var(--accent)]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[var(--ui-radius)] bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                      <GraduationCap size={14} />
                    </div>
                    <span className="font-mono text-[10px] sm:text-[11px] font-bold text-[var(--accent)] uppercase tracking-wider">
                      {al.academicBadge}
                    </span>
                  </div>
                  <h3 className="font-display text-base sm:text-[1.05rem] font-semibold text-[var(--text)]">
                    {ed.degree}
                  </h3>
                  <p className="font-mono text-xs text-[var(--text-secondary)] mt-1">
                    {ed.school}
                  </p>
                  <div className="mt-3 flex items-center justify-between font-mono text-[10px] sm:text-[11px] text-[var(--muted)]">
                    <span>{al.classOfLabel}</span>
                    <span className="rounded-[var(--ui-radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 font-bold text-[var(--secondary)]">
                      {ed.years}
                    </span>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>

        <DeveloperDashboard
          profile={profile}
          skills={skills || { categories: [] }}
          notes={dashboardNotes}
        />
      </div>
    </section>
  )
}
