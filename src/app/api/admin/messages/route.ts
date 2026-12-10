import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const list = await readThrough('messages')
    return NextResponse.json({ messages: Array.isArray(list) ? list : [] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not load messages.' }, { status: 500 })
  }
}
