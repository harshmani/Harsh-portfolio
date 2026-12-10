import crypto from 'crypto'

let ensured = false

export function ensureServerEnv(): void {
  if (ensured) return

  if (process.env.NODE_ENV === 'production') {
    const missing = [
      !process.env.JWT_SECRET && 'JWT_SECRET',
      !process.env.ADMIN_USERNAME && 'ADMIN_USERNAME',
      !process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH && 'ADMIN_PASSWORD or ADMIN_PASSWORD_HASH',
      !process.env.MONGODB_URI && 'MONGODB_URI',
    ].filter(Boolean)
    if (missing.length) throw new Error(`Missing required production environment variables: ${missing.join(', ')}`)
    ensured = true
    return
  }

  process.env.JWT_SECRET ||= crypto.randomBytes(48).toString('hex')
  process.env.ADMIN_USERNAME ||= 'admin'
  process.env.ADMIN_PASSWORD ||= 'changeme'
  ensured = true
}
