import { NextRequest, NextResponse } from 'next/server'
import { PLATFORMS, PlatformId } from '@/lib/platforms'
import { getSession } from '@/lib/session'
import { randomBytes } from 'crypto'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest, { params }: { params: { platform: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.redirect(new URL('/login', req.url))

  const platformId = params.platform as PlatformId
  const config = PLATFORMS[platformId]
  if (!config) return NextResponse.json({ error: 'Unknown platform' }, { status: 400 })

  const state = randomBytes(16).toString('hex')
  cookies().set(`oauth_state_${platformId}`, state, { httpOnly: true, maxAge: 600, path: '/' })

  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const redirectUri = `${base}/api/auth/callback/${platformId}`

  const params2 = new URLSearchParams({
    client_id: config.clientId(),
    redirect_uri: redirectUri,
    scope: config.scopes.join(platformId === 'linkedin' ? ' ' : ','),
    response_type: 'code',
    state,
    ...(platformId === 'youtube' ? { access_type: 'offline', prompt: 'consent' } : {}),
    ...(platformId === 'tiktok' ? { client_key: config.clientId() } : {}),
  })

  return NextResponse.redirect(`${config.authUrl}?${params2}`)
}
