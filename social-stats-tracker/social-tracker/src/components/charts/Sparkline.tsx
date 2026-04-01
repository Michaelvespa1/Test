'use client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface SparklineProps {
  data: { date: string; value: number }[]
  color: string
  label?: string
}

export function Sparkline({ data, color, label }: SparklineProps) {
  if (!data?.length) return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 h-36 flex items-center justify-center">
      <p className="text-sm text-gray-400">No trend data available</p>
    </div>
  )
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      {label && <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">{label}</p>}
      <ResponsiveContainer width="100%" height={80}>
        <AreaChart data={data} margin={{ top: 2, right: 2, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.15}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="date" hide />
          <YAxis hide />
          <Tooltip
            contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
            formatter={(v: number) => [v.toLocaleString(), label || 'Value']}
            labelFormatter={(l: string) => l?.slice(0,10) || ''}
          />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2}
            fill={`url(#grad-${color.replace('#','')})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
