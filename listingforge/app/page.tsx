import Link from 'next/link'
import {
  Zap, Globe, Layers, Clock, ChevronRight, Star, Copy,
  Check, ArrowRight, BarChart2, Sparkles, Shield, Bolt,
  TrendingUp, Users, MessageSquare, ChevronDown
} from 'lucide-react'
import FeaturesShowcase from '@/components/FeaturesShowcase'

// ─── Demo card (hero preview) ────────────────────────────────────────────────
const DEMO_BULLETS = [
  'INDUSTRY-LEADING 40H BATTERY — 8h earbuds + 32h case; 10-min quick charge adds 2h playtime when you\'re in a rush',
  'HYBRID ACTIVE NOISE CANCELLATION — 3-mic feed-forward ANC blocks up to 35dB; transparent mode keeps you aware without removing buds',
  'MULTIPOINT FOR 3 DEVICES — Switch laptop ↔ phone ↔ tablet without re-pairing; Bluetooth 5.3 stays stable up to 10m',
]

function DemoCard() {
  return (
    <div className="rounded-2xl border border-gray-700/80 bg-gray-900 overflow-hidden shadow-2xl">
      <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between bg-gray-900/80">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
        </div>
        <span className="text-[11px] text-gray-500 flex items-center gap-1.5">
          <Zap size={9} className="text-brand" /> ListingForge · Amazon · English
        </span>
        <button className="text-gray-700 hover:text-gray-400 transition-colors"><Copy size={11} /></button>
      </div>

      <div className="p-4 space-y-3.5 text-xs">
        {/* Title */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Title</p>
            <div className="flex gap-1">
              {['A', 'B', 'C'].map((o, i) => (
                <span key={i} className={`text-[9px] px-1.5 py-0.5 rounded-full border ${
                  i === 0 ? 'border-brand bg-brand/10 text-brand' : 'border-gray-800 text-gray-600'
                }`}>{o}</span>
              ))}
            </div>
          </div>
          <p className="text-white font-medium leading-snug bg-gray-800/50 rounded-lg px-3 py-2 border border-gray-700/40 text-[11px]">
            SoundMax Pro X Wireless Earbuds – 40H Battery, ANC, IPX5 Waterproof, Bluetooth 5.3
          </p>
        </div>

        {/* Bullets */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Bullet Points</p>
          <ul className="space-y-1.5">
            {DEMO_BULLETS.map((b, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <ChevronRight size={10} className="text-brand mt-0.5 shrink-0" />
                <span className="text-gray-300 text-[11px] leading-snug">{b}</span>
              </li>
            ))}
          </ul>
          <p className="text-[10px] text-gray-600 mt-1 pl-3.5">+ 2 more bullets, keywords, description…</p>
        </div>
      </div>

      <div className="px-4 py-2.5 bg-gray-800/30 border-t border-gray-800/60 flex items-center justify-between">
        <span className="text-[10px] text-gray-600">Generated in 4.2s · 1 credit used</span>
        <span className="flex items-center gap-1 text-[10px] text-green-400">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Ready to publish
        </span>
      </div>
    </div>
  )
}

// ─── Testimonials ────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    text: "I used to spend 2 hours writing each Amazon listing. Now it takes me 30 seconds. The bullets are sharper than anything I wrote myself.",
    name: 'Sarah K.', role: 'Amazon FBA seller, 340 SKUs',
    stars: 5,
  },
  {
    text: "Wildberries listings with all 20 characteristics filled in, proper keywords in Russian — my CTR went up 40% in two weeks.",
    name: 'Михаил Р.', role: 'WB seller, Moscow',
    stars: 5,
  },
  {
    text: "The photo-to-listing feature is insane for dropshipping. I just upload the supplier image and get a full Shopify listing. Agency plan pays for itself in the first day.",
    name: 'Tom A.', role: 'E-commerce agency, 12 clients',
    stars: 5,
  },
]

