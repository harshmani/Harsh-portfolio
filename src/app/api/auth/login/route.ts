import { NextRequest, NextResponse } from 'next/server'
import { AUTH_COOKIE_NAME, signAdminToken, verifyAdminCredentials } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'login', 20, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${limit.retryAfterSec}s.` },
      { status: 429 },
    )
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string }
    const username = String(body?.username || '').trim()
    const password = String(body?.password || '')

    const ok = await verifyAdminCredentials(username, password)
    if (!ok) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 })
    }

    const token = signAdminToken(username)
    const res = NextResponse.json({ token, username })
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
      secure: process.env.NODE_ENV === 'production',
    })
    return res
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Authentication error.' }, { status: 500 })
  }
}
