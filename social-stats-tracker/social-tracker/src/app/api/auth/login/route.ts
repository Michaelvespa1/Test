import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import db from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/session'

export async function POST(req: NextRequest) {
  const { email, password, name, action } = await req.json()
  if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 })

  if (action === 'signup') {
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email])
    if (existing.rows.length) return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    const hash = await bcrypt.hash(password, 12)
    const res = await db.query(
      'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, hash, name || email.split('@')[0]]
    )
    const user = res.rows[0]
    const token = await createSession({ userId: user.id, email: user.email, name: user.name })
    const response = NextResponse.json({ success: true, user: { email: user.email, name: user.name } })
    response.cookies.set('session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 60*60*24*7, path: '/' })
    return response
  }

  // login
  const res = await db.query('SELECT * FROM users WHERE email = $1', [email])
  const user = res.rows[0]
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }
  const token = await createSession({ userId: user.id, email: user.email, name: user.name })
  const response = NextResponse.json({ success: true, user: { email: user.email, name: user.name } })
  response.cookies.set('session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 60*60*24*7, path: '/' })
  return response
}
