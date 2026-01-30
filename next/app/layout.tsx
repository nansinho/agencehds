import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Toaster } from '@/components/ui/toaster'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://agencehds.fr'),
  title: {
    default: 'Agence HDS - Création de Sites Web avec IA | WordPress & E-Commerce',
    template: '%s | Agence HDS',
  },
  description: 'Agence de développement web experte en création de sites internet, applications web et solutions digitales sur mesure. Expertise WordPress, React et technologies modernes avec IA.',
  keywords: ['agence web', 'création site web', 'wordpress', 'e-commerce', 'IA', 'intelligence artificielle', 'développement web', 'Aix-en-Provence', 'Marseille'],
  authors: [{ name: 'Agence HDS' }],
  creator: 'Agence HDS',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://agencehds.fr',
    siteName: 'Agence HDS',
    title: 'Agence HDS - Création de Sites Web avec IA',
    description: 'Agence de développement web experte en création de sites internet et solutions digitales sur mesure.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Agence HDS',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agence HDS - Création de Sites Web avec IA',
    description: 'Agence de développement web experte en création de sites internet et solutions digitales sur mesure.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className="dark">
      <body className={`${sora.variable} font-sans antialiased`}>
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
        <Toaster />
      </body>
    </html>
  )
}
