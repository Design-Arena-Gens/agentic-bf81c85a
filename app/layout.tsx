import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI Video Processor - French Dubbing & Subtitles',
  description: 'Automatically dub videos in French with AI-generated subtitles',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
