import { NextRequest, NextResponse } from 'next/server'
import { recordAnalyticsEvent } from '@/lib/server/store'
import { readAsset } from '@/lib/server/assetStore'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const resume = await readAsset('resume.pdf')
  if (!resume) {
    return NextResponse.json({ error: 'Resume is not available yet.' }, { status: 404 })
  }
  const inline = req.nextUrl.searchParams.get('inline') === '1'
  if (!inline) {
    try {
      await recordAnalyticsEvent('resume')
    } catch {
      // non-fatal
    }
  }
  return new NextResponse(new Uint8Array(resume.data), {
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
