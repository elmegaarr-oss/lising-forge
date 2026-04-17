import Link from 'next/link'
import { Zap, Globe, Layers, Clock, ChevronRight, Star, Copy } from 'lucide-react'

const DEMO_LISTING = {
  platform: 'Amazon',
  title: 'SoundMax Pro X Wireless Earbuds – 40H Battery, ANC, IPX5 Waterproof, Multipoint Bluetooth 5.3',
  title_variants: [
    'Wireless Earbuds with Active Noise Cancellation – 40H Playtime, Quick Charge, IPX5 for Gym & Work',
    'SoundMax Pro X Earbuds ANC Bluetooth 5.3 – 40H Battery, Multipoint 3 Devices, USB-C Fast Charge',
  ],
  bullets: [
    'INDUSTRY-LEADING 40H BATTERY — 8h earbuds + 32h charging case means a full work week on a single charge; 10-min quick charge adds 2h for when you\'re in a rush',
    'HYBRID ACTIVE NOISE CANCELLATION — 3-mic feed-forward + feed-back ANC blocks up to 35dB of ambient noise; transparent mode lets you stay aware without removing the buds',
    'MULTIPOINT FOR 3 DEVICES — Seamlessly switch between laptop, phone and tablet without re-pairing; Bluetooth 5.3 maintains stable connection up to 10m',
    'IPX5 SWEAT & RAIN PROOF — Certified water-resistant construction handles intense workouts, rain and splashes; backed by 2-year warranty and lifetime tech support',
    'ERGONOMIC FIT + 3 EAR TIP SIZES — Wing-tip design stays secure during runs and workouts; includes S/M/L silicone tips for a custom seal and passive noise isolation',
  ],
}

