import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { ensureServerEnv } from './ensureEnv'

export const AUTH_COOKIE_NAME = 'directors_cut_token'

export interface AuthUser {
  sub: string
  role: string
  iat?: number
  exp?: number
}

const globalForAuth = globalThis as unknown as {
  __adminPasswordHash?: string
}

export function getPasswordHash(): string {
  ensureServerEnv()
  if (process.env.ADMIN_PASSWORD_HASH) {
    return process.env.ADMIN_PASSWORD_HASH
  }
  if (!globalForAuth.__adminPasswordHash) {
    globalForAuth.__adminPasswordHash = bcrypt.hashSync(
      process.env.ADMIN_PASSWORD || 'changeme',
      10,
    )
  }
  return globalForAuth.__adminPasswordHash
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  ensureServerEnv()
  const expectedUser = process.env.ADMIN_USERNAME || 'admin'
  if (username !== expectedUser || !password) return false
  return bcrypt.compare(password, getPasswordHash())
}

export function signAdminToken(username: string): string {
  ensureServerEnv()
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is not configured.')
  return jwt.sign({ sub: username, role: 'admin' }, secret, { expiresIn: '12h' })
}

export function verifyToken(token: string | null | undefined): AuthUser | null {
  if (!token) return null
  ensureServerEnv()
  const secret = process.env.JWT_SECRET
  if (!secret) return null
  try {
    return jwt.verify(token, secret) as AuthUser
  } catch {
    return null
  }
}

export async function getAuthenticatedAdmin(req?: NextRequest): Promise<AuthUser | null> {
  if (req) {
    const header = req.headers.get('authorization') || ''
    if (header.startsWith('Bearer ')) {
      const user = verifyToken(header.slice(7))
      if (user) return user
    }
    const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value
    if (cookieToken) {
      const user = verifyToken(cookieToken)
      if (user) return user
    }
    return null
  }

  const cookieStore = await cookies()
  const cookieToken = cookieStore.get(AUTH_COOKIE_NAME)?.value
  return verifyToken(cookieToken)
}
