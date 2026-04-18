'use client'
import { useState } from 'react'
import { CheckCircle, AlertTriangle, XCircle, Info, ChevronRight } from 'lucide-react'

// ─── Scoring engine (rule-based, runs client-side — zero API calls) ───────────

interface Issue {
  type: 'error' | 'warn' | 'info' | 'ok'
  category: string
  msg: string
}

interface ScoreResult {
  total: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  breakdown: { label: string; score: number; max: number }[]
  issues: Issue[]
  strengths: string[]
}

const FORBIDDEN = [
  'high quality', 'premium quality', 'top quality', 'best in class', 'industry-leading',
  'state of the art', 'amazing', 'incredible', 'awesome', 'fantastic', 'great value',
  'affordable', 'you won\'t be disappointed', '100% satisfaction', 'introducing',
  'welcome to', 'are you looking for',
]

const CERTS = /\b(CE|FCC|RoHS|MFi|UL|ASTM|EN71|CPSC|ISO|FDA|USDA|organic|certified|warranty|guarantee|tested|approved)\b/i
const NUMBERS = /\d+(\.\d+)?\s*(kg|g|lb|oz|cm|mm|m|ft|in|inch|"|w|v|mah|gb|tb|mb|hz|rpm|%|x|times|pcs|piece|min|minutes|hour|hrs|year|month|day|pack)/gi

function scoreListing(text: string): ScoreResult {
  const lines  = text.split('\n').map(l => l.trim()).filter(Boolean)
  const lower  = text.toLowerCase()
  const words  = text.split(/\s+/).filter(Boolean)
  const issues: Issue[] = []
  const strengths: string[] = []

  // ── 1. Length (0–20 pts) ────────────────────────────────────────────────────
  let lengthScore = 0
  if (words.length < 30) {
    lengthScore = 4
    issues.push({ type: 'error', category: 'Length', msg: `Only ${words.length} words — way too short. Add product details, benefits, and use cases.` })
  } else if (words.length < 80) {
    lengthScore = 10
    issues.push({ type: 'warn', category: 'Length', msg: `${words.length} words — add more depth: who it's for, what problems it solves, key specs.` })
  } else if (words.length > 1200) {
    lengthScore = 14
    issues.push({ type: 'warn', category: 'Length', msg: 'Very long listing — buyers may not read it all. Tighten the description.' })
  } else {
    lengthScore = 20
    strengths.push(`Good length: ${words.length} words`)
  }

  // ── 2. Specificity — numbers & measurements (0–25 pts) ─────────────────────
  const numMatches = text.match(NUMBERS) || []
  let specScore = 0
  if (numMatches.length === 0) {
    specScore = 0
    issues.push({ type: 'error', category: 'Specificity', msg: 'No measurements or numbers found. Replace vague adjectives ("durable", "fast") with specific numbers ("lasts 5 years", "charges in 45 min").' })
  } else if (numMatches.length <= 2) {
    specScore = 10
    issues.push({ type: 'warn', category: 'Specificity', msg: `Only ${numMatches.length} specific measurement(s). Add more: weight, dimensions, capacity, speed, temperature range, etc.` })
  } else if (numMatches.length <= 5) {
    specScore = 18
    issues.push({ type: 'info', category: 'Specificity', msg: `${numMatches.length} measurements found. Good — can you add 2-3 more?` })
  } else {
    specScore = 25
    strengths.push(`${numMatches.length} specific measurements and numbers`)
  }

  // ── 3. Forbidden phrases (0–20 pts) ────────────────────────────────────────
  const foundForbidden = FORBIDDEN.filter(f => lower.includes(f))
  let forbiddenScore = 0
  if (foundForbidden.length === 0) {
    forbiddenScore = 20
    strengths.push('No vague or forbidden phrases detected')
  } else if (foundForbidden.length <= 2) {
    forbiddenScore = 12
    issues.push({ type: 'warn', category: 'Language', msg: `Vague phrase${foundForbidden.length > 1 ? 's' : ''}: "${foundForbidden.join('", "')}". Replace with specific proof — materials, test results, or outcomes.` })
  } else {
    forbiddenScore = 3
    issues.push({ type: 'error', category: 'Language', msg: `${foundForbidden.length} forbidden phrases: "${foundForbidden.slice(0, 3).join('", "')}"${foundForbidden.length > 3 ? '...' : ''}. These kill buyer trust.` })
  }

  // ── 4. Structure — bullets/lists (0–15 pts) ─────────────────────────────────
  const bullets = lines.filter(l => /^[-•*]|^\d+\./.test(l))
  let structScore = 0
  if (bullets.length >= 5) {
    structScore = 15
    strengths.push(`${bullets.length} bullet points — great for scannability`)
  } else if (bullets.length >= 2) {
    structScore = 9
    issues.push({ type: 'warn', category: 'Structure', msg: `Only ${bullets.length} bullets. Aim for 5 for Amazon; use them to highlight key benefits with proof.` })
  } else {
    structScore = 0
    issues.push({ type: 'error', category: 'Structure', msg: 'No bullet points detected. Structured lists dramatically improve scannability and conversions.' })
  }

  // ── 5. Trust signals — certs & warranty (0–10 pts) ──────────────────────────
  const hasCerts = CERTS.test(text)
  let trustScore = 0
  if (hasCerts) {
    trustScore = 10
    strengths.push('Trust signals found (certifications, warranty, or approval claims)')
  } else {
    trustScore = 0
    issues.push({ type: 'info', category: 'Trust', msg: 'No certifications or warranty mentioned. If applicable, add: CE, FCC, FDA, USDA Organic, warranty period, dermatologist tested, etc.' })
  }

  // ── 6. Title quality (0–10 pts) ─────────────────────────────────────────────
  const firstLine = lines[0] || ''
  let titleScore = 0
  if (firstLine.length >= 40 && firstLine.length <= 200) {
    titleScore = 10
    strengths.push(`Title length: ${firstLine.length} chars`)
  } else if (firstLine.length > 0 && firstLine.length < 40) {
    titleScore = 5
    issues.push({ type: 'warn', category: 'Title', msg: `Title looks short (${firstLine.length} chars). A stronger title includes: product type + key feature + size/variant + use case.` })
  } else if (firstLine.length > 200) {
    titleScore = 7
    issues.push({ type: 'warn', category: 'Title', msg: `Title may be too long (${firstLine.length} chars). Amazon max is 200 chars; eBay max is 80.` })
  } else {
    titleScore = 0
    issues.push({ type: 'error', category: 'Title', msg: 'Could not detect a title. Make sure the first line is your product title.' })
  }

  const total = lengthScore + specScore + forbiddenScore + structScore + trustScore + titleScore
  const grade = total >= 85 ? 'A' : total >= 70 ? 'B' : total >= 50 ? 'C' : total >= 30 ? 'D' : 'F'

  return {
    total,
    grade,
    breakdown: [
      { label: 'Length & depth',   score: lengthScore,   max: 20 },
      { label: 'Specificity',      score: specScore,     max: 25 },
      { label: 'Language quality', score: forbiddenScore, max: 20 },
      { label: 'Structure',        score: structScore,   max: 15 },
      { label: 'Trust signals',    score: trustScore,    max: 10 },
      { label: 'Title',            score: titleScore,    max: 10 },
    ],
    issues: issues.sort((a, b) => {
      const order = { error: 0, warn: 1, info: 2, ok: 3 }
      return order[a.type] - order[b.type]
    }),
    strengths,
  }
}

// ─── UI ───────────────────────────────────────────────────────────────────────

function GradeRing({ score, grade }: { score: number; grade: string }) {
  const r = 52
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 85 ? '#22c55e' : score >= 70 ? '#84cc16' : score >= 50 ? '#eab308' : score >= 30 ? '#f97316' : '#ef4444'

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="130" height="130" className="-rotate-90">
        <circle cx="65" cy="65" r={r} fill="none" stroke="#1f2937" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      </svg>
      <div className="absolute text-center">
        <div className="text-3xl font-bold text-white">{score}</div>
        <div className="text-xs text-gray-500">/ 100</div>
        <div className="text-lg font-bold mt-0.5" style={{ color }}>{grade}</div>
      </div>
    </div>
  )
}

