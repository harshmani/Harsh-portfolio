import { ImageResponse } from 'next/og'
import { readThrough } from '@/lib/server/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const alt = 'Novel Codex — Original Story Preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function NovelOgImage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  let title = 'Novel Codex'
  let tagline = 'ORIGINAL SERIALIZED MANUSCRIPT'
  let author = 'Harsh Mani Singh'
  let status = 'Ongoing'
  let synopsis = 'Original long-form story serialized directly inside the portfolio codex.'
  let genres: string[] = ['Drama', 'Fiction']
  let chapters = 0

  try {
    const novels = await readThrough('novels')
    const novel = novels.find((n) => n.id === id)
    if (novel) {
      title = novel.title || title
      tagline = novel.tagline || tagline
      author = novel.author || author
      status = novel.status || status
      synopsis = novel.synopsis || synopsis
      genres = (novel.genre || genres).slice(0, 4)
      chapters = novel.pages?.length || 0
    }
  } catch {
    // Fallback defaults
  }

  const chapterLabel = `${chapters} ${chapters === 1 ? 'Chapter' : 'Chapters'}`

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
          background: 'linear-gradient(155deg, #090D16 0%, #0E172A 60%, #13203A 100%)',
          color: '#F7F6F1',
          fontFamily: 'Georgia, serif',
          border: '2px solid rgba(247, 246, 241, 0.22)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(247, 246, 241, 0.12)',
              border: '1px solid rgba(247, 246, 241, 0.38)',
              color: '#F7F6F1',
              fontSize: '19px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {`NOVEL CODEX // ${status.toUpperCase()}`}
          </div>
          <div style={{ display: 'flex', fontSize: '22px', color: '#BDD3FF', fontWeight: 600 }}>
            {chapterLabel}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', fontSize: '22px', color: '#BDD3FF', fontStyle: 'italic', fontWeight: 700 }}>
            {tagline.length > 80 ? `${tagline.slice(0, 77)}...` : tagline}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#FFFFFF',
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '23px',
              color: '#D6DFEE',
              lineHeight: 1.45,
              maxWidth: '980px',
            }}
          >
            {synopsis.length > 165 ? `${synopsis.slice(0, 162)}...` : synopsis}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(247, 246, 241, 0.18)',
            paddingTop: '24px',
          }}
        >
          <div style={{ display: 'flex', gap: '12px' }}>
            {genres.map((g) => (
              <div
                key={g}
                style={{
                  display: 'flex',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  background: 'rgba(247, 246, 241, 0.10)',
                  border: '1px solid rgba(247, 246, 241, 0.24)',
                  color: '#F7F6F1',
                  fontSize: '18px',
                  fontWeight: 600,
                }}
              >
                {g}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: '22px', fontWeight: 700, color: '#BDD3FF' }}>
            {`Written by ${author}`}
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
