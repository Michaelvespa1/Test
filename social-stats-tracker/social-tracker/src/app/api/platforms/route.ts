import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import db from '@/lib/db'
import { PLATFORM_LIST } from '@/lib/platforms'

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const res = await db.query(
    `SELECT platform, platform_username, platform_display_name, platform_avatar_url, connected_at, last_synced_at
     FROM platform_connections WHERE user_id = $1 AND is_active = true`,
    [session.userId]
  )

  const connected = new Map(res.rows.map((r: any) => [r.platform, r]))

  const platforms = PLATFORM_LIST.map(p => ({
    id: p.id, name: p.name, icon: p.icon, color: p.color, bg: p.bg,
    connected: connected.has(p.id),
    username: connected.get(p.id)?.platform_username,
    displayName: connected.get(p.id)?.platform_display_name,
    avatarUrl: connected.get(p.id)?.platform_avatar_url,
    connectedAt: connected.get(p.id)?.connected_at,
    lastSyncedAt: connected.get(p.id)?.last_synced_at,
  }))

  return NextResponse.json({ platforms })
}