const ISSUE_ICON: Record<string, any> = {
  error: <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" />,
  warn:  <AlertTriangle size={14} className="text-yellow-400 shrink-0 mt-0.5" />,
  info:  <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />,
  ok:    <CheckCircle size={14} className="text-green-400 shrink-0 mt-0.5" />,
}

export default function ScoreClient() {
  const [text, setText]     = useState('')
  const [result, setResult] = useState<ScoreResult | null>(null)

  const analyze = () => {
    if (text.trim().length < 10) return
    setResult(scoreListing(text))
  }

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Paste your product listing
          </label>
          <textarea
            value={text}
            onChange={e => { setText(e.target.value); setResult(null) }}
            placeholder="Paste your full listing here — title, bullets, description, keywords. The more you include, the more accurate the score."
            rows={10}
            className="input w-full resize-y text-sm font-mono"
          />
          <p className="text-xs text-gray-600 mt-1">{text.split(/\s+/).filter(Boolean).length} words</p>
        </div>
        <button
          onClick={analyze}
          disabled={text.trim().length < 10}
          className="btn-primary w-full py-3 font-semibold disabled:opacity-40">
          Analyze Listing →
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-fadeIn">
          {/* Score card */}
          <div className="card">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <GradeRing score={result.total} grade={result.grade} />
              <div className="flex-1 space-y-2 w-full">
                <h2 className="text-lg font-bold text-white">
                  {result.total >= 85 ? 'Excellent listing!' :
                   result.total >= 70 ? 'Good — a few improvements will help' :
                   result.total >= 50 ? 'Needs work — significant opportunities' :
                   result.total >= 30 ? 'Weak — major issues to fix' :
                   'Critical — start from scratch or use AI rewrite'}
                </h2>
                <div className="space-y-1.5">
                  {result.breakdown.map(b => (
                    <div key={b.label} className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 w-32 shrink-0">{b.label}</span>
                      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-brand transition-all"
                          style={{ width: `${(b.score / b.max) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-400 w-10 text-right">{b.score}/{b.max}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Issues */}
          {result.issues.length > 0 && (
            <div className="card space-y-3">
              <h3 className="font-semibold text-white text-sm">Issues to fix</h3>
              <ul className="space-y-2.5">
                {result.issues.map((issue, i) => (
                  <li key={i} className="flex gap-2.5">
                    {ISSUE_ICON[issue.type]}
                    <div>
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{issue.category} · </span>
                      <span className="text-sm text-gray-300">{issue.msg}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Strengths */}
          {result.strengths.length > 0 && (
            <div className="card space-y-3">
              <h3 className="font-semibold text-white text-sm">What's working</h3>
              <ul className="space-y-2">
                {result.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-300">
                    <CheckCircle size={14} className="text-green-400 shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Upgrade nudge for lower scores */}
          {result.total < 75 && (
            <div className="rounded-xl border border-brand/30 bg-brand/5 px-5 py-4 flex items-center gap-3">
              <ChevronRight size={18} className="text-brand shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-white">
                  Want ListingForge to fix all these issues automatically?
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Our AI rewrites your listing from scratch — platform-optimized, SEO-focused, conversion-ready.
                </p>
              </div>
              <a href="/register" className="btn-primary text-xs py-1.5 px-3 shrink-0">Try Free</a>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
