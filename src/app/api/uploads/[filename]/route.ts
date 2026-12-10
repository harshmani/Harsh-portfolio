import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { readAsset } from '@/lib/server/assetStore'

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
  '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webm': 'audio/webm',
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params
  const safeName = path.basename(filename)
  if (!safeName || safeName !== filename || safeName.startsWith('.')) {
    return NextResponse.json({ error: 'Invalid filename.' }, { status: 400 })
  }
  const contentType = MIME_BY_EXT[path.extname(safeName).toLowerCase()]
  if (!contentType) return NextResponse.json({ error: 'Unsupported file type.' }, { status: 400 })

  const result = await readAsset(safeName)
  if (!result) return NextResponse.json({ error: 'File not found.' }, { status: 404 })

  const { data, asset } = result
  const isAudio = contentType.startsWith('audio/')
  const range = isAudio ? req.headers.get('range') : null
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match) return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${data.length}` } })
    const suffix = !match[1] && match[2] ? Number(match[2]) : null
    const start = suffix !== null ? Math.max(0, data.length - suffix) : (match[1] ? Number(match[1]) : 0)
    const requestedEnd = suffix !== null ? data.length - 1 : (match[2] ? Number(match[2]) : data.length - 1)
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(requestedEnd) || start >= data.length || requestedEnd < start) {
      return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${data.length}` } })
    }
    const end = Math.min(requestedEnd, data.length - 1)
    const chunk = data.subarray(start, end + 1)
    return new NextResponse(new Uint8Array(chunk), {
      status: 206,
      headers: {
        'Content-Type': asset.contentType || contentType,
        'Content-Length': String(chunk.length),
        'Content-Range': `bytes ${start}-${end}/${data.length}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      'Content-Type': asset.contentType || contentType,
      ...(isAudio ? { 'Accept-Ranges': 'bytes' } : {}),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
