import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

export const metadata: Metadata = {
  metadataBase: new URL('https://bestcarefm.github.io'),
  title: {
    default: 'Blog | Bestcare FM',
    template: '%s | Bestcare FM',
  },
  description:
    'Facility management insights, maintenance guides and news from Bestcare FM — Nairobi and Kenya.',
}

export const viewport: Viewport = {
  themeColor: '#0a2540',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" data-scroll-behavior="smooth" className={`${nunito.variable} bg-background`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  )
}
