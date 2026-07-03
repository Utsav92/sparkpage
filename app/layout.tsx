import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sparkpage — AI Search Engine',
  description: 'AI-powered search that generates comprehensive Sparkpages',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50" suppressHydrationWarning>{children}</body>
    </html>
  )
}
