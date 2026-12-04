import bcrypt from 'bcryptjs'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await req.json()) as { password?: string }
    const password = String(body?.password || '')
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 },
      )
    }

    const hash = await bcrypt.hash(password, 10)
    return NextResponse.json({
      ok: true,
      hash,
      envLine: `ADMIN_PASSWORD_HASH=${hash}`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to generate password hash.' }, { status: 500 })
  }
}
