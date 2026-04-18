'use client'
import { useState, useRef } from 'react'
import { Upload, X, Download, Loader2, CheckCircle, AlertCircle, FileText, Zap } from 'lucide-react'

const PLATFORMS = ['amazon','shopify','etsy','ebay','wildberries','general']
const LANGUAGES = ['English','Russian','German','French','Spanish','Chinese','Japanese','Arabic']

interface CsvRow {
  product_name: string; category: string; key_features: string
  brand_name?: string; usp?: string; target_audience?: string
  platform?: string; language?: string; tone?: string
}
interface ResultRow extends CsvRow {
  status: 'pending' | 'processing' | 'done' | 'error'
  output?: any
  error?: string
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split('\n').filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase())
  return lines.slice(1).map(line => {
    const cells = line.match(/("(?:[^"]|"")*"|[^,]*)/g) ?? []
    const row: any = {}
    headers.forEach((h, i) => {
      row[h] = (cells[i] ?? '').trim().replace(/^"|"$/g, '').replace(/""/g, '"')
    })
    return row as CsvRow
  }).filter(r => r.product_name?.trim())
}

function rowsToCsv(rows: ResultRow[]): string {
  const headers = ['product_name','status','title','bullets','description','search_terms','keywords','tags','meta_description','error']
  const lines = [headers.join(',')]
  for (const row of rows) {
    const o = row.output ?? {}
    lines.push([
      row.product_name,
      row.status,
      o.title ?? '',
      Array.isArray(o.bullets) ? o.bullets.join(' | ') : '',
      o.description ?? o.short_description ?? '',
      o.search_terms ?? (Array.isArray(o.keywords) ? o.keywords.join(', ') : '') ?? (Array.isArray(o.tags) ? o.tags.join(', ') : ''),
      Array.isArray(o.keywords) ? o.keywords.join(', ') : '',
      Array.isArray(o.tags) ? o.tags.join(', ') : '',
      o.meta_description ?? '',
      row.error ?? '',
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
  }
  return lines.join('\n')
}

const TEMPLATE = `product_name,category,key_features,brand_name,usp,target_audience,platform,language
Stainless Steel Garlic Press,Kitchen Tools,"Easy squeeze mechanism, dishwasher safe, ergonomic handle",ChefPro,No peeling required,Home cooks,amazon,English
Bamboo Cutting Board,Kitchen Tools,"18x12 inch, juice grooves, anti-slip feet",EcoKitchen,Sustainable material,Eco-conscious shoppers,shopify,English`

export default function BulkClient({ initialCredits }: { initialCredits: number }) {
  const [credits, setCredits]         = useState(initialCredits)
  const [rows, setRows]               = useState<ResultRow[]>([])
  const [defaultPlatform, setDefPlat] = useState('amazon')
  const [defaultLang, setDefLang]     = useState('English')
  const [processing, setProcessing]   = useState(false)
  const [dragOver, setDragOver]       = useState(false)
  const [csvText, setCsvText]         = useState('')
  const [error, setError]             = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const stopRef = useRef(false)

  const loadFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = e => {
      const text = e.target?.result as string
      setCsvText(text)
      const parsed = parseCsv(text)
      if (parsed.length === 0) { setError('No valid rows found. Check CSV format.'); return }
      setError('')
      setRows(parsed.map(r => ({ ...r, status: 'pending' })))
    }
    reader.readAsText(file)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) loadFile(file)
  }

  const totalCost = rows.length
  const canRun    = rows.length > 0 && credits >= totalCost && !processing

  const run = async () => {
    if (!canRun) return
    setProcessing(true)
    stopRef.current = false
    let creditsLeft = credits

    for (let i = 0; i < rows.length; i++) {
      if (stopRef.current) break
      if (rows[i].status === 'done') continue

      setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'processing' } : r))

      const row = rows[i]
      const platform = PLATFORMS.includes(row.platform ?? '') ? row.platform! : defaultPlatform
      const language = row.language ?? defaultLang

      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform, language,
            genMode: 'text',
            input: {
              product_name:    row.product_name,
              category:        row.category ?? '',
              key_features:    row.key_features ?? '',
              brand_name:      row.brand_name ?? '',
              usp:             row.usp ?? '',
              target_audience: row.target_audience ?? '',
              tone:            row.tone ?? 'professional',
            },
          }),
        })

        if (res.status === 402) {
          setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'error', error: 'Out of credits' } : r))
          break
        }

        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'error', error: d.error ?? 'Failed' } : r))
          continue
        }

        // Read SSE stream
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = '', output: any = null

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n'); buffer = lines.pop() ?? ''
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            try {
              const ev = JSON.parse(line.slice(6))
              if (ev.type === 'result') { output = ev.output; creditsLeft = ev.credits_left }
              if (ev.type === 'error') throw new Error(ev.error)
            } catch {}
          }
        }

        if (output) {
          setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'done', output } : r))
          setCredits(creditsLeft)
        } else {
          setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'error', error: 'No output' } : r))
        }
      } catch (e: any) {
        setRows(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'error', error: e.message } : r))
      }

      // Small delay between requests
      await new Promise(r => setTimeout(r, 1200))
    }

    setProcessing(false)
  }

  const download = () => {
    const csv = rowsToCsv(rows)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'bulk_listings.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const doneCount  = rows.filter(r => r.status === 'done').length
  const errorCount = rows.filter(r => r.status === 'error').length

  return (
    <div className="space-y-6">
      {/* Credits */}
      <div className="flex items-center gap-1.5 text-sm">
        <Zap size={14} className="text-brand" />
        <span className="text-brand font-bold">{credits}</span>
        <span className="text-gray-500">credits remaining</span>
      </div>

      {/* Defaults */}
      <div className="card grid grid-cols-2 gap-4">
        <div>
          <label className="label">Default Platform</label>
          <select value={defaultPlatform} onChange={e => setDefPlat(e.target.value)} className="input">
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Default Language</label>
          <select value={defaultLang} onChange={e => setDefLang(e.target.value)} className="input">
            {LANGUAGES.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
        <p className="col-span-2 text-xs text-gray-600">
          Used when platform/language columns are missing or empty in your CSV.
        </p>
      </div>

      {/* Upload */}
      {rows.length === 0 && (
        <div className="space-y-3">
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-colors py-14 ${
              dragOver ? 'border-brand bg-brand/5' : 'border-gray-700 hover:border-gray-500'
            }`}>
            <Upload size={32} className="text-gray-500" />
            <div className="text-center">
              <p className="text-sm text-gray-300 font-medium">Drop CSV file here or click to upload</p>
              <p className="text-xs text-gray-500 mt-1">Required columns: product_name, category, key_features</p>
            </div>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden"
              onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-400 border border-red-500/30 bg-red-500/10 rounded-lg px-4 py-3">
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}

          {/* Template download */}
          <button
            onClick={() => {
              const blob = new Blob([TEMPLATE], { type: 'text/csv' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a'); a.href = url; a.download = 'listingforge_template.csv'; a.click()
              URL.revokeObjectURL(url)
            }}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand transition-colors">
            <Download size={14} /> Download CSV template
          </button>
        </div>
      )}

      {/* Rows loaded */}
      {rows.length > 0 && (
        <div className="space-y-4">
          {/* Summary bar */}
          <div className="card flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-white font-semibold">{rows.length} products</span>
              <span className="text-gray-500">Cost: <span className="text-brand">{totalCost} credits</span></span>
              {credits < totalCost && (
                <span className="text-red-400 text-xs">Not enough credits ({credits} / {totalCost} needed)</span>
              )}
              {doneCount > 0 && <span className="text-green-400 text-xs">{doneCount} done</span>}
              {errorCount > 0 && <span className="text-red-400 text-xs">{errorCount} errors</span>}
            </div>
            <div className="flex items-center gap-2">
              {doneCount > 0 && (
                <button onClick={download} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
                  <Download size={13} /> Export CSV
                </button>
              )}
              {processing ? (
                <button onClick={() => { stopRef.current = true }}
                  className="text-xs px-3 py-1.5 rounded-lg border border-red-700 text-red-400 hover:bg-red-900/20 transition-colors">
                  Stop
                </button>
              ) : (
                <button onClick={run} disabled={!canRun}
                  className="btn-primary text-xs py-1.5 px-4 flex items-center gap-1.5 disabled:opacity-50">
                  {processing ? <Loader2 size={13} className="animate-spin" /> : <Zap size={13} />}
                  Generate All
                </button>
              )}
              <button onClick={() => { setRows([]); setCsvText('') }}
                className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          {processing && (
            <div className="h-1.5 w-full rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-500 rounded-full"
                style={{ width: `${(doneCount / rows.length) * 100}%` }}
              />
            </div>
          )}

          {/* Rows table */}
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">#</th>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Platform</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Title (preview)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {rows.map((row, i) => (
                  <tr key={i} className={`${row.status === 'processing' ? 'bg-brand/5' : ''}`}>
                    <td className="px-4 py-3 text-gray-600 text-xs">{i + 1}</td>
                    <td className="px-4 py-3 text-gray-300 text-xs max-w-[180px] truncate">{row.product_name}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{row.platform ?? defaultPlatform}</td>
                    <td className="px-4 py-3">
                      {row.status === 'pending'     && <span className="text-xs text-gray-600">Pending</span>}
                      {row.status === 'processing'  && <span className="text-xs text-brand flex items-center gap-1"><Loader2 size={11} className="animate-spin" /> Processing</span>}
                      {row.status === 'done'        && <span className="text-xs text-green-400 flex items-center gap-1"><CheckCircle size={11} /> Done</span>}
                      {row.status === 'error'       && <span className="text-xs text-red-400 flex items-center gap-1" title={row.error}><AlertCircle size={11} /> Error</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs max-w-[240px] truncate">
                      {row.output?.title ?? (row.status === 'error' ? row.error : '—')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Format guide */}
      <div className="card text-xs text-gray-500 space-y-1">
        <p className="text-gray-400 font-medium flex items-center gap-1.5"><FileText size={12} /> CSV Format</p>
        <p>Required columns: <span className="text-gray-300">product_name, category, key_features</span></p>
        <p>Optional columns: <span className="text-gray-300">brand_name, usp, target_audience, platform, language, tone</span></p>
        <p>Each row = 1 credit. Processing is sequential with 1.2s delay between rows.</p>
      </div>
    </div>
  )
}
