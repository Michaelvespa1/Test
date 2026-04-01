import { Pool } from 'pg'

declare global { var _pgPool: Pool | undefined }

const pool = global._pgPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
})

if (process.env.NODE_ENV !== 'production') global._pgPool = pool

export default pool
