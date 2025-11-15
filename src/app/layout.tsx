import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ComptaPro - Cabinet Comptable SaaS',
  description: 'Solution de comptabilité en ligne pour TPE et PME. Gérez votre comptabilité simplement et efficacement avec ComptaPro.',
  keywords: ['comptabilité', 'expert-comptable', 'SaaS', 'gestion entreprise', 'facturation'],
  authors: [{ name: 'ComptaPro' }],
  openGraph: {
    title: 'ComptaPro - Cabinet Comptable SaaS',
    description: 'Solution de comptabilité en ligne pour TPE et PME',
    type: 'website',
    locale: 'fr_FR',
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
