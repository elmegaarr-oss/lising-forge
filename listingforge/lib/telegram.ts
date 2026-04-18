const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ''
const API_BASE  = `https://api.telegram.org/bot${BOT_TOKEN}`

export async function sendMessage(chatId: number | string, text: string, parseMode = 'Markdown') {
  if (!BOT_TOKEN) return
  // Telegram max 4096 chars per message — split if needed
  const chunks: string[] = []
  let remaining = text
  while (remaining.length > 4000) {
    const split = remaining.lastIndexOf('\n', 4000)
    chunks.push(remaining.slice(0, split > 0 ? split : 4000))
    remaining = remaining.slice(split > 0 ? split + 1 : 4000)
  }
  chunks.push(remaining)

  for (const chunk of chunks) {
    await fetch(`${API_BASE}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: chunk, parse_mode: parseMode }),
    }).catch(() => {})
  }
}

export async function sendDocument(chatId: number | string, content: string, filename: string, caption?: string) {
  if (!BOT_TOKEN) return
  const blob = new Blob([content], { type: 'text/plain' })
  const form = new FormData()
  form.append('chat_id', String(chatId))
  form.append('document', blob, filename)
  if (caption) form.append('caption', caption)
  await fetch(`${API_BASE}/sendDocument`, { method: 'POST', body: form }).catch(() => {})
}

export async function getFile(fileId: string): Promise<string | null> {
  try {
    const res  = await fetch(`${API_BASE}/getFile?file_id=${fileId}`)
    const data = await res.json()
    if (!data.ok) return null
    const filePath = data.result.file_path
    const fileRes  = await fetch(`https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`)
    const buf      = await fileRes.arrayBuffer()
    return Buffer.from(buf).toString('base64')
  } catch { return null }
}

export function formatListing(result: Record<string, any>, platform: string): string {
  const lines: string[] = []

  if (result.title) {
    lines.push(`*TITLE*\n${result.title}`)
    if (Array.isArray(result.title_variants) && result.title_variants.length) {
      result.title_variants.forEach((v: string, i: number) =>
        lines.push(`*TITLE VARIANT ${i + 2}*\n${v}`)
      )
    }
  }

  for (const [k, v] of Object.entries(result)) {
    if (k === 'title' || k === 'title_variants') continue
    const label = k.toUpperCase().replace(/_/g, ' ')
    if (Array.isArray(v)) {
      lines.push(`*${label}*\n${v.map((item: string, i: number) => `${i + 1}. ${item}`).join('\n')}`)
    } else if (v && typeof v === 'object') {
      lines.push(`*${label}*\n${Object.entries(v).map(([a, b]) => `• ${a}: ${b}`).join('\n')}`)
    } else if (typeof v === 'string' && v.trim()) {
      lines.push(`*${label}*\n${v}`)
    }
  }

  return lines.join('\n\n')
}
