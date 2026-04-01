import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import db from '@/lib/db'
import { cache } from '@/lib/redis'

export async function DELETE(req: NextRequest, { params }: { params: { platform: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await db.query(
    `UPDATE platform_connections SET is_active = false WHERE user_id = $1 AND platform = $2`,
    [session.userId, params.platform]
  )
  await cache.del(`stats:${session.userId}:${params.platform}`)

  return NextResponse.json({ success: true })
}
