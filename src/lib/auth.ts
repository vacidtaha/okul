import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'

const KNOWN_WEAK_SECRETS = [
  'dev-secret-do-not-use-in-production-change-me',
  'okul-tedarik-super-secret-key-2024-change-in-production',
]

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET

  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build') {
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required in production')
    }
    if (KNOWN_WEAK_SECRETS.includes(secret)) {
      throw new Error('JWT_SECRET must be changed from the default value in production. Use: openssl rand -base64 32')
    }
  } else if (!secret && process.env.NODE_ENV !== 'production') {
    console.warn('[AUTH] JWT_SECRET is not set. Using default development secret.')
  }

  return new TextEncoder().encode(secret || 'dev-secret-do-not-use-in-production-change-me')
}

let _jwtSecret: Uint8Array | null = null
function getSecret(): Uint8Array {
  if (!_jwtSecret) _jwtSecret = getJwtSecret()
  return _jwtSecret
}

export interface JWTPayload {
  id: string
  email: string
  type: 'admin' | 'mudur'
  name: string
  schoolId?: string // Mudur icin
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function createToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || '7d')
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function getAdminSession(): Promise<JWTPayload | null> {
  const session = await getSession()
  if (!session || session.type !== 'admin') return null
  return session
}

export async function getMudurSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('mudur_token')?.value
  if (!token) return null
  const session = await verifyToken(token)
  if (!session || session.type !== 'mudur') return null
  return session
}
