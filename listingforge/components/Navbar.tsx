'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Zap } from 'lucide-react'

interface NavbarProps {
  credits?: number
}

export default function Navbar({ credits }: NavbarProps) {
  const router = useRouter()
  const supabase = createClient()

  const signOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
          <Zap className="text-brand" size={20} />
          ListingForge
        </Link>
        <div className="flex items-center gap-4">
          {credits !== undefined && (
            <span className="text-sm text-gray-400">
              <span className="text-brand font-bold">{credits}</span> credits
            </span>
          )}
          <Link href="/generate" className="btn-primary text-sm py-2">
            Generate
          </Link>
          <button onClick={signOut} className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}
