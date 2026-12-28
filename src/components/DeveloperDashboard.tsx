import Link from 'next/link'
import type { EngineeringNote, Profile, SkillsData } from '@/types/content'

export default function DeveloperDashboard({ profile, skills, notes }: {
  profile: Profile | null
  skills: SkillsData
  notes: EngineeringNote[]
}) {
  const recent = notes.filter((note) => note.visible !== false && note.category !== 'changelog' && note.category !== 'learning')
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 3)
  return <aside aria-label="Developer dashboard" className="mx-auto mt-4 grid max-w-6xl gap-3 px-4 sm:grid-cols-2 sm:px-6">
    <div className="border border-[var(--line)] bg-[var(--surface)] p-4">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Developer dashboard</p>
      {profile?.statusText && <p className="mt-2 font-semibold text-[var(--text)]">{profile.statusText}</p>}
      {!!skills.currentlyLearning?.length && <p className="mt-2 text-sm text-[var(--text-secondary)]">Currently learning · {skills.currentlyLearning.join(' · ')}</p>}
      <Link href="/resume" className="mt-3 inline-block text-sm font-semibold text-[var(--accent)] underline">View live résumé ↗</Link>
    </div>
    <div className="border border-[var(--line)] bg-[var(--surface)] p-4">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Recent engineering notes</p>
      <ul className="mt-2 space-y-2">{recent.map((note) => <li key={note.id}><Link className="text-sm text-[var(--text)] underline" href={`/notes/${encodeURIComponent(note.id)}`}>{note.title}</Link></li>)}</ul>
      {!recent.length && <p className="mt-2 text-sm text-[var(--text-secondary)]">No published notes yet.</p>}
      <Link href="/changelog" className="mt-3 inline-block text-sm font-semibold text-[var(--accent)] underline">Portfolio changelog ↗</Link>
    </div>
  </aside>
}
