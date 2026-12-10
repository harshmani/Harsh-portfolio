import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { NovelPage } from '@/types/content'

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string; pageId: string }> },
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
    const { id, pageId } = await context.params
    const body = (await req.json()) as Partial<NovelPage>
    const list = await readThrough('novels')
    const idx = list.findIndex((n) => n.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Novel not found.' }, { status: 404 })
    }
    const pIdx = (list[idx].pages || []).findIndex((p) => p.id === pageId)
    if (pIdx === -1) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 })
    }
    list[idx].pages[pIdx] = {
      ...list[idx].pages[pIdx],
      ...body,
      pageNumber: Number(body.pageNumber ?? list[idx].pages[pIdx].pageNumber),
      id: pageId,
    }
    list[idx].pages.sort((a, b) => Number(a.pageNumber) - Number(b.pageNumber))
    list[idx].updatedAt = new Date().toISOString().slice(0, 10)
    await writeThrough('novels', list)
    revalidatePath('/')
    revalidatePath(`/novels/${id}`)
    return NextResponse.json({ ok: true, page: list[idx].pages[pIdx], novel: list[idx] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not update page.' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; pageId: string }> },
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
    const { id, pageId } = await context.params
    const list = await readThrough('novels')
    const idx = list.findIndex((n) => n.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Novel not found.' }, { status: 404 })
    }
    list[idx].pages = (list[idx].pages || []).filter((p) => p.id !== pageId)
    list[idx].updatedAt = new Date().toISOString().slice(0, 10)
    await writeThrough('novels', list)
    revalidatePath('/')
    revalidatePath(`/novels/${id}`)
    return NextResponse.json({ ok: true, novel: list[idx] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete page.' }, { status: 500 })
  }
}
