import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'QR Forge — Shaped QR Code Generator',
  description: 'Generate QR codes shaped like your name, logo, or any design. Fully scannable, infinitely customizable.',
  keywords: ['QR code', 'shaped QR', 'custom QR', 'logo QR', 'QR generator'],
  openGraph: {
    title: 'QR Forge — Shape Your QR',
    description: 'Generate QR codes shaped like your name or logo',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
