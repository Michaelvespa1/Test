interface MetricCardProps {
  label: string
  value: string | number
  change?: string
  changeUp?: boolean
  color?: string
}

export function MetricCard({ label, value, change, changeUp, color = '#2563eb' }: MetricCardProps) {
  const formatted = typeof value === 'number' ? value.toLocaleString() : value
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-bold text-gray-900" style={{ color }}>{formatted}</p>
      {change && (
        <p className={`text-xs mt-1 font-medium ${changeUp ? 'text-green-500' : 'text-gray-400'}`}>
          {changeUp ? '↑' : '—'} {change}
        </p>
      )}
    </div>
  )
}