// ─── FAQ ─────────────────────────────────────────────────────────────────────
const FAQ = [
  {
    q: 'Do credits expire?',
    a: 'Never. Buy once and use whenever you need. There are no monthly quotas or expiry dates.'
  },
  {
    q: 'What does one credit get me?',
    a: 'One text-mode generation (title + variants + bullets + description + keywords). Photo mode and competitor analysis cost 2 credits. The listing scorer is always free.'
  },
  {
    q: 'Which platforms are supported?',
    a: 'Amazon, Shopify, Etsy, eBay, Wildberries, and a universal "General" mode. Each platform has a bespoke prompt strategy tuned to its algorithm.'
  },
  {
    q: 'What languages can I generate in?',
    a: 'English, Russian, German, French, Spanish, Chinese, Japanese and Arabic. Just select the language before generating.'
  },
  {
    q: 'Is the output ready to copy-paste?',
    a: 'Yes. Titles are within character limits, bullets are structured correctly for each platform, and keywords are formatted for immediate use. Always review AI content before publishing.'
  },
  {
    q: 'How is payment processed?',
    a: 'We currently accept USDT on the TRC-20 network. Credits are added automatically within 1–3 minutes of blockchain confirmation. Card payments are coming soon.'
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-b border-gray-800 last:border-0">
      <summary className="flex items-center justify-between py-4 cursor-pointer list-none text-white font-medium text-sm hover:text-brand transition-colors">
        {q}
        <ChevronDown size={16} className="text-gray-500 group-open:rotate-180 transition-transform shrink-0 ml-4" />
      </summary>
      <p className="text-gray-400 text-sm leading-relaxed pb-4 -mt-1">{a}</p>
    </details>
  )
}

// ─── Pricing data ────────────────────────────────────────────────────────────
const PACKS = [
  { label: 'Micro',    credits: 25,   price: 5,    perCredit: '0.20' },
  { label: 'Starter',  credits: 55,   price: 10,   perCredit: '0.18' },
  { label: 'Basic',    credits: 85,   price: 15,   perCredit: '0.18', badge: 'Popular' },
  { label: 'Growth',   credits: 150,  price: 25,   perCredit: '0.17' },
  { label: 'Pro',      credits: 320,  price: 50,   perCredit: '0.16', badge: 'Best value', highlight: true },
  { label: 'Business', credits: 700,  price: 100,  perCredit: '0.14' },
  { label: 'Agency',   credits: 1600, price: 200,  perCredit: '0.13' },
]

