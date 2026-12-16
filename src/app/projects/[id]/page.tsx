import type { Metadata } from 'next'
import ProjectCaseStudyClient from '@/components/ProjectCaseStudyClient'
import { readThrough, recordAnalyticsEvent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function generateMetadata(context: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await context.params
  try {
    const projects = await readThrough('projects')
    const project = projects.find((p) => p.id === id && p.visible !== false)
    if (project) {
      return {
        title: `${project.title} — Case Study`,
        description: project.description,
        openGraph: {
          title: `${project.title} — Engineering Case Study`,
          description: project.description,
          type: 'article',
        },
        twitter: {
          card: 'summary_large_image',
          title: `${project.title} — Engineering Case Study`,
          description: project.description,
        },
      }
    }
  } catch {
    // Fallback
  }
  return { title: 'Project Case Study' }
}

export default async function ProjectCaseStudyPage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  const projects = await readThrough('projects')
  const project = projects.find((p) => p.id === id && p.visible !== false) || null
  if (project) await recordAnalyticsEvent('project_detail').catch(() => {})
  return <ProjectCaseStudyClient project={project} />
}
