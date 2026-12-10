import type { Metadata } from 'next'
import NovelReaderClient from '@/components/NovelReaderClient'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function generateMetadata(context: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await context.params
  try {
    const novels = await readThrough('novels')
    const novel = novels.find((n) => n.id === id)
    if (novel) {
      return {
        title: `${novel.title} — Novel Codex`,
        description: novel.synopsis,
      }
    }
  } catch {
    // fallback below
  }
  return {
    title: 'Novel Reader',
  }
}

export default async function NovelReaderPage(context: {
  params: Promise<{ id: string }>
}) {
  const { id } = await context.params
  const novels = await readThrough('novels')
  const novel = novels.find((n) => n.id === id) || null
  return <NovelReaderClient novel={novel} />
}
