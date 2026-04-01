import axios from 'axios'

// ─── INSTAGRAM ────────────────────────────────────────────────────────────────
export async function fetchInstagramStats(accessToken: string) {
  const base = 'https://graph.facebook.com/v19.0'
  // Get pages first, then IG business account
  const pages = await axios.get(`${base}/me/accounts?access_token=${accessToken}`)
  const page = pages.data.data?.[0]
  if (!page) throw new Error('No Facebook page found. Connect a Page to your Instagram Business account.')

  const igRes = await axios.get(`${base}/${page.id}?fields=instagram_business_account&access_token=${page.access_token}`)
  const igId = igRes.data.instagram_business_account?.id
  if (!igId) throw new Error('No Instagram Business account linked to your Facebook Page.')

  const [profile, insights, media] = await Promise.all([
    axios.get(`${base}/${igId}?fields=name,username,followers_count,media_count,profile_picture_url&access_token=${page.access_token}`),
    axios.get(`${base}/${igId}/insights?metric=impressions,reach,profile_views&period=day&since=${daysBefore(7)}&until=${today()}&access_token=${page.access_token}`),
    axios.get(`${base}/${igId}/media?fields=id,caption,media_type,timestamp,like_count,comments_count,media_url,permalink&limit=10&access_token=${page.access_token}`)
  ])

  return {
    platform: 'instagram',
    username: profile.data.username,
    displayName: profile.data.name,
    avatarUrl: profile.data.profile_picture_url,
    metrics: {
      followers: { value: profile.data.followers_count, label: 'Followers' },
      posts: { value: profile.data.media_count, label: 'Posts' },
      impressions: { value: sumInsight(insights.data, 'impressions'), label: 'Impressions (7d)' },
      reach: { value: sumInsight(insights.data, 'reach'), label: 'Reach (7d)' },
      profileViews: { value: sumInsight(insights.data, 'profile_views'), label: 'Profile Views (7d)' },
    },
    topPosts: media.data.data?.slice(0, 5).map((p: any) => ({
      id: p.id, caption: p.caption?.slice(0, 80) || '',
      type: p.media_type, date: p.timestamp,
      likes: p.like_count, comments: p.comments_count,
      imageUrl: p.media_url, url: p.permalink
    })) || [],
    weeklyData: buildWeekly(insights.data, 'impressions'),
  }
}

// ─── FACEBOOK ─────────────────────────────────────────────────────────────────
export async function fetchFacebookStats(accessToken: string) {
  const base = 'https://graph.facebook.com/v19.0'
  const pages = await axios.get(`${base}/me/accounts?access_token=${accessToken}`)
  const page = pages.data.data?.[0]
  if (!page) throw new Error('No Facebook Page found.')

  const [summary, insights, posts] = await Promise.all([
    axios.get(`${base}/${page.id}?fields=name,fan_count,followers_count,picture&access_token=${page.access_token}`),
    axios.get(`${base}/${page.id}/insights?metric=page_impressions,page_reach,page_engaged_users&period=day&since=${daysBefore(7)}&until=${today()}&access_token=${page.access_token}`),
    axios.get(`${base}/${page.id}/posts?fields=id,message,created_time,full_picture,permalink_url,likes.summary(true),comments.summary(true),shares&limit=5&access_token=${page.access_token}`)
  ])

  return {
    platform: 'facebook',
    username: page.id,
    displayName: summary.data.name,
    avatarUrl: summary.data.picture?.data?.url,
    metrics: {
      followers: { value: summary.data.followers_count, label: 'Followers' },
      pageLikes: { value: summary.data.fan_count, label: 'Page Likes' },
      impressions: { value: sumInsight(insights.data, 'page_impressions'), label: 'Impressions (7d)' },
      reach: { value: sumInsight(insights.data, 'page_reach'), label: 'Reach (7d)' },
      engaged: { value: sumInsight(insights.data, 'page_engaged_users'), label: 'Engaged Users (7d)' },
    },
    topPosts: posts.data.data?.map((p: any) => ({
      id: p.id, caption: p.message?.slice(0, 80) || '',
      date: p.created_time, imageUrl: p.full_picture, url: p.permalink_url,
      likes: p.likes?.summary?.total_count || 0,
      comments: p.comments?.summary?.total_count || 0,
      shares: p.shares?.count || 0,
    })) || [],
    weeklyData: buildWeekly(insights.data, 'page_impressions'),
  }
}

