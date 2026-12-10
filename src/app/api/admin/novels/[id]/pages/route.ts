import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { NovelPage } from '@/types/content'

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-write', 80, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  try {
    const { id } = await context.params
    const body = (await req.json()) as Partial<NovelPage>
    const list = await readThrough('novels')
    const idx = list.findIndex((n) => n.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Novel not found.' }, { status: 404 })
    }
    const page: NovelPage = {
      chapter: '',
      chapterTitle: '',
      pageNumber: Number(body?.pageNumber) || (list[idx].pages || []).length + 1,
      content: '',
      ...body,
      id: body?.id || crypto.randomUUID(),
    }
    list[idx].pages = [...(list[idx].pages || []), page].sort(
      (a, b) => Number(a.pageNumber) - Number(b.pageNumber),
    )
    list[idx].updatedAt = new Date().toISOString().slice(0, 10)
    await writeThrough('novels', list)
    revalidatePath('/')
    revalidatePath(`/novels/${id}`)
    return NextResponse.json({ ok: true, page, novel: list[idx] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not add page.' }, { status: 500 })
  }
}
