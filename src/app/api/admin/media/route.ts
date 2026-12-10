import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { deleteAsset, listAssets } from '@/lib/server/assetStore'

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const files = (await listAssets())
    .filter((file) => ALLOWED_EXT.has(path.extname(file.filename).toLowerCase()))
    .map((file) => ({
      filename: file.filename,
      url: `/api/uploads/${file.filename}`,
      size: file.length,
      updatedAt: file.uploadDate.toISOString(),
    }))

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

  await deleteAsset(safeName)
  return NextResponse.json({ ok: true })
}
