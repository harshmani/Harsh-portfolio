import { NextResponse } from 'next/server'
import { getPublicContent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json(await getPublicContent())
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Unable to load content.' }, { status: 500 })
  }
}
