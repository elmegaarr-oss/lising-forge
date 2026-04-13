/**
 * AI Generation Module
 * Supports both Ollama (local, free) and OpenAI (cloud)
 * Default: Ollama
 * Fallback: OpenAI (when configured)
 */

const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama' // 'ollama' | 'openai'
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral'

let openai: any = null
if (AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY) {
  const OpenAI = require('openai')
  openai = new OpenAI.default({ apiKey: process.env.OPENAI_API_KEY })
}

export async function generateListing(
  platform: string,
  language: string,
  input: Record<string, string>
) {
  const { buildPrompt } = await import('./prompts')
  const prompt = buildPrompt(platform, language, input)

  if (AI_PROVIDER === 'openai' && openai) {
    return generateWithOpenAI(prompt)
  }
  return generateWithOllama(prompt)
}

async function generateWithOllama(prompt: string, attempt = 1): Promise<any> {
  const MAX_ATTEMPTS = 3
  const TIMEOUT_MS = 120_000 // 120s — модель весит 4GB, первая загрузка занимает время

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort('timeout'), TIMEOUT_MS)

    let res: Response
    try {
      res = await fetch(`${OLLAMA_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          prompt,
          stream: false,
          format: 'json',
          options: { temperature: 0.7 }
        })
      })
    } finally {
      clearTimeout(timeoutId)
    }

    if (!res.ok) {
      const statusText = res.statusText || `HTTP ${res.status}`

      // 502/503/504 — тоннель или Ollama временно недоступны, пробуем снова
      if ([502, 503, 504].includes(res.status) && attempt < MAX_ATTEMPTS) {
        console.warn(`Ollama attempt ${attempt} failed (${res.status}), retrying in 3s...`)
        await sleep(3000)
        return generateWithOllama(prompt, attempt + 1)
      }

      throw new Error(
        res.status === 502
          ? `Ollama недоступна — убедись что Docker контейнер запущен и туннель работает`
          : res.status === 503
          ? `Ollama перегружена, попробуй ещё раз через несколько секунд`
          : `Ошибка Ollama (${res.status}): ${statusText}`
      )
    }

    const data = await res.json()

    if (!data.response) {
      throw new Error('Ollama вернула пустой ответ. Попробуй ещё раз.')
    }

    // Парсим JSON из ответа
    try {
      return JSON.parse(data.response)
    } catch {
      // Fallback: ищем JSON блок в тексте
      const jsonMatch = data.response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[0]) } catch {}
      }
      // Последний fallback: парсим текст в структуру
      return parseOllamaResponse(data.response)
    }

  } catch (error: any) {
    const isAbort = error.name === 'AbortError' || error === 'timeout'
    const isNetwork = error.cause?.code === 'ECONNREFUSED' || error.message?.includes('fetch failed')

    // Retry при сетевых ошибках
    if ((isAbort || isNetwork) && attempt < MAX_ATTEMPTS) {
      console.warn(`Ollama attempt ${attempt} error: ${error.message}, retrying in 3s...`)
      await sleep(3000)
      return generateWithOllama(prompt, attempt + 1)
    }

    const userMessage = isAbort
      ? `Ollama не ответила вовремя (${TIMEOUT_MS / 1000}с). Модель загружается — попробуй ещё раз через 10 секунд.`
      : isNetwork
      ? `Не удалось подключиться к Ollama. Проверь что Docker запущен и туннель активен.`
      : error.message || 'Неизвестная ошибка генерации'

    console.error(`Ollama generation failed (attempt ${attempt}):`, error.message)
    throw new Error(userMessage)
  }
}

async function generateWithOpenAI(prompt: string) {
  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.7
    })
    return JSON.parse(res.choices[0].message.content || '{}')
  } catch (error: any) {
    const msg = error?.status === 429
      ? 'OpenAI rate limit — подожди минуту и попробуй снова'
      : error?.status === 401
      ? 'Неверный OpenAI API ключ'
      : `OpenAI ошибка: ${error.message}`
    throw new Error(msg)
  }
}

// Утилита
function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Helper: парсим текстовый ответ Ollama в структурированный JSON
function parseOllamaResponse(text: string) {
  const lines = text.split('\n').filter(l => l.trim())
  const result: any = {}

  for (const line of lines) {
    if (line.toLowerCase().startsWith('title:')) {
      result.title = line.replace(/^title:\s*/i, '').trim()
    } else if (line.toLowerCase().startsWith('description:')) {
      result.description = line.replace(/^description:\s*/i, '').trim()
    } else if (line.toLowerCase().startsWith('bullet') || line.match(/^[-•*]\s/)) {
      if (!result.bullets) result.bullets = []
      result.bullets.push(line.replace(/^[-•*]\s*/, '').trim())
    } else if (line.toLowerCase().startsWith('keyword') || line.toLowerCase().startsWith('tag')) {
      result.search_terms = line.replace(/^(keyword|tag)s?:\s*/i, '').trim()
    }
  }

  return result
}
