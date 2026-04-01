'use client'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PlatformPanel } from '@/components/platform/PlatformPanel'
import { OverviewPanel } from '@/components/platform/OverviewPanel'

interface Platform {
  id: string; name: string; icon: string; color: string; bg: string
  connected: boolean; username?: string; displayName?: string; lastSyncedAt?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ msg: string; type: 'success'|'error' } | null>(null)

  useEffect(() => {
    loadPlatforms()
    const connected = searchParams.get('connected')
    const error = searchParams.get('error')
    if (connected) {
      showToast(`${connected} connected successfully! 🎉`, 'success')
      setActiveTab(connected)
      router.replace('/dashboard')
    }
    if (error) {
      showToast(`Connection failed: ${error.replace(/_/g, ' ')}`, 'error')
      router.replace('/dashboard')
    }
  }, [])

  function showToast(msg: string, type: 'success'|'error') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 4000)
  }

  async function loadPlatforms() {
    setLoading(true)
    try {
      const res = await fetch('/api/platforms')
      const data = await res.json()
      setPlatforms(data.platforms || [])
    } catch {}
    setLoading(false)
  }

  async function disconnect(platformId: string) {
    if (!confirm(`Disconnect ${platformId}?`)) return
    await fetch(`/api/auth/disconnect/${platformId}`, { method: 'DELETE' })
    await loadPlatforms()
    setActiveTab('overview')
    showToast(`${platformId} disconnected`, 'success')
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const activePlatform = platforms.find(p => p.id === activeTab)
  const connectedCount = platforms.filter(p => p.connected).length

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">📊</div>
            <span className="font-semibold text-gray-900 text-sm hidden sm:block">Social Stats Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 hidden sm:block">
              {connectedCount} platform{connectedCount !== 1 ? 's' : ''} connected
            </span>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-0 sm:px-4 py-0 sm:py-6">
        <div className="bg-white sm:rounded-2xl border-0 sm:border border-gray-100 shadow-sm overflow-hidden min-h-[calc(100vh-5rem)]">

          {/* Tab bar */}
          <div className="border-b border-gray-100 overflow-x-auto scrollbar-hide">
            <div className="flex min-w-max px-2">
              {/* Overview tab */}
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}>
                🌐 Overview
              </button>

              {loading ? (
                [...Array(4)].map((_,i) => (
                  <div key={i} className="px-4 py-3.5 w-24 h-12 animate-pulse">
                    <div className="h-3 bg-gray-100 rounded w-full"></div>
                  </div>
                ))
              ) : (
                platforms.map(p => (
                  <button key={p.id}
                    onClick={() => setActiveTab(p.id)}
                    className={`relative flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                      activeTab === p.id
                        ? 'text-gray-900'
                        : 'border-transparent text-gray-400 hover:text-gray-700'
                    }`}
                    style={activeTab === p.id ? { borderBottomColor: p.color, color: p.color } : {}}>
                    <span>{p.icon}</span>
                    <span>{p.name}</span>
                    {p.connected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0"></span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Panel */}
          {activeTab === 'overview' ? (
            <OverviewPanel platforms={platforms} onSelectPlatform={setActiveTab} />
          ) : activePlatform ? (
            <PlatformPanel
              key={activePlatform.id}
              platformId={activePlatform.id}
              platformName={activePlatform.name}
              platformIcon={activePlatform.icon}
              platformColor={activePlatform.color}
              platformBg={activePlatform.bg}
              connected={activePlatform.connected}
              username={activePlatform.username}
              onDisconnect={() => disconnect(activePlatform.id)}
            />
          ) : null}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all fade-in ${
          toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.msg}
        </div>
      )}
    </div>
  )
}
