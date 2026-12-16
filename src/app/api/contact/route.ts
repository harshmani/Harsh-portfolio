import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/server/rateLimit'
import { readThrough, recordAnalyticsEvent, writeThrough } from '@/lib/server/store'
import { ContactMessage } from '@/types/content'

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'contact', 10, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many messages sent. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 },
    )
  }

  try {
    const body = (await req.json()) as Record<string, unknown>

    // Honeypot anti-spam trap: silently succeed without saving bot submissions
    if (String(body?.website || '').trim()) {
      return NextResponse.json({ ok: true })
    }

    const name = String(body?.name || '').trim()
    const email = String(body?.email || '').trim()
    const subject = String(body?.subject || '').trim()
    const message = String(body?.message || '').trim()

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 },
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    if (message.length > 5000 || name.length > 150 || subject.length > 200) {
      return NextResponse.json({ error: 'Input exceeds allowed length.' }, { status: 400 })
    }

    const list = await readThrough('messages')
    const item: ContactMessage = {
      id: crypto.randomUUID(),
      name,
      email,
      subject: subject || 'Portfolio Inquiry',
      message,
      read: false,
      status: 'new',
      createdAt: new Date().toISOString(),
    }

    await writeThrough('messages', [item, ...(Array.isArray(list) ? list : [])])
    await recordAnalyticsEvent('contact').catch(() => {})

    // Optional webhook alert (Slack/Discord/custom) if configured in env
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `New Portfolio Inquiry from ${name} (${email})\nSubject: ${item.subject}\n\n${message}`,
          content: `**New Portfolio Inquiry** from **${name}** (${email})\n**Subject:** ${item.subject}\n> ${message}`,
        }),
      }).catch(() => {})
    }

    return NextResponse.json({ ok: true, id: item.id })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not send message.' }, { status: 500 })
  }
}
