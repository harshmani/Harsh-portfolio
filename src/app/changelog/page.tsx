import Link from 'next/link'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Portfolio Changelog', description: 'Updates to the portfolio and its engineering work.' }

export default async function ChangelogPage() {
  const entries = (await readThrough('notes'))
    .filter((note) => note.visible !== false && note.category === 'changelog')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10 text-[var(--text)] sm:px-6">
      <Link href="/" className="text-sm text-[var(--accent)]">← Portfolio</Link>
      <p className="mt-8 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Developer log</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Portfolio changelog</h1>
      <p className="mt-2 text-[var(--text-secondary)]">Updates and releases from this portfolio.</p>
      <div className="mt-8 space-y-4">
        {entries.length === 0 && <p className="text-[var(--text-secondary)]">No updates published yet.</p>}
        {entries.map((entry) => <article key={entry.id} className="border-l-2 border-[var(--accent)] bg-[var(--surface)] p-4">
          <p className="font-mono text-xs text-[var(--muted)]">{entry.publishedAt}</p>
          <h2 className="mt-1 font-display text-xl font-bold">{entry.title}</h2>
          {entry.subtitle && <p className="mt-1 text-sm text-[var(--text-secondary)]">{entry.subtitle}</p>}
          <Link href={`/notes/${encodeURIComponent(entry.id)}`} className="mt-3 inline-block text-sm text-[var(--accent)]">Read update ↗</Link>
        </article>)}
      </div>
    </main>
  )
}
