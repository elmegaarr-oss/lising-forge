import Link from 'next/link'
import { Zap, Globe, Layers, Clock } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <Zap className="text-brand" size={20} />
            ListingForge
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">Sign in</Link>
            <Link href="/register" className="btn-primary text-sm py-2">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/30 text-brand text-sm px-4 py-1.5 rounded-full mb-6">
          <Zap size={14} /> AI-Powered · Pay Per Use · No Subscription
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-tight mb-6">
          Perfect product listings<br />
          <span className="text-brand">in 10 seconds</span>
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          Generate SEO-optimized titles, descriptions, and keywords for Amazon, Shopify, Etsy, eBay, and Wildberries — in any language.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register" className="btn-primary text-base py-3 px-8">
            Start for free — 5 credits
          </Link>
          <Link href="/generate" className="btn-secondary text-base py-3 px-8">
            Try it now →
          </Link>
        </div>
        <p className="text-gray-600 text-sm mt-4">No credit card required · 5 free listings</p>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <Layers className="text-brand" size={24} />, title: 'All Platforms', desc: 'Amazon, Shopify, Etsy, eBay, Wildberries — one tool for all.' },
            { icon: <Globe className="text-brand" size={24} />, title: '20+ Languages', desc: 'Generate listings in English, Russian, German, Chinese and more.' },
            { icon: <Clock className="text-brand" size={24} />, title: '10 Seconds', desc: 'What takes 30 minutes manually, AI does instantly.' },
            { icon: <Zap className="text-brand" size={24} />, title: 'Pay Per Use', desc: 'No monthly fees. Buy credits as you need them.' }
          ].map((f, i) => (
            <div key={i} className="card">
              <div className="mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-10">Simple pricing</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Starter', credits: 10, price: 3.99 },
            { label: 'Pro', credits: 50, price: 14.99, highlight: true },
            { label: 'Business', credits: 200, price: 49.99 },
            { label: 'Agency', credits: 1000, price: 199.99 }
          ].map(p => (
            <div key={p.label} className={`card text-center ${p.highlight ? 'border-brand ring-1 ring-brand' : ''}`}>
              {p.highlight && <div className="text-xs text-brand font-semibold mb-2">MOST POPULAR</div>}
              <p className="font-bold text-white text-lg">{p.label}</p>
              <p className="text-3xl font-extrabold text-white mt-2">${p.price}</p>
              <p className="text-gray-400 text-sm mt-1">{p.credits} credits</p>
              <p className="text-gray-600 text-xs">${(p.price / p.credits).toFixed(2)} per listing</p>
              <Link href="/register" className={`block mt-4 btn-${p.highlight ? 'primary' : 'secondary'} text-sm py-2`}>
                Get started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-600 text-sm">
        © 2026 ListingForge · Built by{' '}
        <a href="mailto:uxmega@mail.ru" className="hover:text-gray-400 transition-colors">
          Raphael Abdullin
        </a>
      </footer>
    </div>
  )
}
