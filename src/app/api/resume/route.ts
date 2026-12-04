import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { recordAnalyticsEvent } from '@/lib/server/store'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const file = path.join(process.cwd(), 'uploads', 'resume.pdf')
  if (!fs.existsSync(file)) {
    return NextResponse.json({ error: 'Resume is not available yet.' }, { status: 404 })
  }
  const buffer = fs.readFileSync(file)
  const inline = req.nextUrl.searchParams.get('inline') === '1'
  if (!inline) {
    try {
      recordAnalyticsEvent('resume')
    } catch {
      // non-fatal
    }
  }
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': inline
        ? 'inline; filename="Harsh_Mani_Singh_Resume.pdf"'
        : 'attachment; filename="Harsh_Mani_Singh_Resume.pdf"',
      'Cache-Control': 'no-store',
    },
  })
}
