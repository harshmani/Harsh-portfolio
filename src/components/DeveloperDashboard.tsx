import Link from 'next/link'
import { ArrowUpRight, BookOpen, FileText, Terminal } from 'lucide-react'
import SpotlightCard from './SpotlightCard'
import Reveal from './Reveal'
import type { EngineeringNote, Profile, SkillsData } from '@/types/content'

export default function DeveloperDashboard({ profile, skills, notes }: {
  profile: Profile | null
  skills: SkillsData
  notes: EngineeringNote[]
}) {
  const recent = notes
    .filter((note) => note.visible !== false && note.category !== 'changelog' && note.category !== 'learning')
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 3)

  return (
    <aside aria-label="Developer dashboard" className="mt-6 grid gap-6 sm:grid-cols-2">
      <Reveal className="h-full">
        <SpotlightCard tilt={false} className="h-full p-4 sm:p-6">
          <div className="flex h-full flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="anime-badge text-[10px] py-0.5 px-2.5">
                  <Terminal size={11} />
                  <span>Developer dashboard</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  LIVE TELEMETRY
                </span>
              </div>

              {profile?.statusText && (
                <p className="font-display text-base sm:text-lg font-semibold text-[var(--text)]">
                  {profile.statusText}
                </p>
              )}

              {!!skills.currentlyLearning?.length && (
                <div className="mt-3">
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    <BookOpen size={11} className="text-[var(--accent)]" />
                    <span>Currently learning</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.currentlyLearning.map((item) => (
                      <span key={item} className="ui-badge text-[11px]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[var(--line)] pt-3">
              <Link
                href="/resume"
                className="manga-ink-link inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--accent)]"
              >
                <span>View live résumé</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </Reveal>

      <Reveal delay={0.06} className="h-full">
        <SpotlightCard tilt={false} className="h-full p-4 sm:p-6">
          <div className="flex h-full flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="anime-badge anime-badge--cyan text-[10px] py-0.5 px-2.5">
                  <FileText size={11} />
                  <span>Recent engineering notes</span>
                </span>
                <Link
                  href="/notes"
                  className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                >
                  Archive ↗
                </Link>
              </div>

              {recent.length > 0 ? (
                <ul className="space-y-2.5">
                  {recent.map((note, idx) => (
                    <li key={note.id} className="flex items-baseline gap-2.5 border-b border-[var(--line)] pb-2 last:border-b-0 last:pb-0">
                      <span className="font-mono text-[10px] font-bold text-[var(--accent)] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Link
                        className="manga-ink-link text-sm font-medium text-[var(--text)] hover:text-[var(--accent)] transition-colors line-clamp-1"
                        href={`/notes/${encodeURIComponent(note.id)}`}
                      >
                        {note.title}
                      </Link>
                      {note.publishedAt && (
                        <span className="ml-auto hidden sm:inline font-mono text-[10px] text-[var(--muted)] shrink-0">
                          {note.publishedAt}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">No published notes yet.</p>
              )}
            </div>

            <div className="border-t border-[var(--line)] pt-3">
              <Link
                href="/changelog"
                className="manga-ink-link inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--accent)]"
              >
                <span>Portfolio changelog</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </Reveal>
    </aside>
  )
}
