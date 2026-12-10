import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, writeThrough } from '@/lib/server/store'
import { ProjectItem } from '@/types/content'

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
    const body = (await req.json()) as Partial<ProjectItem>
    const list = await readThrough('projects')
    const item: ProjectItem = {
      title: '',
      subtitle: '',
      description: '',
      modules: [],
      tech: [],
      links: { live: '', github: '' },
      image: '',
      featured: false,
      showCommentary: false,
      commentary: '',
      ...body,
      id: body?.id || crypto.randomUUID(),
    }
    list.unshift(item)
    await writeThrough('projects', list)
    revalidatePath('/')
    return NextResponse.json({ ok: true, item, data: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not add project.' }, { status: 500 })
  }
}
