import crypto from 'crypto'

const ALG = 'aes-256-gcm'
const IV_LENGTH = 12

export interface EncryptedPayload {
  v: number
  alg: string
  iv: string
  tag: string
  data: string
}

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY
  if (!hex || hex.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be a 64-character hex string (32 bytes).')
  }
  return Buffer.from(hex, 'hex')
}

export function encryptJson<T>(value: T): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALG, getKey(), iv)
  const plaintext = Buffer.from(JSON.stringify(value), 'utf8')
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()

  const payload: EncryptedPayload = {
    v: 1,
    alg: ALG,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: encrypted.toString('base64'),
  }

  return JSON.stringify(payload)
}

export function decryptJson<T>(payload: string | EncryptedPayload): T {
  const parsed: EncryptedPayload = typeof payload === 'string' ? JSON.parse(payload) : payload
  const iv = Buffer.from(parsed.iv, 'base64')
  const tag = Buffer.from(parsed.tag, 'base64')
  const data = Buffer.from(parsed.data, 'base64')
  const decipher = crypto.createDecipheriv(ALG, getKey(), iv)
  decipher.setAuthTag(tag)
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()])
  return JSON.parse(decrypted.toString('utf8')) as T
}
