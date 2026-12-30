import { readThrough } from '@/lib/server/store'
import SubpageHeader from '@/components/ui/SubpageHeader'
import PortfolioChangelog, { publishedChangelog } from '@/components/PortfolioChangelog'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Portfolio Changelog', description: 'Updates to the portfolio and its engineering work.' }

export default async function ChangelogPage() {
  const entries = publishedChangelog(await readThrough('notes'))
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader backHref="/" backLabel="Portfolio" maxWidthClass="max-w-3xl" />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <span className="anime-badge text-[10px] py-0.5 px-2.5">Developer log</span>
        <h1 className="mt-3 font-display text-4xl font-bold">Portfolio changelog</h1>
        <p className="mt-2 text-[var(--text-secondary)]">Updates and releases from this portfolio.</p>
        <div className="mt-8 space-y-4">
          <PortfolioChangelog entries={entries} />
        </div>
      </main>
    </div>
  )
}
