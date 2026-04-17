import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { I18nProvider } from '@/lib/i18n/context'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'ListingForge — AI Product Listing Generator',
    template: '%s — ListingForge',
  },
  description: 'Generate SEO-optimized product listings for Amazon, Shopify, Etsy, eBay and Wildberries in seconds. 3 title variants, 8 languages, pay per use.',
  keywords: ['product listing generator', 'amazon listing', 'shopify listing', 'etsy listing', 'ai listing', 'seo product description', 'ecommerce ai'],
  authors: [{ name: 'Forzena', url: 'https://listingforge.xyz' }],
  creator: 'Forzena',
  metadataBase: new URL('https://listingforge.xyz'),
  openGraph: {
    title: 'ListingForge — AI Product Listing Generator',
    description: 'Generate SEO-optimized product listings for Amazon, Shopify, Etsy and more in seconds.',
    url: 'https://listingforge.xyz',
    siteName: 'ListingForge',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ListingForge — AI Product Listing Generator',
    description: 'Generate SEO-optimized product listings for Amazon, Shopify, Etsy and more in seconds.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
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
