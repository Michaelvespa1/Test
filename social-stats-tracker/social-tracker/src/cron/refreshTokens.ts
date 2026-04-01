import cron from 'node-cron'
import db from '../lib/db'
import { encrypt, decrypt } from '../lib/crypto'
import axios from 'axios'
import { PLATFORMS, PlatformId } from '../lib/platforms'

// Run every hour
cron.schedule('0 * * * *', async () => {
  console.log('[cron] Checking for tokens to refresh...')
  try {
    // Find tokens expiring in the next 2 hours
    const res = await db.query(`
      SELECT * FROM platform_connections
      WHERE is_active = true
        AND refresh_token IS NOT NULL
        AND token_expires_at < NOW() + INTERVAL '2 hours'
    `)

    for (const conn of res.rows) {
      try {
        const config = PLATFORMS[conn.platform as PlatformId]
        if (!config) continue

        const refreshToken = decrypt(conn.refresh_token)
        const tokenRes = await axios.post(config.tokenUrl, new URLSearchParams({
          client_id: config.clientId(),
          client_secret: config.clientSecret(),
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })

        const newToken = tokenRes.data.access_token
        const newRefresh = tokenRes.data.refresh_token || refreshToken
        const expiresIn = tokenRes.data.expires_in || 3600

        await db.query(`
          UPDATE platform_connections
          SET access_token = $1, refresh_token = $2, token_expires_at = $3
          WHERE id = $4
        `, [encrypt(newToken), encrypt(newRefresh), new Date(Date.now() + expiresIn * 1000), conn.id])

        console.log(`[cron] Refreshed token for ${conn.platform} / user ${conn.user_id}`)
      } catch (err: any) {
        console.error(`[cron] Failed to refresh ${conn.platform} for user ${conn.user_id}:`, err.message)
      }
    }
  } catch (err) {
    console.error('[cron] Error in refresh job:', err)
  }
})

console.log('[cron] Token refresh job scheduled (hourly)')
