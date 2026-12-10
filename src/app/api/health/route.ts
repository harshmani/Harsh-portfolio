import { NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/server/store'

export async function GET() {
  try {
    const db = await getMongoDb()
    await db.command({ ping: 1 })
    return NextResponse.json({ ok: true, database: 'connected' })
  } catch {
    return NextResponse.json({ ok: false, database: 'unavailable' }, { status: 503 })
  }
}
