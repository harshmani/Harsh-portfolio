import type { Metadata } from 'next'
import NoteReaderClient from '@/components/NoteReaderClient'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function generateMetadata(context: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await context.params
  try {
    const notes = await readThrough('notes')
    const note = notes.find((n) => n.id === id)
    if (note) {
      return {
        title: `${note.title} — Engineering Notes`,
        description: note.subtitle || note.content.slice(0, 150),
        openGraph: {
          title: note.title,
          description: note.subtitle || note.content.slice(0, 150),
          type: 'article',
        },
        twitter: {
          card: 'summary_large_image',
          title: note.title,
          description: note.subtitle || note.content.slice(0, 150),
        },
      }
    }
  } catch {
    // Fallback
  }
  return { title: 'Engineering Note' }
}

export default async function NoteDetailPage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  const visible = (await readThrough('notes')).filter((n) => n.visible !== false)
  const idx = visible.findIndex((n) => n.id === id)
  const note = idx >= 0 ? visible[idx] : null
  const adjacent =
    idx >= 0
      ? {
          prev: idx > 0 ? visible[idx - 1] : null,
          next: idx < visible.length - 1 ? visible[idx + 1] : null,
        }
      : undefined

  return <NoteReaderClient note={note} adjacent={adjacent} />
}
