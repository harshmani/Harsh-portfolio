import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { getPublicContent, readThrough } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const content = await getPublicContent({ includePrivateProfileFields: true })
    const messages = await readThrough('messages')
    return NextResponse.json({
      ...content,
      unreadMessages: Array.isArray(messages) ? messages.filter((m) => (m.status || (m.read ? 'handled' : 'new')) === 'new').length : 0,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Unable to load content.' }, { status: 500 })
  }
}