// ─── TIKTOK ───────────────────────────────────────────────────────────────────
export async function fetchTikTokStats(accessToken: string) {
  const [userRes, videosRes] = await Promise.all([
    axios.get('https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,username,follower_count,following_count,likes_count,video_count', {
      headers: { Authorization: `Bearer ${accessToken}` }
    }),
    axios.post('https://open.tiktokapis.com/v2/video/list/?fields=id,title,create_time,cover_image_url,share_url,view_count,like_count,comment_count,share_count,play_url',
      { max_count: 10 }, { headers: { Authorization: `Bearer ${accessToken}` } }
    )
  ])

  const u = userRes.data.data?.user
  return {
    platform: 'tiktok',
    username: u?.username,
    displayName: u?.display_name,
    avatarUrl: u?.avatar_url,
    metrics: {
      followers: { value: u?.follower_count, label: 'Followers' },
      following: { value: u?.following_count, label: 'Following' },
      totalLikes: { value: u?.likes_count, label: 'Total Likes' },
      videos: { value: u?.video_count, label: 'Videos' },
    },
    topPosts: videosRes.data.data?.videos?.slice(0, 5).map((v: any) => ({
      id: v.id, caption: v.title?.slice(0, 80) || '',
      date: new Date(v.create_time * 1000).toISOString(),
      imageUrl: v.cover_image_url, url: v.share_url,
      likes: v.like_count, comments: v.comment_count,
      views: v.view_count, shares: v.share_count,
    })) || [],
    weeklyData: [],
  }
}

