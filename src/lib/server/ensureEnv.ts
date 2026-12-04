import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

let ensured = false

export function ensureServerEnv(): void {
  if (ensured) return
  ensured = true

  if (process.env.ENCRYPTION_KEY && process.env.JWT_SECRET) {
    return
  }

  const root = process.cwd()
  const envLocalPath = path.join(root, '.env.local')
  if (fs.existsSync(envLocalPath)) {
    const raw = fs.readFileSync(envLocalPath, 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const k = trimmed.slice(0, eq).trim()
      const v = trimmed.slice(eq + 1).trim()
      if (!(k in process.env)) {
        process.env[k] = v
      }
    }
  }

  if (!process.env.ENCRYPTION_KEY || !process.env.JWT_SECRET) {
    const encryptionKey = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex')
    const jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex')
    process.env.ENCRYPTION_KEY = encryptionKey
    process.env.JWT_SECRET = jwtSecret
    if (!process.env.ADMIN_USERNAME) process.env.ADMIN_USERNAME = 'admin'
    if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
      process.env.ADMIN_PASSWORD = 'changeme'
    }

    if (!fs.existsSync(envLocalPath)) {
      fs.writeFileSync(
        envLocalPath,
        [
          `ENCRYPTION_KEY=${encryptionKey}`,
          `JWT_SECRET=${jwtSecret}`,
          `ADMIN_USERNAME=${process.env.ADMIN_USERNAME}`,
          `ADMIN_PASSWORD=${process.env.ADMIN_PASSWORD || 'changeme'}`,
          'NEXT_PUBLIC_SITE_URL=http://localhost:3000',
          '',
        ].join('\n'),
        'utf8',
      )
    }
  }
}
