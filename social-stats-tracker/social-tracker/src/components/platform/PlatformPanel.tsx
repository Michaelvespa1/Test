'use client'
import { useState, useEffect, useCallback } from 'react'
import { MetricCard } from '@/components/ui/MetricCard'
import { Sparkline } from '@/components/charts/Sparkline'
import { PostCard } from '@/components/ui/PostCard'
import { ConnectButton } from '@/components/ui/ConnectButton'

interface PlatformPanelProps {
  platformId: string
  platformName: string
  platformIcon: string
  platformColor: string
  platformBg: string
  connected: boolean
  username?: string
  onDisconnect: () => void
}

export function PlatformPanel({ platformId, platformName, platformIcon, platformColor, platformBg, connected, username, onDisconnect }: PlatformPanelProps) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [syncing, setSyncing] = useState(false)

  const fetchStats = useCallback(async (force = false) => {
    if (!connected) return
    setLoading(!data); setSyncing(!!data); setError('')
    try {
      const res = await fetch(`/api/stats/${platformId}${force ? '?refresh=1' : ''}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to load')
      setData(json)
    } catch (e: any) {
      setError(e.message)
    } finally { setLoading(false); setSyncing(false) }
  }, [connected, platformId])

  useEffect(() => { if (connected) fetchStats() }, [connected, platformId])

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center fade-in">
        <div className="text-5xl mb-4">{platformIcon}</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Connect {platformName}</h3>
        <p className="text-gray-500 text-sm mb-6 max-w-xs">
          Link your {platformName} account to see live followers, reach, engagement, top posts, and more.
        </p>
        <ConnectButton {...{ platformId, platformName, platformIcon, platformColor, platformBg, connected, username, onDisconnect }} />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 fade-in">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
          {[...Array(4)].map((_,i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse h-24">
              <div className="h-2 bg-gray-100 rounded w-1/2 mb-3"></div>
              <div className="h-6 bg-gray-100 rounded w-2/3"></div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse h-36 mb-4"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 fade-in">
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600 flex items-start gap-3">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="font-medium">Could not load {platformName} data</p>
            <p className="mt-0.5 text-red-500">{error}</p>
            <button onClick={() => fetchStats(true)} className="mt-2 text-red-600 underline text-xs">Try again</button>
          </div>
        </div>
      </div>
    )
  }

  if (!data) return null

  const metrics = data.metrics || {}

  return (
    <div className="p-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm" style={{ background: platformBg }}>
            {platformIcon}
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{data.displayName || platformName}</h2>
            {data.username && <p className="text-xs text-gray-400">@{data.username}</p>}
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span> Live
          </span>
        </div>
        <div className="flex items-center gap-2">
          {data.lastSynced && (
            <span className="text-xs text-gray-400 hidden sm:block">
              Synced {new Date(data.lastSynced).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button onClick={() => fetchStats(true)} disabled={syncing}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            title="Refresh">
            <span className={`inline-block text-sm ${syncing ? 'animate-spin' : ''}`}>🔄</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        {Object.entries(metrics).map(([key, m]: any) => (
          <MetricCard key={key} label={m.label} value={m.value ?? '—'} color={platformColor} />
        ))}
      </div>

      {/* Trend Chart */}
      {data.weeklyData?.length > 0 && (
        <div className="mb-6">
          <Sparkline data={data.weeklyData} color={platformColor} label="7-day trend" />
        </div>
      )}

      {/* Note (Snapchat etc.) */}
      {data.note && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 mb-6">
          💡 {data.note}
        </div>
      )}

      {/* Top Posts */}
      {data.topPosts?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Top Posts</h3>
          <div className="flex flex-col gap-2">
            {data.topPosts.map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