// ─── YOUTUBE ──────────────────────────────────────────────────────────────────
export async function fetchYouTubeStats(accessToken: string) {
  const [channelRes, analyticsRes] = await Promise.all([
    axios.get('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', {
      headers: { Authorization: `Bearer ${accessToken}` }
    }),
    axios.get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${daysBefore(7, true)}&endDate=${today(true)}&metrics=views,estimatedMinutesWatched,subscribersGained,subscribersLost,impressions,impressionClickThroughRate&dimensions=day`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
  ])

  const ch = channelRes.data.items?.[0]
  const stats = ch?.statistics
  const rows = analyticsRes.data.rows || []
  const totals = rows.reduce((acc: any, r: any) => ({
    views: (acc.views||0) + r[1],
    watchMin: (acc.watchMin||0) + r[2],
    subGained: (acc.subGained||0) + r[3],
    subLost: (acc.subLost||0) + r[4],
    impressions: (acc.impressions||0) + r[5],
  }), {})

  return {
    platform: 'youtube',
    username: ch?.snippet?.customUrl || ch?.id,
    displayName: ch?.snippet?.title,
    avatarUrl: ch?.snippet?.thumbnails?.default?.url,
    metrics: {
      subscribers: { value: parseInt(stats?.subscriberCount||'0'), label: 'Subscribers' },
      totalViews: { value: parseInt(stats?.viewCount||'0'), label: 'Total Views' },
      videoCount: { value: parseInt(stats?.videoCount||'0'), label: 'Videos' },
      views7d: { value: totals.views||0, label: 'Views (7d)' },
      watchTime7d: { value: Math.round((totals.watchMin||0)/60), label: 'Watch Hours (7d)' },
      impressions7d: { value: totals.impressions||0, label: 'Impressions (7d)' },
    },
    topPosts: [],
    weeklyData: rows.map((r: any) => ({ date: r[0], value: r[1] })),
  }
}

// ─── LINKEDIN ─────────────────────────────────────────────────────────────────
export async function fetchLinkedInStats(accessToken: string) {
  const orgsRes = await axios.get('https://api.linkedin.com/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(organizationalTarget~(id,localizedName,logoV2(original~:playableStreams))))', {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  const org = orgsRes.data.elements?.[0]?.['organizationalTarget~']
  if (!org) throw new Error('No LinkedIn Organization Page found. You must be a Page Admin.')

  const orgUrn = `urn:li:organization:${org.id}`
  const [followerRes, statsRes] = await Promise.all([
    axios.get(`https://api.linkedin.com/v2/organizationalEntityFollowerStatistics?q=organizationalEntity&organizationalEntity=${encodeURIComponent(orgUrn)}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    }),
    axios.get(`https://api.linkedin.com/v2/organizationPageStatistics?q=organization&organization=${encodeURIComponent(orgUrn)}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
  ])

  const followers = followerRes.data.elements?.[0]?.totalFollowerCounts?.organicFollowerCount || 0
  const pageViews = statsRes.data.elements?.reduce((s: number, e: any) => s + (e.totalPageStatistics?.views?.allDesktopPageViews?.pageViews || 0), 0) || 0

  return {
    platform: 'linkedin',
    username: org.id,
    displayName: org.localizedName,
    avatarUrl: org.logoV2?.['original~']?.elements?.[0]?.identifiers?.[0]?.identifier,
    metrics: {
      followers: { value: followers, label: 'Followers' },
      pageViews: { value: pageViews, label: 'Page Views (30d)' },
    },
    topPosts: [],
    weeklyData: [],
  }
}

// ─── PINTEREST ────────────────────────────────────────────────────────────────
export async function fetchPinterestStats(accessToken: string) {
  const [accountRes, analyticsRes] = await Promise.all([
    axios.get('https://api.pinterest.com/v5/user_account', {
      headers: { Authorization: `Bearer ${accessToken}` }
    }),
    axios.get(`https://api.pinterest.com/v5/user_account/analytics?start_date=${daysBefore(7, true)}&end_date=${today(true)}&metric_types=IMPRESSION,SAVE,OUTBOUND_CLICK,PIN_CLICK`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
  ])

  const u = accountRes.data
  const analytics = analyticsRes.data.all?.daily_metrics || []
  const totals = analytics.reduce((acc: any, d: any) => ({
    impressions: (acc.impressions||0) + (d.metrics?.IMPRESSION||0),
    saves: (acc.saves||0) + (d.metrics?.SAVE||0),
    clicks: (acc.clicks||0) + (d.metrics?.OUTBOUND_CLICK||0),
    pinClicks: (acc.pinClicks||0) + (d.metrics?.PIN_CLICK||0),
  }), {})

  return {
    platform: 'pinterest',
    username: u.username,
    displayName: u.business_name || u.username,
    avatarUrl: u.profile_image,
    metrics: {
      monthlyViews: { value: u.monthly_views, label: 'Monthly Viewers' },
      followers: { value: u.follower_count, label: 'Followers' },
      following: { value: u.following_count, label: 'Following' },
      impressions7d: { value: totals.impressions||0, label: 'Impressions (7d)' },
      saves7d: { value: totals.saves||0, label: 'Saves (7d)' },
      clicks7d: { value: totals.clicks||0, label: 'Outbound Clicks (7d)' },
    },
    topPosts: [],
    weeklyData: analytics.map((d: any) => ({ date: d.date, value: d.metrics?.IMPRESSION || 0 })),
  }
}

// ─── SNAPCHAT ─────────────────────────────────────────────────────────────────
export async function fetchSnapchatStats(accessToken: string) {
  const meRes = await axios.get('https://adsapi.snapchat.com/v1/me', {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  const orgs = await axios.get('https://adsapi.snapchat.com/v1/me/organizations', {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  const org = orgs.data.organizations?.[0]?.organization
  const adAccounts = await axios.get(`https://adsapi.snapchat.com/v1/organizations/${org?.id}/adaccounts`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  const adAccount = adAccounts.data.adaccounts?.[0]?.adaccount

  return {
    platform: 'snapchat',
    username: meRes.data.me?.display_name,
    displayName: meRes.data.me?.display_name,
    avatarUrl: null,
    metrics: {
      organization: { value: org?.name || '—', label: 'Organization' },
      adAccount: { value: adAccount?.name || '—', label: 'Ad Account' },
      currency: { value: adAccount?.currency || '—', label: 'Currency' },
    },
    topPosts: [],
    weeklyData: [],
    note: 'Snapchat organic story analytics require the Snap Creator Hub. Ad campaign stats available via the Marketing API.'
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function today(hyphen = false) {
  const d = new Date()
  if (hyphen) return d.toISOString().split('T')[0]
  return Math.floor(d.getTime() / 1000)
}

function daysBefore(n: number, hyphen = false) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  if (hyphen) return d.toISOString().split('T')[0]
  return Math.floor(d.getTime() / 1000)
}

function sumInsight(data: any, name: string): number {
  return data.data?.find((d: any) => d.name === name)?.values?.reduce((s: number, v: any) => s + (v.value || 0), 0) || 0
}

function buildWeekly(data: any, name: string) {
  const series = data.data?.find((d: any) => d.name === name)
  return series?.values?.map((v: any) => ({ date: v.end_time?.split('T')[0], value: v.value || 0 })) || []
}
