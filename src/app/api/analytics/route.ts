import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { recordAnalyticsEvent } from '@/lib/server/store'

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'analytics', 120, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 })
  }

  try {
    const body = (await req.json()) as { type?: string; id?: string; source?: string }
    const type = body?.type
    if (type !== 'view' && type !== 'resume' && type !== 'novel' && type !== 'project' && type !== 'project_detail' && type !== 'contact') {
      return NextResponse.json({ error: 'Invalid event type.' }, { status: 400 })
    }
    const source = body.source === 'search' || body.source === 'referral' ? body.source : 'direct'
    await recordAnalyticsEvent(type, body.id ? String(body.id).slice(0, 120) : undefined, source)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
