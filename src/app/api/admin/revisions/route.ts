import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { getRevisions, restoreRevision } from '@/lib/server/store'

async function listMeta() {
  return (await getRevisions()).map((r) => ({
    id: r.id,
    collection: r.collection,
    savedAt: r.savedAt,
    summary: r.summary,
  }))
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  return NextResponse.json({ revisions: await listMeta() })
}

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
    const body = (await req.json()) as { id?: string }
    if (!body?.id) {
      return NextResponse.json({ error: 'Snapshot id required.' }, { status: 400 })
    }

    const result = await restoreRevision(body.id)
    if (!result) {
      return NextResponse.json({ error: 'Snapshot not found.' }, { status: 404 })
    }

    revalidatePath('/')
    revalidatePath('/resume')
    revalidatePath('/notes')
    revalidatePath('/notes/[id]', 'page')
    revalidatePath('/projects/[id]', 'page')
    revalidatePath('/novels/[id]', 'page')

    return NextResponse.json({
      ok: true,
      restoredCollection: result.restoredCollection,
      revisions: await listMeta(),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not restore snapshot.' }, { status: 500 })
  }
}
