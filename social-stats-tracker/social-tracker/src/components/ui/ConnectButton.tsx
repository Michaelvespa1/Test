'use client'

interface ConnectButtonProps {
  platformId: string
  platformName: string
  platformIcon: string
  platformColor: string
  platformBg: string
  connected: boolean
  username?: string
  onDisconnect: () => void
}

export function ConnectButton({ platformId, platformName, platformIcon, platformColor, platformBg, connected, username, onDisconnect }: ConnectButtonProps) {
  if (connected) {
    return (
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>
          {username ? `@${username}` : 'Connected'}
        </span>
        <button onClick={onDisconnect}
          className="text-xs text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50">
          Disconnect
        </button>
      </div>
    )
  }
  return (
    <a href={`/api/auth/connect/${platformId}`}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 shadow-sm"
      style={{ background: platformColor, color: platformId === 'snapchat' ? '#000' : '#fff' }}>
      <span>{platformIcon}</span>
      Connect {platformName}
    </a>
  )
}
