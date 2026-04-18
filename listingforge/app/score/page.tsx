import ScoreClient from './ScoreClient'
import Link from 'next/link'
import { Zap } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Free Listing Score Checker — ListingForge',
  description: 'Paste your Amazon, Etsy, Shopify or eBay listing and get an instant quality score with actionable improvement tips. Free, no account needed.',
}

export default function ScorePage() {
  return (
    <div className="min-h-screen bg-gray-950">
      {/* Minimal header */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Zap className="text-brand" size={20} /> ListingForge
          </Link>
          <Link href="/register" className="btn-primary text-sm py-2 px-4">
            Get 3 Free Listings
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 text-xs text-brand font-semibold bg-brand/10 border border-brand/20 rounded-full px-4 py-1.5 mb-4">
            FREE TOOL — NO ACCOUNT NEEDED
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Listing Score Checker</h1>
          <p className="text-gray-400 text-base max-w-xl mx-auto">
            Paste your product listing and get an instant quality score with specific tips to improve rankings and conversions.
          </p>
        </div>

        <ScoreClient />

        {/* CTA below */}
        <div className="mt-12 card text-center py-8 space-y-3">
          <p className="text-white font-semibold text-lg">Want a better listing, not just a score?</p>
          <p className="text-gray-400 text-sm">ListingForge rewrites your listing from scratch — SEO-optimized, platform-specific, conversion-focused.</p>
          <Link href="/register" className="btn-primary inline-flex items-center gap-2 py-2.5 px-6 mt-1">
            <Zap size={15} /> Try Free — 3 Credits Included
          </Link>
        </div>
      </main>
    </div>
  )
}
