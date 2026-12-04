import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'

const IMAGES_DIR = path.join(process.cwd(), 'uploads', 'images')
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  if (!fs.existsSync(IMAGES_DIR)) {
    return NextResponse.json({ files: [] })
  }

  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => ALLOWED_EXT.has(path.extname(f).toLowerCase()))
    .map((f) => {
      const stat = fs.statSync(path.join(IMAGES_DIR, f))
      return {
        filename: f,
        url: `/api/uploads/${f}`,
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
      }
    })
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))

  return NextResponse.json({ files })
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const filename = req.nextUrl.searchParams.get('filename') || ''
  const safeName = path.basename(filename)
  if (!safeName || safeName !== filename || !ALLOWED_EXT.has(path.extname(safeName).toLowerCase())) {
    return NextResponse.json({ error: 'Invalid filename.' }, { status: 400 })
  }

  const target = path.join(IMAGES_DIR, safeName)
  if (fs.existsSync(target)) {
    fs.unlinkSync(target)
  }
  return NextResponse.json({ ok: true })
}
