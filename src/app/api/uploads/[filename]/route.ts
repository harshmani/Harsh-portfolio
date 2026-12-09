import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

const IMAGES_DIR = path.join(process.cwd(), 'uploads', 'images')

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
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

  const target = path.join(IMAGES_DIR, safeName)
  if (!fs.existsSync(target)) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 })
  }

  const buffer = fs.readFileSync(target)
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
