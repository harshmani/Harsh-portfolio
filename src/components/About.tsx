'use client'

import { ReactElement } from 'react'
import { BookOpen, GraduationCap, Terminal, UserRound } from 'lucide-react'
import TitleCard from './TitleCard'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import TextReveal from './animations/TextReveal'
import { DEFAULT_ABOUT_LABELS, DEFAULT_SECTION_HEADINGS } from '@/lib/defaults'
import { EngineeringNote, Profile, SkillsData } from '@/types/content'

interface AboutProps {
  profile?: Profile | null
  skills?: SkillsData | null
  learningNotes?: EngineeringNote[]
}

export default function About({ profile, skills, learningNotes = [] }: AboutProps): ReactElement | null {
  if (!profile) return null

  const heading = {
    ...DEFAULT_SECTION_HEADINGS.about,
    ...(profile.sectionHeadings?.about || {}),
  }
  const al = { ...DEFAULT_ABOUT_LABELS, ...(profile.aboutLabels || {}) }
  const strengths = (skills?.categories || []).flatMap((category) => category.items || []).slice(0, 5)
  const currentStudies = skills?.currentlyLearning?.length
    ? skills.currentlyLearning.slice(0, 4)
    : learningNotes.slice(0, 3).map((note) => note.title)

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

        <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <Reveal>
            <SpotlightCard className="h-full border border-[var(--line)] bg-[var(--surface-glass)] p-5 sm:p-7 md:p-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="anime-badge text-[10px] py-0.5 px-2.5">
                  <Terminal size={11} />
                  <span>{al.ethosBadge}</span>
                </span>
              </div>

              <TextReveal
                text={profile.about}
                mode="lines"
                className="text-sm sm:text-[0.95rem] md:text-base leading-relaxed text-[var(--text-secondary)] whitespace-pre-line"
              />

              <div className="mt-6 pt-5 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--muted)]">
                <span>{al.specialtyLabel}</span>
                <span className="text-[var(--accent)] font-semibold">{al.levelTag}</span>
              </div>
            </SpotlightCard>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal>
              <aside className="manga-character-sheet" aria-label="Character profile sheet">
                <div className="manga-character-sheet__heading">
                  <UserRound size={14} aria-hidden="true" />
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
                    <span><BookOpen size={11} aria-hidden="true" /> Currently studying</span>
                    <strong>{currentStudies.join(' · ')}</strong>
                  </div>
                )}
              </aside>
            </Reveal>
            {profile.education?.map((ed, idx) => (
              <Reveal key={ed.id || idx} delay={idx * 0.08}>
                <SpotlightCard className="border border-[var(--line)] bg-[var(--surface-glass)] p-4 sm:p-5 transition-colors hover:border-[var(--secondary)]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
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
                    <span className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 font-bold text-[var(--secondary)]">
                      {ed.years}
                    </span>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
