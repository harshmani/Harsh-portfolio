import { NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/server/store'

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ ok: false, database: 'unavailable', code: 'MONGODB_URI_MISSING' }, { status: 503 })
  }

  try {
    const db = await getMongoDb()
    await db.command({ ping: 1 })
    return NextResponse.json({ ok: true, database: 'connected' })
  } catch (error) {
    const errorCode = error && typeof error === 'object' && 'code' in error ? error.code : undefined
    const code = errorCode === 18
      ? 'MONGODB_AUTH_FAILED'
      : error instanceof Error && error.name === 'MongoServerSelectionError'
        ? 'MONGODB_UNREACHABLE'
        : 'MONGODB_CONNECTION_FAILED'

    console.error(`[health] ${code}`)
    return NextResponse.json({ ok: false, database: 'unavailable', code }, { status: 503 })
  }
}
