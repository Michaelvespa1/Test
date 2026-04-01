import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Social Stats Tracker',
  description: 'All your social media stats in one place',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
