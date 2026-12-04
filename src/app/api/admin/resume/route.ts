import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { checkRateLimit } from '@/lib/server/rateLimit'

const UPLOADS_DIR = path.join(process.cwd(), 'uploads')
const RESUME_PATH = path.join(UPLOADS_DIR, 'resume.pdf')
const MAX_PDF_BYTES = 8 * 1024 * 1024

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  if (!fs.existsSync(RESUME_PATH)) {
    return NextResponse.json({ exists: false, size: 0, updatedAt: null })
  }

  const stat = fs.statSync(RESUME_PATH)
  return NextResponse.json({
    exists: true,
    filename: 'resume.pdf',
    size: stat.size,
    updatedAt: stat.mtime.toISOString(),
  })
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = checkRateLimit(req, 'admin-upload', 30, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('resume')
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 })
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Resume must be a PDF.' }, { status: 400 })
    }
    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: 'Resume must be under 8 MB.' }, { status: 400 })
    }

    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true })
    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(RESUME_PATH, buffer)

    return NextResponse.json({
      ok: true,
      filename: 'resume.pdf',
      size: buffer.length,
      updatedAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  if (fs.existsSync(RESUME_PATH)) {
    fs.unlinkSync(RESUME_PATH)
  }
  return NextResponse.json({ ok: true })
}
