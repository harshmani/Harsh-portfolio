import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

const IMAGES_DIR = path.join(process.cwd(), 'uploads', 'images')
const AUDIO_DIR = path.join(process.cwd(), 'uploads', 'audio')

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.webm': 'audio/webm',
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params
  const safeName = path.basename(filename)
  if (!safeName || safeName !== filename || safeName.startsWith('.')) {
    return NextResponse.json({ error: 'Invalid filename.' }, { status: 400 })
  }

  const ext = path.extname(safeName).toLowerCase()
  const contentType = MIME_BY_EXT[ext]
  if (!contentType) {
    return NextResponse.json({ error: 'Unsupported file type.' }, { status: 400 })
  }

  const isAudio = contentType.startsWith('audio/')
  const target = path.join(isAudio ? AUDIO_DIR : IMAGES_DIR, safeName)
  if (!fs.existsSync(target)) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 })
  }

  const stat = fs.statSync(target)
  const range = _req.headers.get('range')
  if (isAudio && range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match) {
      return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } })
    }
    const suffixLength = !match[1] && match[2] ? Number(match[2]) : null
    const start = suffixLength !== null ? Math.max(0, stat.size - suffixLength) : (match[1] ? Number(match[1]) : 0)
    const requestedEnd = suffixLength !== null ? stat.size - 1 : (match[2] ? Number(match[2]) : stat.size - 1)
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(requestedEnd) || start >= stat.size || requestedEnd < start) {
      return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } })
    }
    const end = Math.min(requestedEnd, stat.size - 1)
    const chunk = Buffer.alloc(end - start + 1)
    const fd = fs.openSync(target, 'r')
    try {
      fs.readSync(fd, chunk, 0, chunk.length, start)
    } finally {
      fs.closeSync(fd)
    }
    return new NextResponse(chunk, {
      status: 206,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(chunk.length),
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }

  const buffer = fs.readFileSync(target)
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      ...(isAudio ? { 'Accept-Ranges': 'bytes' } : {}),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
