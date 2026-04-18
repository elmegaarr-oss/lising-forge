'use client'
import { useState } from 'react'
import { Send, Copy, Check, Loader2, CheckCircle } from 'lucide-react'

const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT ?? 'listingforge_bot'

export default function TelegramConnect() {
  const [token, setToken]       = useState<string | null>(null)
  const [expiry, setExpiry]     = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)
  const [copied, setCopied]     = useState(false)

  const generate = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/telegram/connect', { method: 'POST' })
      const d   = await res.json()
      setToken(d.token)
      setExpiry(d.expires_at)
    } catch {}
    finally { setLoading(false) }
  }

  const copy = () => {
    if (token) {
      navigator.clipboard.writeText(`/connect ${token}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const minutesLeft = expiry
    ? Math.max(0, Math.floor((new Date(expiry).getTime() - Date.now()) / 60000))
    : 0

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-white flex items-center gap-2">
        <Send size={18} className="text-blue-400" /> Telegram Bot
      </h2>
      <p className="text-sm text-gray-400">
        Generate listings directly from Telegram — send a photo or describe a product.
        Photo mode costs 2 credits, text mode costs 1.
      </p>

      {!token ? (
        <div className="space-y-3">
          <ol className="text-sm text-gray-400 space-y-1 list-decimal list-inside">
            <li>Open <a href={`https://t.me/${BOT_USERNAME}`} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">@{BOT_USERNAME}</a> in Telegram</li>
            <li>Click "Generate Token" below</li>
            <li>Copy the command and send it to the bot</li>
          </ol>
          <button onClick={generate} disabled={loading}
            className="btn-secondary flex items-center gap-2 text-sm py-2 px-4 disabled:opacity-50">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Generate Connect Token
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg bg-gray-800/60 border border-gray-700 p-3 space-y-2">
            <p className="text-xs text-gray-500">Send this command to the bot (expires in {minutesLeft} min):</p>
            <div className="flex items-center gap-2">
              <code className="text-sm text-brand flex-1 font-mono">/connect {token}</code>
              <button onClick={copy} className="p-1.5 rounded text-gray-500 hover:text-gray-300 transition-colors">
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
          <a href={`https://t.me/${BOT_USERNAME}`} target="_blank" rel="noopener noreferrer"
            className="btn-primary text-sm py-2 flex items-center gap-2 justify-center">
            <Send size={14} /> Open @{BOT_USERNAME}
          </a>
          <button onClick={generate} className="text-xs text-gray-600 hover:text-gray-400 transition-colors">
            Generate new token
          </button>
        </div>
      )}
    </div>
  )
}
