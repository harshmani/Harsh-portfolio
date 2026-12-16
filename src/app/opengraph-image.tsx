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
              alignItems: 'center',
              gap: '12px',
              padding: '10px 20px',
              borderRadius: '999px',
              background: 'rgba(35, 75, 144, 0.10)',
              border: '1px solid rgba(35, 75, 144, 0.35)',
              fontSize: '19px',
              fontWeight: 700,
              color: '#234B90',
              letterSpacing: '0.08em',
            }}
          >
            HARSH.DEV // FOLIO EDITION
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '19px',
              color: '#385FAA',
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
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.025em',
              color: '#0F2557',
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: '30px',
              fontWeight: 700,
              fontStyle: 'italic',
              color: '#234B90',
              letterSpacing: '0.01em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '23px',
              color: '#1E3F7D',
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
            borderTop: '1px solid rgba(35, 75, 144, 0.25)',
            paddingTop: '24px',
          }}
        >
          <div style={{ display: 'flex', gap: '40px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#4B6593' }}>EXPERIENCE</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#234B90' }}>{exp}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#4B6593' }}>UPTIME SLA</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#385FAA' }}>{uptime}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: '#4B6593' }}>STACK</span>
              <span style={{ fontSize: '28px', fontWeight: 800, color: '#0F2557' }}>
                Next.js / Node / ASP.NET
              </span>
            </div>
          </div>
          <div style={{ fontSize: '19px', color: '#4B6593', fontWeight: 600 }}>
            ERP / HRMS / Real-Time Systems
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
