import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'

const IMAGES_DIR = path.join(process.cwd(), 'uploads', 'images')
const AUDIO_DIR = path.join(process.cwd(), 'uploads', 'audio')
const MAX_IMG_BYTES = 5 * 1024 * 1024
const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
}
const ALLOWED_AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': '.mp3',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/aac': '.aac',
  'audio/ogg': '.ogg',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/webm': '.webm',
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-upload', 40, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 })
    }

    const isAudio = Boolean(ALLOWED_AUDIO_TYPES[file.type])
    const ext = (isAudio ? ALLOWED_AUDIO_TYPES : ALLOWED_IMAGE_TYPES)[file.type]
    if (!ext) {
      return NextResponse.json(
        { error: 'Upload a supported image or audio file (MP3, M4A, AAC, OGG, WAV, WebM).' },
        { status: 400 },
      )
    }

    if (file.size > (isAudio ? MAX_AUDIO_BYTES : MAX_IMG_BYTES)) {
      return NextResponse.json({ error: isAudio ? 'Audio must be under 20 MB.' : 'Image must be under 5 MB.' }, { status: 400 })
    }

    const targetDir = isAudio ? AUDIO_DIR : IMAGES_DIR
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true })
    const filename = `${crypto.randomUUID()}${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(path.join(targetDir, filename), buffer)

    return NextResponse.json({
      ok: true,
      filename,
      url: `/api/uploads/${filename}`,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 })
  }
}
