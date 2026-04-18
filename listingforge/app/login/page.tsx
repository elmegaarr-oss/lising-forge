'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Zap, Loader2 } from 'lucide-react'
import OAuthButtons from '@/components/OAuthButtons'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      const msg = error.message.includes('Invalid login') || error.message.includes('invalid')
        ? 'Wrong email or password. Please try again.'
        : error.message
      setError(msg); setLoading(false); return
    }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl text-white">
            <Zap className="text-brand" size={22} /> ListingForge
          </Link>
          <p className="text-gray-400 mt-2">Welcome back</p>
        </div>

        <div className="card space-y-4">
          <OAuthButtons onError={setError} />

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-gray-600 text-xs">or continue with email</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          <form onSubmit={signIn} className="space-y-3">
            <input
              className="input" type="email" placeholder="Email"
              required value={email} onChange={e => setEmail(e.target.value)}
            />
            <input
              className="input" type="password" placeholder="Password"
              required value={password} onChange={e => setPassword(e.target.value)}
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading && <Loader2 size={16} className="animate-spin" />} Sign In
            </button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link href="/register" className="text-brand hover:underline">Sign up free — 3 credits</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