// ─── Page ────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen">

      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <nav className="border-b border-gray-800/80 bg-gray-950/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-15 flex items-center justify-between" style={{ height: '60px' }}>
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Zap className="text-brand" size={20} />
            ListingForge
          </Link>
          <div className="hidden sm:flex items-center gap-6 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing"  className="hover:text-white transition-colors">Pricing</a>
            <Link href="/score" className="hover:text-white transition-colors">Free Score</Link>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/login"    className="text-gray-400 hover:text-white text-sm transition-colors hidden sm:block">Sign in</Link>
            <Link href="/register" className="btn-primary text-sm py-2 px-4">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/30 text-brand text-xs px-3.5 py-1.5 rounded-full mb-5">
              <Zap size={12} /> AI-Powered · 5 Platforms · 8 Languages
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-4">
              Product listings<br />
              that <span className="text-brand">rank and sell</span>
            </h1>

            <p className="text-base text-gray-400 mb-5 leading-relaxed max-w-lg">
              Generate SEO-optimized titles, bullet points, descriptions and keywords for
              Amazon, Shopify, Etsy, eBay and Wildberries — in any language, in seconds.
            </p>

            <ul className="space-y-2 mb-7">
              {[
                '3 title variants per listing for A/B testing',
                'Platform-specific algorithm strategy in every prompt',
                'Photo-to-listing: upload image, get full listing instantly',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                  <Check size={14} className="text-brand shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3 flex-wrap">
              <Link href="/register" className="btn-primary text-sm py-2.5 px-7">
                Start free — 3 listings
              </Link>
              <Link href="/score" className="btn-secondary text-sm py-2.5 px-5 flex items-center gap-1.5">
                <BarChart2 size={14} /> Free listing scorer
              </Link>
            </div>
            <p className="text-gray-600 text-xs mt-3">No credit card · Credits never expire</p>
          </div>

          {/* Right — demo */}
          <div className="relative">
            <div className="absolute -inset-6 bg-brand/5 rounded-3xl blur-2xl pointer-events-none" />
            <div className="relative">
              <DemoCard />
            </div>
          </div>
        </div>
      </section>

      {/* ── PLATFORM STRIP ──────────────────────────────────────────────── */}
      <section className="border-y border-gray-800/60 py-4 bg-gray-900/30">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-center gap-8 sm:gap-12 flex-wrap">
          {['Amazon', 'Shopify', 'Etsy', 'eBay', 'Wildberries'].map(p => (
            <span key={p} className="text-gray-500 text-sm font-medium tracking-wide">{p}</span>
          ))}
        </div>
      </section>

      {/* ── STATS ───────────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: <Layers size={18} className="text-brand" />,    label: '5 platforms',  sub: 'Amazon · Shopify · Etsy · eBay · WB' },
            { icon: <Globe size={18} className="text-brand" />,     label: '8 languages',  sub: 'EN · RU · DE · FR · ES · ZH · JA · AR' },
            { icon: <Clock size={18} className="text-brand" />,     label: 'Under 10s',    sub: 'From input to full listing' },
            { icon: <TrendingUp size={18} className="text-brand" />, label: 'Pay per use', sub: 'Credits never expire, no monthly fee' },
          ].map((s, i) => (
            <div key={i} className="card text-center py-5">
              <div className="flex justify-center mb-2">{s.icon}</div>
              <p className="font-bold text-white text-sm">{s.label}</p>
              <p className="text-gray-500 text-xs mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 py-4 pb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">How it works</h2>
          <p className="text-gray-500 text-sm">Three steps from product to published listing</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative">
          {/* connector line (desktop only) */}
          <div className="hidden sm:block absolute top-8 left-1/3 right-1/3 h-px bg-gray-800" />
          {[
            { n: '1', icon: <Sparkles size={20} className="text-brand" />, title: 'Describe your product', desc: 'Enter a product name, key features and target platform. Or just upload a photo — AI does the rest.' },
            { n: '2', icon: <Zap size={20} className="text-brand" />, title: 'AI generates in seconds', desc: 'Platform-tuned prompts produce title variants, 5 bullets, a full description and keyword list — instantly.' },
            { n: '3', icon: <Check size={20} className="text-brand" />, title: 'Copy and publish', desc: 'Review, copy individual fields or export everything as TXT/CSV. Your listing is ready for any marketplace.' },
          ].map((step, i) => (
            <div key={i} className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-brand/10 border border-brand/30 flex items-center justify-center mb-4">
                {step.icon}
              </div>
              <span className="text-xs text-gray-600 font-semibold mb-1">STEP {step.n}</span>
              <h3 className="font-bold text-white mb-2 text-sm">{step.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES SHOWCASE ───────────────────────────────────────────── */}
      <div id="features">
        <FeaturesShowcase />
      </div>

      {/* ── FREE TOOLS HIGHLIGHT ─────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 py-4 pb-16">
        <div className="rounded-2xl border border-green-700/30 bg-green-900/10 px-6 py-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="flex-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs text-green-400 font-semibold bg-green-900/30 border border-green-700/30 rounded-full px-3 py-1 mb-3">
              <Shield size={11} /> Free forever · No account needed
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Free Listing Scorer</h3>
            <p className="text-gray-400 text-sm leading-relaxed max-w-md">
              Paste any listing and get an instant 0–100 quality score.
              Checks title strength, keyword density, bullet structure, trust signals and forbidden phrases — with specific tips to fix each issue.
            </p>
          </div>
          <Link href="/score" className="btn-primary whitespace-nowrap flex items-center gap-2">
            <BarChart2 size={16} /> Score your listing
          </Link>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-4 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Trusted by sellers worldwide</h2>
          <p className="text-gray-500 text-sm">Amazon FBA, Wildberries, Etsy — every marketplace covered</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="card space-y-3">
              <div className="flex gap-0.5">
                {Array.from({ length: t.stars }).map((_, s) => (
                  <Star key={s} size={13} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">{`"${t.text}"`}</p>
              <div className="pt-1 border-t border-gray-800">
                <p className="text-white text-xs font-semibold">{t.name}</p>
                <p className="text-gray-500 text-xs">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRICING ─────────────────────────────────────────────────────── */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">Simple, transparent pricing</h2>
          <p className="text-gray-500 text-sm">Credits never expire · Buy once, use any time · No subscription required</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {PACKS.map(p => (
            <div key={p.label} className={`card text-center relative pt-5 ${p.highlight ? 'border-brand ring-1 ring-brand/50' : ''}`}>
              {p.badge && (
                <div className={`absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-3 py-0.5 rounded-full whitespace-nowrap border ${
                  p.highlight ? 'bg-brand text-white border-brand' : 'bg-gray-950 text-brand border-brand/40'
                }`}>
                  {p.badge.toUpperCase()}
                </div>
              )}
              <p className="font-bold text-white">{p.label}</p>
              <p className="text-3xl font-extrabold text-white mt-2">${p.price}</p>
              <p className="text-gray-400 text-sm mt-1">{p.credits} credits</p>
              <p className="text-gray-600 text-xs mb-4">${p.perCredit}/listing</p>
              <Link href="/register" className={`block text-sm py-2 rounded-lg font-semibold transition-colors ${
                p.highlight ? 'btn-primary' : 'btn-secondary'
              }`}>
                Get started
              </Link>
            </div>
          ))}
        </div>

        <div className="card bg-gray-900/40 border-gray-800/60 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left px-6 py-4">
          <div className="flex items-center gap-3 flex-1">
            <Users size={20} className="text-brand shrink-0" />
            <div>
              <p className="text-white text-sm font-semibold">Free plan included</p>
              <p className="text-gray-500 text-xs">3 credits on signup · No credit card required</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-1">
            <Shield size={20} className="text-green-400 shrink-0" />
            <div>
              <p className="text-white text-sm font-semibold">Crypto payments accepted</p>
              <p className="text-gray-500 text-xs">USDT TRC-20 · Credits added in 1–3 min</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-1">
            <Zap size={20} className="text-yellow-400 shrink-0" />
            <div>
              <p className="text-white text-sm font-semibold">Credits never expire</p>
              <p className="text-gray-500 text-xs">Buy now, use whenever you need</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 pb-20">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">Frequently asked questions</h2>
        </div>
        <div className="card divide-y divide-gray-800">
          {FAQ.map((item, i) => <FaqItem key={i} {...item} />)}
        </div>
      </section>

      {/* ── FINAL CTA ───────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 pb-20 text-center">
        <div className="card bg-gradient-to-br from-brand/10 to-gray-900 border-brand/30">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand/20 border border-brand/30 mb-5">
            <Zap size={24} className="text-brand" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Ready to write better listings?</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">
            Join thousands of sellers who use ListingForge to save hours every week.
            Start with 3 free credits — no card required.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/register" className="btn-primary py-3 px-8 flex items-center gap-2">
              Get started free <ArrowRight size={16} />
            </Link>
            <Link href="/score" className="btn-secondary py-3 px-6 text-sm">
              Try free scorer first
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-800/80 py-10 px-4 bg-gray-900/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 font-bold text-white mb-3">
                <Zap className="text-brand" size={17} /> ListingForge
              </div>
              <p className="text-gray-600 text-xs leading-relaxed max-w-xs">
                AI-powered listing generator for Amazon, Shopify, Etsy, eBay and Wildberries.
              </p>
            </div>

            {/* Tools */}
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Tools</p>
              <ul className="space-y-2">
                {[
                  { label: 'Generate', href: '/generate' },
                  { label: 'Score (free)', href: '/score' },
                  { label: 'Optimize', href: '/optimize' },
                  { label: 'Bulk CSV', href: '/bulk' },
                  { label: 'Compete', href: '/compete' },
                ].map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-gray-600 hover:text-gray-400 text-xs transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platforms */}
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Platforms</p>
              <ul className="space-y-2">
                {['Amazon', 'Shopify', 'Etsy', 'eBay', 'Wildberries'].map(p => (
                  <li key={p}><span className="text-gray-600 text-xs">{p}</span></li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Company</p>
              <ul className="space-y-2">
                {[
                  { label: 'Sign up', href: '/register' },
                  { label: 'Sign in', href: '/login' },
                  { label: 'Terms of Service', href: '/terms' },
                  { label: 'Privacy Policy', href: '/privacy' },
                  { label: 'support@listingforge.xyz', href: 'mailto:support@listingforge.xyz' },
                ].map(l => (
                  <li key={l.href}>
                    <a href={l.href} className="text-gray-600 hover:text-gray-400 text-xs transition-colors">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-700">
            <span>&copy; {new Date().getFullYear()} <span className="text-gray-500">Forzena</span>. All rights reserved.</span>
            <span className="text-gray-700">AI-generated content — review before publishing.</span>
          </div>
        </div>
      </footer>

    </div>
  )
}
