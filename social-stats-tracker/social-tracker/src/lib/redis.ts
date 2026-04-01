import Redis from 'ioredis'

declare global { var _redis: Redis | undefined }

const redis = global._redis ?? new Redis(process.env.REDIS_URL!, { lazyConnect: true, maxRetriesPerRequest: 2 })
if (process.env.NODE_ENV !== 'production') global._redis = redis

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const val = await redis.get(key)
      return val ? JSON.parse(val) : null
    } catch { return null }
  },
  async set(key: string, value: unknown, ttlSeconds = 900) {
    try { await redis.setex(key, ttlSeconds, JSON.stringify(value)) } catch {}
  },
  async del(key: string) {
    try { await redis.del(key) } catch {}
  }
}

export default redis
