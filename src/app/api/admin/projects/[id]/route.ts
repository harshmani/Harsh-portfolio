import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { ProjectItem } from '@/types/content'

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
    const body = (await req.json()) as Partial<ProjectItem>
    const list = await readThrough('projects')
    const idx = list.findIndex((p) => p.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
    }
    list[idx] = { ...list[idx], ...body, id }
    await writeThrough('projects', list)
    revalidatePath('/')
    revalidatePath('/resume')
    revalidatePath(`/projects/${id}`)
    return NextResponse.json({ ok: true, item: list[idx], data: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not update project.' }, { status: 500 })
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
    const next = (await readThrough('projects')).filter((p) => p.id !== id)
    await writeThrough('projects', next)
    revalidatePath('/')
    return NextResponse.json({ ok: true, data: next })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete project.' }, { status: 500 })
  }
}
