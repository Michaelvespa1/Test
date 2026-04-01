import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { decrypt } from '@/lib/crypto'
import { cache } from '@/lib/redis'
import db from '@/lib/db'
import {
  fetchInstagramStats, fetchFacebookStats, fetchTikTokStats,
  fetchYouTubeStats, fetchLinkedInStats, fetchPinterestStats, fetchSnapchatStats
} from '@/lib/platformApis'

const FETCHERS: Record<string, (token: string) => Promise<any>> = {
  instagram: fetchInstagramStats,
  facebook: fetchFacebookStats,
  tiktok: fetchTikTokStats,
  youtube: fetchYouTubeStats,
  linkedin: fetchLinkedInStats,
  pinterest: fetchPinterestStats,
  snapchat: fetchSnapchatStats,
}

export async function GET(req: NextRequest, { params }: { params: { platform: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { platform } = params
  const forceRefresh = req.nextUrl.searchParams.get('refresh') === '1'
  const cacheKey = `stats:${session.userId}:${platform}`

  if (!forceRefresh) {
    const cached = await cache.get(cacheKey)
    if (cached) return NextResponse.json({ ...cached as object, fromCache: true })
  }

  const connRes = await db.query(
    `SELECT * FROM platform_connections WHERE user_id = $1 AND platform = $2 AND is_active = true LIMIT 1`,
    [session.userId, platform]
  )
  const conn = connRes.rows[0]
  if (!conn) return NextResponse.json({ error: 'Not connected', connected: false }, { status: 404 })

  const fetcher = FETCHERS[platform]
  if (!fetcher) return NextResponse.json({ error: 'Unknown platform' }, { status: 400 })

  try {
    const accessToken = decrypt(conn.access_token)
    const data = await fetcher(accessToken)

    // Cache for 15 minutes
    await cache.set(cacheKey, data, 900)

    // Update last_synced
    await db.query(`UPDATE platform_connections SET last_synced_at = NOW() WHERE id = $1`, [conn.id])

    return NextResponse.json({ ...data, fromCache: false, lastSynced: new Date().toISOString() })
  } catch (err: any) {
    console.error(`Stats fetch error for ${platform}:`, err?.response?.data || err.message)
    return NextResponse.json({ error: err.message || 'Failed to fetch stats', connected: true }, { status: 500 })
  }
}
