'use client'

interface Platform {
  id: string; name: string; icon: string; color: string; bg: string
  connected: boolean; username?: string; displayName?: string; lastSyncedAt?: string
}

interface OverviewPanelProps {
  platforms: Platform[]
  onSelectPlatform: (id: string) => void
}

export function OverviewPanel({ platforms, onSelectPlatform }: OverviewPanelProps) {
  const connected = platforms.filter(p => p.connected)
  const disconnected = platforms.filter(p => !p.connected)

  return (
    <div className="p-6 fade-in">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Your Platforms</h2>
        <p className="text-sm text-gray-400">{connected.length} of {platforms.length} connected</p>
      </div>

      {connected.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Connected</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {connected.map(p => (
              <button key={p.id} onClick={() => onSelectPlatform(p.id)}
                className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-4 text-left hover:border-gray-200 hover:shadow-sm transition-all group shadow-sm">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 shadow-sm" style={{ background: p.bg }}>
                  {p.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900 text-sm">{p.name}</p>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0"></span>
                  </div>
                  {p.username && <p className="text-xs text-gray-400 truncate">@{p.username}</p>}
                  {p.lastSyncedAt && (
                    <p className="text-xs text-gray-300 mt-0.5">
                      Synced {new Date(p.lastSyncedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <span className="text-gray-300 group-hover:text-gray-500 transition-colors text-sm">→</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {disconnected.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Not Connected</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {disconnected.map(p => (
              <a key={p.id} href={`/api/auth/connect/${p.id}`}
                className="flex items-center gap-3 bg-white border border-dashed border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:bg-gray-50 transition-all group">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 opacity-50" style={{ background: p.bg }}>
                  {p.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-500 text-sm">{p.name}</p>
                  <p className="text-xs text-blue-500 group-hover:text-blue-600 transition-colors">Click to connect →</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {connected.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🔌</div>
          <h3 className="font-medium text-gray-700 mb-1">No platforms connected yet</h3>
          <p className="text-sm text-gray-400">Click any platform above to connect your account</p>
        </div>
      )}
    </div>
  )
}
