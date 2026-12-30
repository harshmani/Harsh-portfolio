import Link from 'next/link'
import { EngineeringNote } from '@/types/content'

export function publishedChangelog(notes: EngineeringNote[] = []): EngineeringNote[] {
  return notes
    .filter((note) => note.visible !== false && note.category === 'changelog')
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
}

export default function PortfolioChangelog({ entries }: { entries: EngineeringNote[] }) {
  return (
    <div className="space-y-4">
      {entries.length === 0 && <p className="text-[var(--text-secondary)]">No updates published yet.</p>}
      {entries.map((entry) => (
        <article key={entry.id} className="ui-panel border-l-2 border-[var(--accent)] p-5">
          <p className="font-mono text-xs text-[var(--muted)]">{entry.publishedAt}</p>
          <h3 className="mt-1 font-display text-xl font-bold">{entry.title}</h3>
          {entry.subtitle && <p className="mt-1 text-sm text-[var(--text-secondary)]">{entry.subtitle}</p>}
          <Link href={`/notes/${encodeURIComponent(entry.id)}`} className="manga-ink-link mt-3 inline-block text-sm font-semibold text-[var(--accent)]">
            Read update ↗
          </Link>
        </article>
      ))}
    </div>
  )
}
