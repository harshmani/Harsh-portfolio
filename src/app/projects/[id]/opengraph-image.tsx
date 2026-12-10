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
          background: 'linear-gradient(135deg, #07090e 0%, #0d1726 60%, #150e20 100%)',
          color: '#f8fafc',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(255,45,85,0.14)',
              border: '1px solid rgba(255,45,85,0.45)',
              color: '#ff6b81',
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {typeLabel} // SYSTEM CASE STUDY
          </div>
          <div style={{ fontSize: '20px', color: '#00f0ff', fontWeight: 700 }}>
            HARSH.DEV
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 900,
              lineHeight: 1.08,
              color: '#ffffff',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: '26px', color: '#00f0ff', fontWeight: 700 }}>{subtitle}</div>
          <div style={{ fontSize: '22px', color: '#cbd5e1', lineHeight: 1.45, maxWidth: '960px' }}>
            {description.length > 165 ? `${description.slice(0, 162)}...` : description}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: '24px',
          }}
        >
          {tech.map((t) => (
            <div
              key={t}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'rgba(0,240,255,0.1)',
                border: '1px solid rgba(0,240,255,0.28)',
                color: '#e2e8f0',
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
