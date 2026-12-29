import Link from 'next/link'
import type { Metadata } from 'next'
import { getPublicContent } from '@/lib/server/store'
import SkillsPlayground from '@/components/SkillsPlayground'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Interactive Skills Playground' }

export default async function SkillsPlaygroundPage() {
  const { skills, projects } = await getPublicContent()
  return <main className="skills-playground-page mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <Link href="/#skills" className="text-sm font-semibold text-[var(--accent)]">← Back to skills</Link>
    <h1 className="mt-5 font-display text-4xl font-bold text-[var(--text)] sm:text-5xl">Skills playground</h1>
    <p className="mt-3 max-w-2xl text-[var(--text-secondary)]">Move the badges around, or select one to explore related projects. Use Tab to navigate and arrow keys to move a focused badge.</p>
    <SkillsPlayground skills={skills} projects={projects.filter((p) => p.visible !== false)} />
  </main>
}
