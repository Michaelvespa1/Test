import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'dev-secret-change-me')

export interface Session { userId: string; email: string; name: string }

export async function createSession(payload: Session): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET)
}

export async function getSession(): Promise<Session | null> {
  try {
    const token = cookies().get('session')?.value
    if (!token) return null
    const { payload } = await jwtVerify(token, SECRET)
    return payload as unknown as Session
  } catch { return null }
}

export function setSessionCookie(token: string) {
  cookies().set('session', token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', maxAge: 60 * 60 * 24 * 7, path: '/'
  })
}

export function clearSessionCookie() {
  cookies().delete('session')
}
