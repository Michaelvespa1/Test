import { NextRequest, NextResponse } from 'next/server'
import { PLATFORMS, PlatformId } from '@/lib/platforms'
import { getSession } from '@/lib/session'
import { encrypt } from '@/lib/crypto'
import db from '@/lib/db'
import axios from 'axios'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest, { params }: { params: { platform: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.redirect(new URL('/login', req.url))

  const platformId = params.platform as PlatformId
  const config = PLATFORMS[platformId]
  if (!config) return NextResponse.redirect(new URL('/dashboard?error=unknown_platform', req.url))

  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const storedState = cookies().get(`oauth_state_${platformId}`)?.value

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL('/dashboard?error=invalid_state', req.url))
  }

  cookies().delete(`oauth_state_${platformId}`)

  try {
    const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const redirectUri = `${base}/api/auth/callback/${platformId}`

    // Exchange code for tokens
    let tokenData: any
    if (platformId === 'tiktok') {
      const res = await axios.post(config.tokenUrl, new URLSearchParams({
        client_key: config.clientId(),
        client_secret: config.clientSecret(),
        code, grant_type: 'authorization_code', redirect_uri: redirectUri,
      }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      tokenData = res.data.data
    } else {
      const res = await axios.post(config.tokenUrl, new URLSearchParams({
        client_id: config.clientId(),
        client_secret: config.clientSecret(),
        code, grant_type: 'authorization_code', redirect_uri: redirectUri,
      }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      tokenData = res.data
    }

    const accessToken = tokenData.access_token
    const refreshToken = tokenData.refresh_token || null
    const expiresIn = tokenData.expires_in || 3600
    const expiresAt = new Date(Date.now() + expiresIn * 1000)

    // For Meta, exchange for long-lived token
    let finalAccessToken = accessToken
    if (platformId === 'instagram' || platformId === 'facebook') {
      const llRes = await axios.get(`https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.clientId()}&client_secret=${config.clientSecret()}&fb_exchange_token=${accessToken}`)
      finalAccessToken = llRes.data.access_token
    }

    // Upsert connection
    await db.query(`
      INSERT INTO platform_connections (user_id, platform, access_token, refresh_token, token_expires_at, scopes, connected_at, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), true)
      ON CONFLICT (user_id, platform) DO UPDATE SET
        access_token = EXCLUDED.access_token,
        refresh_token = EXCLUDED.refresh_token,
        token_expires_at = EXCLUDED.token_expires_at,
        scopes = EXCLUDED.scopes,
        connected_at = NOW(),
        is_active = true
    `, [session.userId, platformId, encrypt(finalAccessToken), refreshToken ? encrypt(refreshToken) : null, expiresAt, config.scopes])

    return NextResponse.redirect(new URL(`/dashboard?connected=${platformId}`, req.url))
  } catch (err: any) {
    console.error(`OAuth callback error for ${platformId}:`, err?.response?.data || err.message)
    return NextResponse.redirect(new URL(`/dashboard?error=connection_failed&platform=${platformId}`, req.url))
  }
}
