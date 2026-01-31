import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Couple Cards - Beautiful Card Game for Couples',
  description: 'Interactive card game with beautiful animations for couples to connect and have fun',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}
