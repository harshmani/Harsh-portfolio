import type { Metadata } from 'next'
import { getPublicContent } from '@/lib/server/store'
import SkillsPlayground from '@/components/SkillsPlayground'
import SubpageHeader from '@/components/ui/SubpageHeader'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Interactive Skills Playground' }

export default async function SkillsPlaygroundPage() {
  const { skills, projects } = await getPublicContent()
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader backHref="/#skills" backLabel="Back to skills" maxWidthClass="max-w-6xl" />
      <main className="skills-playground-page mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-10">
        <span className="anime-badge text-[10px] py-0.5 px-2.5">Interactive Arsenal</span>
        <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text)] sm:text-5xl">Skills playground</h1>
        <p className="mt-3 max-w-2xl text-[var(--text-secondary)]">
          All skills rendered as interactive Matter.js rigid bodies. Grab and drag any badge with mouse or touch to realign your stack, scatter them, toggle gravity drop, or select a badge to explore matching projects.
        </p>
        <SkillsPlayground skills={skills} projects={projects.filter((p) => p.visible !== false)} />
      </main>
    </div>
  )
}
