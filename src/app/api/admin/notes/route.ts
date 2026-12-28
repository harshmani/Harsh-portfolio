import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { EngineeringNote } from '@/types/content'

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
    const body = (await req.json()) as Partial<EngineeringNote>
    const list = await readThrough('notes')
    const item: EngineeringNote = {
      id: body?.id?.trim() || `note-${crypto.randomUUID().slice(0, 8)}`,
      title: body?.title || 'Untitled Note',
      subtitle: body?.subtitle || '',
      tags: Array.isArray(body?.tags) ? body.tags : [],
      publishedAt: body?.publishedAt || new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
      visible: body?.visible !== false,
      featured: Boolean(body?.featured),
      readingMinutes: body?.readingMinutes,
      content: body?.content || '',
      category: body?.category === 'learning' || body?.category === 'changelog' ? body.category : 'engineering',
    }

    list.unshift(item)
    await writeThrough('notes', list)
    revalidatePath('/')
    revalidatePath('/notes')
    revalidatePath(`/notes/${item.id}`)
    return NextResponse.json({ ok: true, item, data: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not add engineering note.' }, { status: 500 })
  }
}
