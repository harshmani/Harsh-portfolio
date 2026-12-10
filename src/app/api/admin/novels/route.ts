import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { NovelItem } from '@/types/content'

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-write', 80, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  try {
    const body = (await req.json()) as Partial<NovelItem>
    const list = await readThrough('novels')
    const novel: NovelItem = {
      title: '',
      jpTitle: '',
      author: '',
      genre: [],
      status: 'Ongoing',
      coverColor: '#e11d48',
      synopsis: '',
      tagline: '',
      visible: true,
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      pages: [],
      ...body,
      id: body?.id || crypto.randomUUID(),
    }
    list.unshift(novel)
    await writeThrough('novels', list)
    revalidatePath('/')
    return NextResponse.json({ ok: true, item: novel, data: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not add novel.' }, { status: 500 })
  }
}
