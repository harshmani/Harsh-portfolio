import { ImageResponse } from 'next/og'
import { readThrough } from '@/lib/server/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const alt = 'Engineering Case Study Preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function ProjectOgImage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  let title = 'Engineering Case Study'
  let subtitle = 'Production Architecture & Telemetry'
  let description = 'Problem statement, architectural decisions, and real benchmarks.'
  let tech: string[] = ['React.js', 'Node.js', 'SQL Server']
  let typeLabel = 'CASE STUDY'

  try {
    const projects = await readThrough('projects')
    const project = projects.find((p) => p.id === id)
    if (project) {
      title = project.title || title
      subtitle = project.subtitle || subtitle
      description = project.description || description
      tech = (project.tech || tech).slice(0, 5)
      typeLabel = String(project.projectType || 'company').toUpperCase()
    }
  } catch {
    // Fallback
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 68px',
          background: 'linear-gradient(155deg, #F9F1E6 0%, #F2E8D9 65%, #E7EEF8 100%)',
          color: '#0F2557',
          fontFamily: 'Georgia, serif',
          border: '2px solid rgba(35, 75, 144, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(35, 75, 144, 0.10)',
              border: '1px solid rgba(35, 75, 144, 0.35)',
              color: '#234B90',
              fontSize: '19px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {typeLabel} // SYSTEM CASE STUDY
          </div>
          <div style={{ fontSize: '20px', color: '#385FAA', fontWeight: 700 }}>
            HARSH.DEV
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#0F2557',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: '26px', color: '#234B90', fontStyle: 'italic', fontWeight: 700 }}>{subtitle}</div>
          <div style={{ fontSize: '22px', color: '#1E3F7D', lineHeight: 1.45, maxWidth: '960px' }}>
            {description.length > 165 ? `${description.slice(0, 162)}...` : description}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            borderTop: '1px solid rgba(35, 75, 144, 0.22)',
            paddingTop: '24px',
          }}
        >
          {tech.map((t) => (
            <div
              key={t}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'rgba(35, 75, 144, 0.08)',
                border: '1px solid rgba(35, 75, 144, 0.28)',
                color: '#0F2557',
                fontSize: '18px',
                fontWeight: 600,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  )
}
