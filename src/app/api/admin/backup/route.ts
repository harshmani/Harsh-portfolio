import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { COLLECTIONS, CollectionName, readThrough, writeThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const collections: Record<string, unknown> = {}
    for (const col of COLLECTIONS) {
      collections[col] = await readThrough(col)
    }

    const backup = {
      exportedAt: new Date().toISOString(),
      version: 2,
      collections,
    }

    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Backup export failed.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await req.json()) as { collections?: Record<string, unknown> }
    const incoming = body?.collections
    if (!incoming || typeof incoming !== 'object') {
      return NextResponse.json({ error: 'Invalid backup format.' }, { status: 400 })
    }

    const restored: string[] = []
    for (const col of COLLECTIONS) {
      if (col in incoming && incoming[col] !== undefined) {
        await writeThrough(col as CollectionName, incoming[col] as never)
        restored.push(col)
      }
    }

    if (restored.length === 0) {
      return NextResponse.json({ error: 'No recognized collections in backup.' }, { status: 400 })
    }

    revalidatePath('/')
    return NextResponse.json({ ok: true, restored })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Backup restore failed.' }, { status: 500 })
  }
}
