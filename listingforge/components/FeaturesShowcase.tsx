'use client'
import { useState } from 'react'
import { Sparkles, UploadCloud, FileSpreadsheet, FileSearch, Star, Swords, BarChart2, ChevronRight, CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'

const FEATURES = [
  {
    id: 'generate',
    icon: <Sparkles size={16} />,
    label: 'Generate',
    title: 'Full listing from a product name',
    desc: 'Type a product name and a few features — get a complete, SEO-optimized listing in under 10 seconds. Title variants, 5 bullets, description, keywords. Supports Amazon, Shopify, Etsy, eBay, Wildberries.',
    badge: 'Core feature',
    badgeColor: 'text-brand bg-brand/10 border-brand/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50">
          <p className="text-gray-500 text-[10px] uppercase tracking-wide mb-1">Input</p>
          <p className="text-gray-300">Wireless earbuds, 40h battery, ANC, IPX5, Bluetooth 5.3</p>
        </div>
        <div className="flex items-center justify-center gap-2 text-gray-600">
          <div className="h-px flex-1 bg-gray-800" />
          <span className="text-[10px] text-brand">AI · 4.2s</span>
          <div className="h-px flex-1 bg-gray-800" />
        </div>
        <div className="space-y-2">
          <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50">
            <p className="text-gray-500 text-[10px] uppercase tracking-wide mb-1">Title (3 variants)</p>
            <p className="text-white font-medium leading-snug">SoundMax Pro X Wireless Earbuds – 40H Battery, ANC, IPX5 Waterproof, Bluetooth 5.3</p>
          </div>
          <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50">
            <p className="text-gray-500 text-[10px] uppercase tracking-wide mb-1.5">Bullets</p>
            <ul className="space-y-1">
              {['HYBRID ANC — blocks up to 35dB; transparent mode keeps you aware', '40H BATTERY — 8h + 32h case; 10-min charge adds 2h playtime', 'IPX5 WATERPROOF — gym, rain, splashes; backed by 2-year warranty'].map((b, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <ChevronRight size={10} className="text-brand mt-0.5 shrink-0" />
                  <span className="text-gray-300 leading-snug">{b}</span>
                </li>
              ))}
            </ul>
            <p className="text-gray-600 text-[10px] mt-1 pl-3">+ 2 more bullets, keywords, description…</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'photo',
    icon: <UploadCloud size={16} />,
    label: 'Photo',
    title: 'Upload a photo — get a full listing',
    desc: 'No product details? Just drag in a photo. AI reads the image — identifies product type, materials, color, features — and generates a complete listing automatically. Great for dropshippers and resellers.',
    badge: '2 credits',
    badgeColor: 'text-purple-400 bg-purple-900/20 border-purple-700/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="bg-gray-800/60 rounded-lg border border-dashed border-gray-700 flex flex-col items-center justify-center py-5 gap-2">
          <UploadCloud size={22} className="text-gray-600" />
          <p className="text-gray-500 text-[11px]">product_photo.jpg</p>
          <p className="text-[10px] text-gray-600">Drop any product image</p>
        </div>
        <div className="flex items-center justify-center gap-2 text-gray-600">
          <div className="h-px flex-1 bg-gray-800" />
          <span className="text-[10px] text-purple-400">Vision AI · 7s</span>
          <div className="h-px flex-1 bg-gray-800" />
        </div>
        <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50 space-y-1.5">
          <p className="text-gray-500 text-[10px] uppercase tracking-wide mb-1">AI detected</p>
          {['Stainless steel water bottle, 1L, matte black finish', 'Double-wall vacuum insulation', 'Leak-proof lid with carry loop', 'BPA-free, dishwasher safe'].map((d, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <CheckCircle size={9} className="text-green-500 shrink-0" />
              <span className="text-gray-300">{d}</span>
            </div>
          ))}
          <p className="text-gray-600 text-[10px] mt-1">→ Full title + 5 bullets + keywords generated</p>
        </div>
      </div>
    ),
  },
  {
    id: 'bulk',
    icon: <FileSpreadsheet size={16} />,
    label: 'Bulk CSV',
    title: '100 listings from a spreadsheet',
    desc: 'Upload a CSV with your product catalog — one row per product. ListingForge processes every row and returns a new CSV with complete titles, bullets, descriptions and keywords. Perfect for large catalogs.',
    badge: 'Agency feature',
    badgeColor: 'text-green-400 bg-green-900/20 border-green-700/30',
    preview: (
      <div className="space-y-3 text-xs font-mono">
        <div className="bg-gray-800/60 rounded-lg border border-gray-700/50 overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-800 flex items-center gap-2">
            <FileSpreadsheet size={11} className="text-green-400" />
            <span className="text-gray-400 text-[10px]">products.csv — 3 rows shown</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-3 py-1.5 text-gray-500">product</th>
                  <th className="text-left px-3 py-1.5 text-gray-500">platform</th>
                  <th className="text-left px-3 py-1.5 text-gray-500">features</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {[
                  ['Yoga mat', 'amazon', '6mm, non-slip, eco'],
                  ['Resistance bands', 'shopify', 'set of 5, latex'],
                  ['Foam roller', 'etsy', '33cm, EVA, grid'],
                ].map(([p, pl, f], i) => (
                  <tr key={i}>
                    <td className="px-3 py-1.5 text-white">{p}</td>
                    <td className="px-3 py-1.5 text-brand">{pl}</td>
                    <td className="px-3 py-1.5 text-gray-400">{f}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 text-gray-600">
          <div className="h-px flex-1 bg-gray-800" />
          <span className="text-[10px] text-green-400">Processing 3 rows…</span>
          <div className="h-px flex-1 bg-gray-800" />
        </div>
        <div className="bg-gray-800/60 rounded-lg px-3 py-2 border border-green-700/30">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={11} className="text-green-400" />
            <span className="text-green-400 text-[10px]">output_listings.csv ready</span>
          </div>
          <p className="text-gray-500 text-[10px]">3 complete listings · title + bullets + keywords per row</p>
        </div>
      </div>
    ),
  },
  {
    id: 'optimize',
    icon: <FileSearch size={16} />,
    label: 'Optimize',
    title: 'Fix a weak listing in seconds',
    desc: 'Already have a listing but it\'s underperforming? Paste it in. AI identifies missing keywords, weak bullets, vague language and rewrites it — keeping your brand voice, improving everything else.',
    badge: '1 credit',
    badgeColor: 'text-yellow-400 bg-yellow-900/20 border-yellow-700/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-800/60 rounded-lg px-2.5 py-2 border border-gray-700/50">
            <p className="text-gray-500 text-[10px] uppercase mb-1.5">Before</p>
            <p className="text-gray-400 leading-snug">Good quality yoga mat. Non slip. Great for beginners. Comfortable and durable. You will love it.</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="text-[9px] bg-red-900/30 text-red-400 border border-red-700/30 rounded px-1.5 py-0.5">no keywords</span>
              <span className="text-[9px] bg-red-900/30 text-red-400 border border-red-700/30 rounded px-1.5 py-0.5">vague</span>
            </div>
          </div>
          <div className="bg-gray-800/60 rounded-lg px-2.5 py-2 border border-brand/30">
            <p className="text-brand text-[10px] uppercase mb-1.5">After</p>
            <p className="text-white leading-snug font-medium">Non-Slip Yoga Mat 6mm — Extra Grip TPE, 183×61cm, Eco-Friendly, Alignment Lines for Beginners & Advanced</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="text-[9px] bg-green-900/30 text-green-400 border border-green-700/30 rounded px-1.5 py-0.5">SEO-ready</span>
              <span className="text-[9px] bg-green-900/30 text-green-400 border border-green-700/30 rounded px-1.5 py-0.5">specific</span>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-lg px-3 py-2 border border-gray-700/50 space-y-1">
          <p className="text-gray-500 text-[10px] uppercase tracking-wide">Issues fixed</p>
          {['Added 8 ranking keywords', 'Replaced "great" → specific dimensions', 'Removed forbidden phrase "You will love it"'].map((f, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <CheckCircle size={9} className="text-green-500 shrink-0" />
              <span className="text-gray-300">{f}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'reviews',
    icon: <Star size={16} />,
    label: 'Reviews',
    title: 'Turn customer reviews into insights',
    desc: 'Paste competitor or your own reviews. AI extracts the top complaints, praises and feature requests — then rewrites your listing to directly address buyer concerns. Use their words against them.',
    badge: '1 credit',
    badgeColor: 'text-yellow-400 bg-yellow-900/20 border-yellow-700/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50">
          <p className="text-gray-500 text-[10px] uppercase mb-1.5">Pasted reviews (excerpt)</p>
          <div className="space-y-1">
            {[
              { stars: '★★★☆☆', text: '"Slides on hardwood floors after 20 min"' },
              { stars: '★★☆☆☆', text: '"Starts peeling at the edges after 2 months"' },
              { stars: '★★★★★', text: '"Perfect thickness, my knees don\'t hurt anymore"' },
            ].map((r, i) => (
              <div key={i} className="flex gap-1.5">
                <span className="text-yellow-500 text-[9px] shrink-0">{r.stars}</span>
                <span className="text-gray-400 leading-snug">{r.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50 space-y-1.5">
          <p className="text-gray-500 text-[10px] uppercase tracking-wide mb-1">AI analysis</p>
          <div className="flex items-start gap-1.5">
            <span className="text-red-400 text-[10px] shrink-0">⚠</span>
            <span className="text-gray-300">Top complaint: grip fails on smooth floors → add to bullet</span>
          </div>
          <div className="flex items-start gap-1.5">
            <span className="text-red-400 text-[10px] shrink-0">⚠</span>
            <span className="text-gray-300">Durability doubts → add warranty info to listing</span>
          </div>
          <div className="flex items-start gap-1.5">
            <span className="text-green-400 text-[10px] shrink-0">✓</span>
            <span className="text-gray-300">Thickness is a strength → lead with "6mm cushion"</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'compete',
    icon: <Swords size={16} />,
    label: 'Compete',
    title: 'Beat competitors with their own data',
    desc: 'Paste a competitor\'s listing URL or text. AI reverse-engineers their keyword strategy, finds their weak spots and generates a counter-listing that outranks and out-converts them.',
    badge: '2 credits',
    badgeColor: 'text-red-400 bg-red-900/20 border-red-700/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="bg-gray-800/60 rounded-lg px-3 py-2.5 border border-gray-700/50">
          <p className="text-gray-500 text-[10px] uppercase mb-1">Competitor listing analyzed</p>
          <div className="flex items-start gap-1.5 mt-1.5 mb-2">
            <Swords size={9} className="text-red-400 mt-0.5 shrink-0" />
            <p className="text-gray-300 leading-snug">"Premium Yoga Mat — Non-Slip, Eco-Friendly, Great for All Levels"</p>
          </div>
          <div className="space-y-1">
            {['Missing: thickness spec (buyers search "6mm")', 'No dimensions in title → losing searches', '4 bullets only — Amazon prefers 5'].map((w, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-orange-400 text-[10px] shrink-0 mt-0.5">▸</span>
                <span className="text-gray-400">{w}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-lg px-3 py-2 border border-brand/30">
          <p className="text-brand text-[10px] uppercase mb-1">Your counter-listing</p>
          <p className="text-white font-medium leading-snug">"Non-Slip Yoga Mat 6mm TPE — 183×61cm, Alignment Lines, Eco-Friendly, Beginner to Advanced"</p>
          <p className="text-gray-500 text-[10px] mt-1">Hits all gaps · 5 bullets · 12 keywords added</p>
        </div>
      </div>
    ),
  },
  {
    id: 'score',
    icon: <BarChart2 size={16} />,
    label: 'Score',
    title: 'Grade any listing instantly',
    desc: 'Free tool — no account needed. Paste any listing and get a 0–100 score with actionable tips. Checks title strength, keyword density, bullet quality, trust signals and forbidden phrases.',
    badge: 'Free tool',
    badgeColor: 'text-green-400 bg-green-900/20 border-green-700/30',
    preview: (
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <svg width="72" height="72" className="-rotate-90">
              <circle cx="36" cy="36" r="28" fill="none" stroke="#1f2937" strokeWidth="6" />
              <circle cx="36" cy="36" r="28" fill="none" stroke="#84cc16" strokeWidth="6"
                strokeDasharray="123 176" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold text-white">70</span>
              <span className="text-[9px] text-gray-500">/ 100</span>
              <span className="text-xs font-bold text-lime-400">B</span>
            </div>
          </div>
          <div className="flex-1 space-y-1.5">
            {[
              { label: 'Length', score: 20, max: 20 },
              { label: 'Specificity', score: 15, max: 25 },
              { label: 'Language', score: 20, max: 20 },
              { label: 'Structure', score: 9, max: 15 },
              { label: 'Trust', score: 6, max: 10 },
            ].map(b => (
              <div key={b.label} className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 w-16 shrink-0">{b.label}</span>
                <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${(b.score / b.max) * 100}%` }} />
                </div>
                <span className="text-[10px] text-gray-500">{b.score}/{b.max}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-start gap-1.5 bg-yellow-900/10 border border-yellow-700/20 rounded px-2 py-1.5">
            <span className="text-yellow-400 shrink-0">⚠</span>
            <span className="text-gray-300">Only 3 specific measurements — add weight, dimensions</span>
          </div>
          <div className="flex items-start gap-1.5 bg-red-900/10 border border-red-700/20 rounded px-2 py-1.5">
            <span className="text-red-400 shrink-0">✕</span>
            <span className="text-gray-300">Phrase "high quality" kills buyer trust — remove it</span>
          </div>
        </div>
      </div>
    ),
  },
]

export default function FeaturesShowcase() {
  const [active, setActive] = useState(0)
  const feat = FEATURES[active]

  return (
    <section className="max-w-5xl mx-auto px-4 py-20">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-white mb-2">Everything you need to sell more</h2>
        <p className="text-gray-400 text-sm">7 tools in one — from first draft to competitor domination</p>
      </div>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {FEATURES.map((f, i) => (
          <button
            key={f.id}
            onClick={() => setActive(i)}
            className={`flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-xl border transition-all ${
              i === active
                ? 'bg-brand/10 border-brand/50 text-white'
                : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-700'
            }`}
          >
            <span className={i === active ? 'text-brand' : 'text-gray-600'}>{f.icon}</span>
            {f.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left — description */}
        <div className="space-y-4">
          <div>
            <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-full border ${feat.badgeColor} mb-3`}>
              {feat.badge}
            </span>
            <h3 className="text-xl font-bold text-white mb-2">{feat.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
          </div>

          <Link
            href={feat.id === 'score' ? '/score' : '/register'}
            className="inline-flex items-center gap-2 text-sm text-brand hover:text-white transition-colors font-medium"
          >
            {feat.id === 'score' ? 'Try it free — no account needed' : 'Try it free →'}
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Right — live preview */}
        <div className="card bg-gray-900/60 border-gray-700/60">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-800">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
            </div>
            <span className="text-[10px] text-gray-600 ml-1 flex items-center gap-1">
              <span className="text-brand">⚡</span> ListingForge · {feat.label}
            </span>
          </div>
          {feat.preview}
        </div>
      </div>

      {/* Bottom nav dots */}
      <div className="flex justify-center gap-2 mt-8">
        {FEATURES.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`rounded-full transition-all ${
              i === active ? 'w-6 h-2 bg-brand' : 'w-2 h-2 bg-gray-700 hover:bg-gray-600'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
