'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Zap, ChevronDown, Sparkles, UploadCloud, FileSearch, Star, Swords, Clock, BarChart2, Mail, Check, Layers, RefreshCw, GitBranch, MessageSquare, Camera } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import { LOCALES, LOCALE_LABELS } from '@/lib/i18n/translations'
import { useState, useRef, useEffect } from 'react'

interface NavbarProps { credits?: number }

const SUPPORT_EMAIL = 'support@listingforge.xyz'

function SupportButton() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.open(`mailto:${SUPPORT_EMAIL}`)
    }
  }

  return (
    <button
      onClick={copy}
      title={copied ? 'Copied' : `Click to copy ${SUPPORT_EMAIL}`}
      className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800 group"
    >
      {copied
        ? <><Check size={12} className="text-green-400 shrink-0" /><span className="text-green-400">Copied</span></>
        : <><Mail size={12} className="shrink-0" /><span className="group-hover:text-gray-200">{SUPPORT_EMAIL}</span></>
      }
    </button>
  )
}

export default function Navbar({ credits }: NavbarProps) {
  const router   = useRouter()
  const supabase = createClient()
  const { t, locale, setLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const [openMore, setOpenMore] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const handler2 = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setOpenMore(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('mousedown', handler2)
    return () => { document.removeEventListener('mousedown', handler); document.removeEventListener('mousedown', handler2) }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white shrink-0">
          <Zap className="text-brand" size={20} />
          ListingForge
        </Link>

        <div className="flex items-center gap-3">
          {/* Language selector */}
          <div ref={ref} className="relative">
            <button
              onClick={() => setOpen(o => !o)}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <span>{LOCALE_LABELS[locale]}</span>
              <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden z-50">
                {LOCALES.map(l => (
                  <button key={l} onClick={() => { setLocale(l); setOpen(false) }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-gray-800 ${
                      l === locale ? 'text-brand font-medium' : 'text-gray-300'
                    }`}>
                    {LOCALE_LABELS[l]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {credits !== undefined && (
            <span className="text-sm text-gray-400 hidden sm:block">
              <span className="text-brand font-bold">{credits}</span> {t('nav.credits')}
            </span>
          )}

          <div className="hidden sm:flex items-center gap-0.5">
            <Link href="/optimize" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <FileSearch size={13} /> {t('nav.optimize')}
            </Link>
            <Link href="/analyze" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <Star size={13} /> {t('nav.reviews')}
            </Link>
            <Link href="/compete" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <Swords size={13} /> {t('nav.compete')}
            </Link>
            <Link href="/history" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <Clock size={13} /> {t('nav.history')}
            </Link>
            <Link href="/photo-studio" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
              <Camera size={13} /> {t('nav.photo_studio')}
            </Link>
            {/* More Tools */}
            <div ref={moreRef} className="relative">
              <button onClick={() => setOpenMore(o => !o)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-gray-800">
                <Sparkles size={13} /> {t('nav.more')} <ChevronDown size={11} className={`transition-transform ${openMore ? 'rotate-180' : ''}`} />
              </button>
              {openMore && (
                <div className="absolute right-0 top-full mt-1 w-72 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden z-50">
                  {[
                    { href: '/all-platforms',  icon: <Layers size={14} className="text-brand" />,           name: t('nav.tool.all_platforms'),    desc: t('nav.desc.all_platforms'),    badge: '3cr',  bc: 'text-brand' },
                    { href: '/review-respond', icon: <MessageSquare size={14} className="text-green-400" />, name: t('nav.tool.review_responder'), desc: t('nav.desc.review_responder'), badge: '1cr',  bc: 'text-gray-500' },
                    { href: '/seasonal',       icon: <RefreshCw size={14} className="text-orange-400" />,    name: t('nav.tool.seasonal'),         desc: t('nav.desc.seasonal'),         badge: '1cr',  bc: 'text-gray-500' },
                    { href: '/ab-variants',    icon: <GitBranch size={14} className="text-purple-400" />,    name: t('nav.tool.ab_variants'),      desc: t('nav.desc.ab_variants'),      badge: '2cr',  bc: 'text-gray-500' },
                    { href: '/bulk',           icon: <UploadCloud size={14} className="text-cyan-400" />,    name: t('nav.bulk'),                  desc: null,                           badge: '1cr',  bc: 'text-gray-500' },
                    { href: '/score',          icon: <BarChart2 size={14} className="text-blue-400" />,      name: t('nav.tool.score_checker'),    desc: t('nav.desc.score_checker'),    badge: 'free', bc: 'text-green-500' },
                  ].map((item, i) => (
                    <Link key={i} href={item.href} onClick={() => setOpenMore(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-gray-800 transition-colors group border-b border-gray-800/60 last:border-0">
                      <span className="mt-0.5 shrink-0">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-gray-200 group-hover:text-white font-medium">{item.name}</span>
                          <span className={`text-xs shrink-0 ${item.bc}`}>{item.badge}</span>
                        </div>
                        {item.desc && <p className="text-xs text-gray-500 mt-0.5 leading-tight">{item.desc}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Link href="/generate" className="btn-primary text-sm py-2 flex items-center gap-1.5">
            <Sparkles size={14} /> {t('nav.generate')}
          </Link>

          <SupportButton />

          <button onClick={signOut}
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors hidden sm:block">
            {t('nav.signout')}
          </button>
        </div>
      </div>
    </nav>
  )
}
