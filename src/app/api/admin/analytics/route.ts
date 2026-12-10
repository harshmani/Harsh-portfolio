import { NextRequest, NextResponse } from 'next/server'
import { DEFAULT_ANALYTICS } from '@/lib/defaults'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { readThrough, writeThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }
  const analytics = { ...DEFAULT_ANALYTICS, ...(await readThrough('analytics') || {}) }
  return NextResponse.json(analytics)
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }
  const reset = { ...DEFAULT_ANALYTICS, updatedAt: new Date().toISOString() }
  await writeThrough('analytics', reset)
  return NextResponse.json({ ok: true, analytics: reset })
}
