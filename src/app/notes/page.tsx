import type { Metadata } from 'next'
import NotesIndexClient from '@/components/NotesIndexClient'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Engineering Notes & Technical Writing',
  description:
    'Short engineering deep dives covering RTSP/FFmpeg streaming recovery, SQL Server locking, and encrypted Next.js systems.',
}

export default async function NotesPage() {
  const notes = await readThrough('notes')
  return <NotesIndexClient notes={notes.filter((note) => note.category !== 'changelog')} />
}
