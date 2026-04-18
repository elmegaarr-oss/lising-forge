'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Zap, Loader2 } from 'lucide-react'
import OAuthButtons from '@/components/OAuthButtons'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: `${location.origin}/api/auth/callback` }
    })
    if (error) { setError(error.message); setLoading(false); return }
    setDone(true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl text-white">
            <Zap className="text-brand" size={22} /> ListingForge
          </Link>
          <p className="text-gray-400 mt-2">Get 3 free listings — no card needed</p>
        </div>

        <div className="card space-y-4">
          {done ? (
            <div className="text-center py-4">
              <p className="text-green-400 font-semibold text-lg">Check your email ✓</p>
              <p className="text-gray-400 text-sm mt-2">
                We sent a confirmation link to <span className="text-white font-medium">{email}</span>.
                Click it to activate your account and get your 3 free credits.
              </p>
              <p className="text-gray-600 text-xs mt-3">Didn't get it? Check your spam folder.</p>
            </div>
          ) : (
            <>
              <OAuthButtons onError={setError} />

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-800" />
                <span className="text-gray-600 text-xs">or continue with email</span>
                <div className="flex-1 h-px bg-gray-800" />
              </div>

              <form onSubmit={signUp} className="space-y-3">
                <input
                  className="input" type="email" placeholder="Email"
                  required value={email} onChange={e => setEmail(e.target.value)}
                />
                <input
                  className="input" type="password" placeholder="Password (min 6 chars)"
                  minLength={6} required value={password} onChange={e => setPassword(e.target.value)}
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading && <Loader2 size={16} className="animate-spin" />} Create Free Account
                </button>
              </form>

              <p className="text-center text-sm text-gray-500">
                Already have an account?{' '}
                <Link href="/login" className="text-brand hover:underline">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
