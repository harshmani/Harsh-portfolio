import { ImageResponse } from 'next/og'
import { readThrough } from '@/lib/server/store'
import { DEFAULT_SITE_META } from '@/lib/defaults'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const alt = 'Harsh Mani Singh — Software Developer | Aspiring Software Architect'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OgImage() {
  let name = 'HARSH MANI SINGH'
  let title = 'Software Developer | Aspiring Software Architect'
  let tagline = DEFAULT_SITE_META.siteDescription
  let exp = '2+ Yrs'
  let uptime = '99.9%'
  let location = 'India'

  try {
    const profile = await readThrough('profile')
    if (profile) {
      name = profile.name || name
      title = profile.title || title
      tagline = profile.tagline || tagline
      exp = profile.experienceYears || exp
      uptime = profile.systemUptime || uptime
      location = profile.location || location
    }
  } catch {
    // Fallback to defaults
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
          background: 'linear-gradient(135deg, #07090e 0%, #101729 55%, #160c1b 100%)',
          color: '#f8fafc',
          fontFamily: 'system-ui, sans-serif',
          border: '2px solid rgba(255,45,85,0.28)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 20px',
              borderRadius: '999px',
              background: 'rgba(255,45,85,0.14)',
              border: '1px solid rgba(255,45,85,0.45)',
              fontSize: '20px',
              fontWeight: 700,
              color: '#ff6b81',
              letterSpacing: '0.08em',
            }}
          >
            HARSH.DEV // PORTFOLIO
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '20px',
              color: '#34d399',
              fontWeight: 600,
            }}
          >
            {`AVAILABLE FOR ROLES // ${location}`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              fontSize: '68px',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: '30px',
              fontWeight: 700,
              color: '#00f0ff',
              letterSpacing: '0.02em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '23px',
              color: '#cbd5e1',
              lineHeight: 1.45,
              maxWidth: '960px',
            }}
          >
            {tagline.length > 145 ? `${tagline.slice(0, 142)}...` : tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: '24px',
          }}
        >
          <div style={{ display: 'flex', gap: '40px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '15px', color: '#94a3b8' }}>EXPERIENCE</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#ff2d55' }}>{exp}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '15px', color: '#94a3b8' }}>UPTIME SLA</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#00f0ff' }}>{uptime}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '15px', color: '#94a3b8' }}>STACK</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#a855f7' }}>
                Next.js / Node / ASP.NET
              </span>
            </div>
          </div>
          <div style={{ fontSize: '20px', color: '#94a3b8', fontWeight: 600 }}>
            ERP / HRMS / Real-Time Systems
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
