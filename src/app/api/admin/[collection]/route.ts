import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { normalizeAnimePayload } from '@/lib/server/normalize'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { withSkillLogos } from '@/lib/skillLogoCatalog'
import type { SkillsData } from '@/types/content'
import { CollectionName, readThrough, writeThrough } from '@/lib/server/store'

const ALLOWED: CollectionName[] = [
  'profile',
  'skills',
  'experience',
  'projects',
  'achievements',
  'anime',
  'novels',
  'notes',
]

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ collection: string }> },
) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-write', 80, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  const { collection } = await context.params
  if (!ALLOWED.includes(collection as CollectionName)) {
    return NextResponse.json({ error: 'Unknown collection.' }, { status: 404 })
  }

  try {
    const body = await req.json()
    const col = collection as CollectionName
    const data = col === 'anime' ? normalizeAnimePayload(body)
      : col === 'skills' ? withSkillLogos(body as SkillsData) : body
    await writeThrough(col, data)
    revalidatePath('/')
    revalidatePath('/resume')
    revalidatePath('/projects/[id]', 'page')
    revalidatePath('/novels/[id]', 'page')
    return NextResponse.json({ ok: true, collection: col, data: await readThrough(col) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Save failed.' }, { status: 500 })
  }
}
