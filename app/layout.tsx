import React from "react"
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'


export const metadata: Metadata = {
  title: 'CasePulse | AI-Powered Case Management',
  description: 'Transform your Zoom calls into structured updates, decisions, and actions. Evidence-backed insights for consulting teams.',
  generator: 'Harsh Sharma',
  icons: {
    icon: [
      {
        url: '/Screenshot 2026-02-04 131256.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/Screenshot 2026-02-04 131256.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/Screenshot 2026-02-04 131256.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/Screenshot 2026-02-04 131256.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
