import { NextResponse } from 'next/server'
import { renderSitemapYaml } from '@/lib/server/seo'

export const dynamic = 'force-dynamic'

export async function GET() {
  const yaml = await renderSitemapYaml()
  return new NextResponse(yaml, {
    status: 200,
    headers: {
      'Content-Type': 'text/yaml; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}
