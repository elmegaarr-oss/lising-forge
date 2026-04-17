import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { I18nProvider } from '@/lib/i18n/context'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ListingForge — AI Product Listing Generator',
  description: 'Create SEO-optimized product listings for Amazon, Shopify, Etsy and more in seconds.',
  openGraph: {
    title: 'ListingForge',
    description: 'AI-powered product listings for any marketplace',
    type: 'website'
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className + ' flex flex-col min-h-screen'}>
        <I18nProvider>
          <div className="flex flex-col min-h-screen">
            {children}
            <Footer />
          </div>
        </I18nProvider>
      </body>
    </html>
  )
}
