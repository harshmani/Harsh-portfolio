import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'

const IMAGES_DIR = path.join(process.cwd(), 'uploads', 'images')
const MAX_IMG_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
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

    const ext = ALLOWED_TYPES[file.type]
    if (!ext) {
      return NextResponse.json(
        { error: 'Image must be JPG, PNG, WebP, GIF, or ICO.' },
        { status: 400 },
      )
    }

    if (file.size > MAX_IMG_BYTES) {
      return NextResponse.json({ error: 'Image must be under 5 MB.' }, { status: 400 })
    }

    if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true })
    const filename = `${crypto.randomUUID()}${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(path.join(IMAGES_DIR, filename), buffer)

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
