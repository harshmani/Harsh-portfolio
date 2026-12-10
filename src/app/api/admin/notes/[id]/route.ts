import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { EngineeringNote } from '@/types/content'

export async function PUT(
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
    const body = (await req.json()) as Partial<EngineeringNote>
    const list = await readThrough('notes')
    const idx = list.findIndex((n) => n.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Note not found.' }, { status: 404 })
    }
    list[idx] = {
      ...list[idx],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    }
    await writeThrough('notes', list)
    revalidatePath('/')
    revalidatePath('/notes')
    revalidatePath(`/notes/${id}`)
    return NextResponse.json({ ok: true, item: list[idx], data: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not update note.' }, { status: 500 })
  }
}

export async function DELETE(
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
    const next = (await readThrough('notes')).filter((n) => n.id !== id)
    await writeThrough('notes', next)
    revalidatePath('/')
    revalidatePath('/notes')
    revalidatePath(`/notes/${id}`)
    return NextResponse.json({ ok: true, data: next })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete note.' }, { status: 500 })
  }
}
