import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/server/auth'
import { readThrough, writeEncrypted } from '@/lib/server/store'

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const { id } = await context.params
    const body = (await req.json()) as { read?: boolean }
    const list = readThrough('messages')
    const idx = list.findIndex((m) => m.id === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Message not found.' }, { status: 404 })
    }
    list[idx] = { ...list[idx], read: Boolean(body.read) }
    writeEncrypted('messages', list)
    return NextResponse.json({ ok: true, message: list[idx], messages: list })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not update message.' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getAuthenticatedAdmin(req)
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const { id } = await context.params
    const next = readThrough('messages').filter((m) => m.id !== id)
    writeEncrypted('messages', next)
    return NextResponse.json({ ok: true, messages: next })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete message.' }, { status: 500 })
  }
}
