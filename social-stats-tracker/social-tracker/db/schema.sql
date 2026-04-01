-- Run this once on your PostgreSQL database to set up all tables

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Users table (people who log into YOUR tracker)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- One row per connected social platform per user
CREATE TABLE IF NOT EXISTS platform_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL, -- 'instagram', 'facebook', 'tiktok', 'youtube', 'linkedin', 'pinterest', 'snapchat'
  platform_user_id TEXT,  -- the ID on that platform
  platform_username TEXT,
  platform_display_name TEXT,
  platform_avatar_url TEXT,
  access_token TEXT,      -- stored encrypted via app logic
  refresh_token TEXT,     -- stored encrypted via app logic
  token_expires_at TIMESTAMPTZ,
  scopes TEXT[],
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  last_synced_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(user_id, platform)
);

-- Cached stats per platform connection
CREATE TABLE IF NOT EXISTS stats_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID NOT NULL REFERENCES platform_connections(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL,   -- 'overview', 'daily', 'weekly', 'posts', 'audience'
  data JSONB NOT NULL,
  period_start DATE,
  period_end DATE,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_stats_connection_metric ON stats_cache(connection_id, metric_type);
CREATE INDEX IF NOT EXISTS idx_platform_connections_user ON platform_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_stats_fetched ON stats_cache(fetched_at);

-- Sync audit log
CREATE TABLE IF NOT EXISTS sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID REFERENCES platform_connections(id) ON DELETE SET NULL,
  platform TEXT,
  endpoint TEXT,
  status INTEGER,
  error_message TEXT,
  response_ms INTEGER,
  called_at TIMESTAMPTZ DEFAULT NOW()
);
