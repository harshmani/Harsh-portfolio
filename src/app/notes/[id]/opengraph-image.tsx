import { ImageResponse } from 'next/og'
import { estimateReadingMinutes } from '@/lib/readingTime'
import { readThrough } from '@/lib/server/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const alt = 'Engineering Note Preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function NoteOgImage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  let title = 'Engineering Note'
  let subtitle = 'Production architecture and systems writing'
  let tags: string[] = ['Engineering', 'Systems']
  let mins = 3

  try {
    const note = (await readThrough('notes')).find((n) => n.id === id && n.category !== 'changelog')
    if (note) {
      title = note.title || title
      subtitle = note.subtitle || subtitle
      tags = (note.tags || tags).slice(0, 4)
      mins = estimateReadingMinutes(note.content, note.readingMinutes)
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
            }}
          >
            ENGINEERING NOTE // HARSH.DEV
          </div>
          <div style={{ display: 'flex', fontSize: '20px', color: '#385FAA', fontWeight: 700 }}>
            {`${mins} min read`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: '56px',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#0F2557',
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', fontSize: '24px', color: '#1E3F7D', lineHeight: 1.45 }}>
            {subtitle.length > 150 ? `${subtitle.slice(0, 147)}...` : subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            borderTop: '1px solid rgba(35, 75, 144, 0.22)',
            paddingTop: '24px',
          }}
        >
          {tags.map((t) => (
            <div
              key={t}
              style={{
                display: 'flex',
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'rgba(35, 75, 144, 0.08)',
                border: '1px solid rgba(35, 75, 144, 0.28)',
                color: '#0F2557',
                fontSize: '18px',
                fontWeight: 600,
              }}
            >
              {`#${t}`}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  )
}