function DemoCard() {
  return (
    <div className="rounded-2xl border border-gray-700 bg-gray-900 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
        </div>
        <span className="text-xs text-gray-500 flex items-center gap-1.5">
          <Zap size={10} className="text-brand" /> ListingForge AI · Amazon · English
        </span>
        <button className="text-gray-600 hover:text-gray-400 transition-colors">
          <Copy size={12} />
        </button>
      </div>

      <div className="p-5 space-y-4 text-sm">
        {/* Title */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Title</p>
          <div className="flex gap-2 mb-2">
            {['Option A', 'Option B', 'Option C'].map((o, i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-full border ${
                i === 0 ? 'border-brand bg-brand/10 text-brand' : 'border-gray-700 text-gray-500'
              }`}>{o}</span>
            ))}
          </div>
          <p className="text-white font-medium leading-snug bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50 text-xs">
            {DEMO_LISTING.title}
          </p>
        </div>

        {/* Bullets */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Bullets</p>
          <ul className="space-y-1.5">
            {DEMO_LISTING.bullets.slice(0, 3).map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <ChevronRight size={12} className="text-brand mt-0.5 shrink-0" />
                <span className="text-gray-300 text-xs leading-snug">{b}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-600 mt-1.5 pl-4">+ 2 more bullets...</p>
        </div>
      </div>
    </div>
  )
}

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
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/30 text-brand text-sm px-4 py-1.5 rounded-full mb-6">
              <Zap size={14} /> AI-Powered · Pay Per Use · No Subscription
            </div>
            <h1 className="text-5xl font-extrabold text-white leading-tight mb-5">
              Product listings<br />
              that <span className="text-brand">rank and sell</span>
            </h1>
            <p className="text-lg text-gray-400 mb-4 leading-relaxed">
              Generate SEO-optimized titles, bullets, descriptions and keywords for
              Amazon, Shopify, Etsy, eBay and Wildberries — in any language, in seconds.
            </p>
            <ul className="space-y-2 mb-8">
              {[
                '3 title variants per listing — A/B test without extra cost',
                'Platform-specific strategy built into every prompt',
                '8 languages including Russian and Chinese',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-4 flex-wrap">
              <Link href="/register" className="btn-primary text-base py-3 px-8">
                Start free — 3 listings
              </Link>
              <Link href="/login" className="btn-secondary text-base py-3 px-6">
                Sign in
              </Link>
            </div>
            <p className="text-gray-600 text-xs mt-3">No credit card required</p>
          </div>

          {/* Live demo preview */}
          <div className="relative">
            <div className="absolute -inset-4 bg-brand/5 rounded-3xl blur-xl" />
            <div className="relative">
              <DemoCard />
              <div className="absolute -bottom-3 -right-3 bg-green-900/80 border border-green-700/50 rounded-full px-3 py-1.5 text-xs text-green-400 flex items-center gap-1.5 shadow-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Generated in 4.2s
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof strip */}
      <section className="border-y border-gray-800 py-4">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-center gap-8 flex-wrap">
          {['Amazon', 'Shopify', 'Etsy', 'eBay', 'Wildberries'].map(p => (
            <span key={p} className="text-gray-500 text-sm font-medium">{p}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <h2 className="text-2xl font-bold text-white text-center mb-10">Everything you need to sell more</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: <Layers className="text-brand" size={22} />, title: 'All Platforms', desc: 'Amazon, Shopify, Etsy, eBay, Wildberries — one tool, optimized strategy for each.' },
            { icon: <Globe className="text-brand" size={22} />, title: '8 Languages', desc: 'English, Russian, German, French, Spanish, Chinese, Japanese, Arabic.' },
            { icon: <Clock className="text-brand" size={22} />, title: 'Under 10 Seconds', desc: 'What takes 30 minutes manually, our AI does instantly with better keyword coverage.' },
            { icon: <Zap className="text-brand" size={22} />, title: 'Pay Per Use', desc: 'No monthly fees. Buy credits as you need them. 1 credit = 1 complete listing.' },
          ].map((f, i) => (
            <div key={i} className="card">
              <div className="mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Photo mode callout */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="card border-brand/30 bg-brand/5 text-center py-10">
          <div className="inline-flex items-center gap-2 text-brand text-sm font-semibold mb-3">
            <Star size={14} /> Photo Mode
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload a photo — get a full listing</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
            No product details? Just upload a photo. Our AI analyzes the image and generates
            a complete, optimized listing automatically. 2 credits.
          </p>
          <Link href="/register" className="btn-primary py-2.5 px-6 text-sm">
            Try it free →
          </Link>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold text-white text-center mb-2">Simple pricing</h2>
        <p className="text-gray-500 text-sm text-center mb-10">Credits never expire · Buy once, use anytime</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Starter', credits: 10, price: 3.99 },
            { label: 'Pro', credits: 50, price: 14.99, highlight: true },
            { label: 'Business', credits: 200, price: 49.99 },
            { label: 'Agency', credits: 1000, price: 199.99 },
          ].map(p => (
            <div key={p.label} className={`card text-center ${p.highlight ? 'border-brand ring-1 ring-brand' : ''}`}>
              {p.highlight && <div className="text-xs text-brand font-semibold mb-2">MOST POPULAR</div>}
              <p className="font-bold text-white">{p.label}</p>
              <p className="text-3xl font-extrabold text-white mt-2">${p.price}</p>
              <p className="text-gray-400 text-sm mt-1">{p.credits} credits</p>
              <p className="text-gray-600 text-xs mb-4">${(p.price / p.credits).toFixed(2)} per listing</p>
              <Link href="/register" className={`block btn-${p.highlight ? 'primary' : 'secondary'} text-sm py-2`}>
                Get started
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-gray-600 mt-4">
          Free plan includes 3 credits · No subscription required
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
          <span>&copy; {new Date().getFullYear()} <span className="text-gray-500 font-medium">Forzena</span>. All rights reserved. AI-generated content - review before publishing.</span>
          <span className="flex items-center gap-3">
            <a href="/terms" className="hover:text-gray-400 transition-colors">Terms</a>
            <a href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</a>
            <a href="mailto:support@listingforge.xyz" className="hover:text-gray-400 transition-colors">Support</a>
          </span>
        </div>
      </footer>
    </div>
  )
}
