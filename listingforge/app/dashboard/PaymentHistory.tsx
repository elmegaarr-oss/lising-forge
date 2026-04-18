import { CheckCircle2, XCircle, Clock, Loader2, Bitcoin } from 'lucide-react'

interface Payment {
  id: string
  package_id: string
  amount_usd: number
  credits: number
  status: string
  created_at: string
  pay_currency: string
}

const STATUS_MAP: Record<string, { label: string; className: string; icon: any }> = {
  completed: { label: 'Completed',  className: 'text-green-400 bg-green-900/20 border-green-700/30', icon: CheckCircle2 },
  pending:   { label: 'Pending',    className: 'text-yellow-400 bg-yellow-900/20 border-yellow-700/30', icon: Loader2 },
  expired:   { label: 'Expired',    className: 'text-gray-500 bg-gray-800/40 border-gray-700/30', icon: XCircle },
  failed:    { label: 'Failed',     className: 'text-red-400 bg-red-900/20 border-red-700/30', icon: XCircle },
  cancelled: { label: 'Cancelled',  className: 'text-gray-500 bg-gray-800/40 border-gray-700/30', icon: XCircle },
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.pending
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.className}`}>
      <Icon size={10} className={status === 'pending' ? 'animate-spin' : ''} />
      {cfg.label}
    </span>
  )
}

export default function PaymentHistory({ payments }: { payments: Payment[] }) {
  if (!payments.length) return null

  return (
    <div className="card">
      <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
        <Bitcoin size={18} className="text-yellow-500" /> Payment History
      </h2>
      <div className="divide-y divide-gray-800">
        {payments.map(p => (
          <div key={p.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-white font-medium">{p.credits} credits</span>
                <span className="text-gray-600 text-xs">·</span>
                <span className="text-sm text-gray-400">${p.amount_usd}</span>
                <span className="text-gray-600 text-xs">·</span>
                <span className="text-xs text-gray-500 uppercase tracking-wide">
                  {p.pay_currency?.replace('usdttrc20', 'USDT TRC-20') ?? 'USDT'}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-0.5">
                {new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <StatusBadge status={p.status} />
          </div>
        ))}
      </div>
    </div>
  )
}
