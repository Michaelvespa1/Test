export type PlatformId = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'linkedin' | 'pinterest' | 'snapchat'

export interface PlatformConfig {
  id: PlatformId
  name: string
  icon: string
  color: string
  bg: string
  authUrl: string
  tokenUrl: string
  scopes: string[]
  clientId: () => string
  clientSecret: () => string
}

const BASE = process.env.NEXTAUTH_URL || 'http://localhost:3000'

export const PLATFORMS: Record<PlatformId, PlatformConfig> = {
  instagram: {
    id: 'instagram', name: 'Instagram', icon: '📸', color: '#E1306C', bg: '#FDF2F8',
    authUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    scopes: ['instagram_basic','instagram_manage_insights','pages_show_list','pages_read_engagement'],
    clientId: () => process.env.INSTAGRAM_APP_ID!,
    clientSecret: () => process.env.INSTAGRAM_APP_SECRET!,
  },
  facebook: {
    id: 'facebook', name: 'Facebook', icon: '📘', color: '#1877F2', bg: '#EFF6FF',
    authUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    scopes: ['pages_show_list','pages_read_engagement','pages_read_user_content','read_insights'],
    clientId: () => process.env.FACEBOOK_APP_ID!,
    clientSecret: () => process.env.FACEBOOK_APP_SECRET!,
  },
  tiktok: {
    id: 'tiktok', name: 'TikTok', icon: '🎵', color: '#010101', bg: '#F0F0F0',
    authUrl: 'https://www.tiktok.com/v2/auth/authorize',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    scopes: ['user.info.basic','user.info.stats','video.list'],
    clientId: () => process.env.TIKTOK_CLIENT_KEY!,
    clientSecret: () => process.env.TIKTOK_CLIENT_SECRET!,
  },
  youtube: {
    id: 'youtube', name: 'YouTube', icon: '▶️', color: '#FF0000', bg: '#FFF0F0',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: ['https://www.googleapis.com/auth/youtube.readonly','https://www.googleapis.com/auth/yt-analytics.readonly'],
    clientId: () => process.env.GOOGLE_CLIENT_ID!,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET!,
  },
  linkedin: {
    id: 'linkedin', name: 'LinkedIn', icon: '💼', color: '#0A66C2', bg: '#EFF6FF',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    scopes: ['r_organization_social','r_organization_admin'],
    clientId: () => process.env.LINKEDIN_CLIENT_ID!,
    clientSecret: () => process.env.LINKEDIN_CLIENT_SECRET!,
  },
  pinterest: {
    id: 'pinterest', name: 'Pinterest', icon: '📌', color: '#E60023', bg: '#FFF0F0',
    authUrl: 'https://www.pinterest.com/oauth/',
    tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
    scopes: ['boards:read','pins:read','user_accounts:read'],
    clientId: () => process.env.PINTEREST_APP_ID!,
    clientSecret: () => process.env.PINTEREST_APP_SECRET!,
  },
  snapchat: {
    id: 'snapchat', name: 'Snapchat', icon: '👻', color: '#FFFC00', bg: '#FFFDE7',
    authUrl: 'https://accounts.snapchat.com/accounts/oauth2/auth',
    tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
    scopes: ['snapchat-marketing-api'],
    clientId: () => process.env.SNAPCHAT_CLIENT_ID!,
    clientSecret: () => process.env.SNAPCHAT_CLIENT_SECRET!,
  },
}

export const PLATFORM_LIST = Object.values(PLATFORMS)
