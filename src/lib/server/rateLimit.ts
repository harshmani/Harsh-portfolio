import { NextRequest } from 'next/server'

interface RateEntry {
  count: number
  resetAt: number
}

const globalForRate = globalThis as unknown as {
  __rateBuckets?: Map<string, RateEntry>
}

const buckets = globalForRate.__rateBuckets ?? new Map<string, RateEntry>()
globalForRate.__rateBuckets = buckets

export function checkRateLimit(
  req: NextRequest,
  keyPrefix: string,
  maxRequests = 40,
  windowMs = 15 * 60 * 1000,
): { allowed: boolean; retryAfterSec: number } {
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local'
  const key = `${keyPrefix}:${ip}`
  const now = Date.now()
  const entry = buckets.get(key)

  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSec: 0 }
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }

  entry.count += 1
  return { allowed: true, retryAfterSec: 0 }
}
