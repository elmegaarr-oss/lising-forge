const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama'
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral'

let openai: any = null
if (AI_PROVIDER === 'openai' && process.env.OPENAI_API_KEY) {
  const OpenAI = require('openai')
  openai = new OpenAI.default({ apiKey: process.env.OPENAI_API_KEY })
}

type ProgressCallback = (tokens: number) => void

export async function generateListing(
  platform: string,
  language: string,
  input: Record<string, string>,
  onProgress?: ProgressCallback
) {
  const { buildPrompt } = await import('./prompts')
  const prompt = buildPrompt(platform, language, input)
  if (AI_PROVIDER === 'openai' && openai) {
    return generateWithOpenAI(prompt)
  }
  return generateWithOllamaStream(prompt, onProgress)
}

async function generateWithOllamaStream(
  prompt: string,
  onProgress?: ProgressCallback,
  attempt = 1
): Promise<any> {
  const MAX_ATTEMPTS = 3
  const TIMEOUT_MS = 180000

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort('timeout'), TIMEOUT_MS)

  try {
    let res: Response
    try {
      res = await fetch(`${OLLAMA_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          prompt,
          stream: true,
          format: 'json',
          options: { temperature: 0.7 }
        })
      })
    } finally {
      clearTimeout(timeoutId)
    }

    if (!res.ok) {
      if ([502, 503, 504].includes(res.status) && attempt < MAX_ATTEMPTS) {
        console.warn(`Ollama attempt ${attempt} failed (${res.status}), retrying in 3s...`)
        await sleep(3000)
        return generateWithOllamaStream(prompt, onProgress, attempt + 1)
      }
      const statusText = res.statusText || `HTTP ${res.status}`
      throw new Error(
        res.status === 502
          ? 'Ollama unavailable - check Docker and tunnel'
          : res.status === 503
          ? 'Ollama overloaded, try again in a few seconds'
          : `Ollama error (${res.status}): ${statusText}`
      )
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let accumulated = ''
    let tokenCount = 0
    let lineBuffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      lineBuffer += decoder.decode(value, { stream: true })
      const lines = lineBuffer.split('\n')
      lineBuffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.trim()) continue
        let chunk: any
        try { chunk = JSON.parse(line) } catch { continue }

        if (chunk.response) {
          accumulated += chunk.response
          tokenCount++
          if (onProgress && tokenCount % 5 === 0) {
            onProgress(tokenCount)
          }
        }

        if (chunk.error) {
          throw new Error(`Ollama error: ${chunk.error}`)
        }
      }
    }

    if (!accumulated) {
      throw new Error('Ollama returned empty response. Please try again.')
    }

    try {
      return JSON.parse(accumulated)
    } catch {
      const jsonMatch = accumulated.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try { return JSON.parse(jsonMatch[0]) } catch {}
      }
      return parseOllamaResponse(accumulated)
    }

  } catch (error: any) {
    const isAbort = error.name === 'AbortError' || error === 'timeout'
    const isNetwork = error.cause?.code === 'ECONNREFUSED' || error.message?.includes('fetch failed')

    if ((isAbort || isNetwork) && attempt < MAX_ATTEMPTS) {
      console.warn(`Ollama attempt ${attempt} error: ${error.message}, retrying in 3s...`)
      await sleep(3000)
      return generateWithOllamaStream(prompt, onProgress, attempt + 1)
    }

    const userMessage = isAbort
      ? `Ollama timed out (${TIMEOUT_MS / 1000}s). Model is loading - try again in 30 seconds.`
      : isNetwork
      ? 'Could not connect to Ollama. Check Docker and tunnel.'
      : error.message || 'Unknown generation error'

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
    let msg = `OpenAI error: ${error.message}`
    if (error?.status === 429) msg = 'OpenAI rate limit exceeded, try again in a minute'
    if (error?.status === 401) msg = 'Invalid OpenAI API key'
    throw new Error(msg)
  }
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function parseOllamaResponse(text: string) {
  const lines = text.split('\n').filter((l: string) => l.trim())
  const result: any = {}
  for (const line of lines) {
    if (line.toLowerCase().startsWith('title:')) {
      result.title = line.replace(/^title:\s*/i, '').trim()
    } else if (line.toLowerCase().startsWith('description:')) {
      result.description = line.replace(/^description:\s*/i, '').trim()
    } else if (line.toLowerCase().startsWith('bullet') || line.match(/^[-*]\s/)) {
      if (!result.bullets) result.bullets = []
      result.bullets.push(line.replace(/^[-*]\s*/, '').trim())
    } else if (line.toLowerCase().startsWith('keyword') || line.toLowerCase().startsWith('tag')) {
      result.search_terms = line.replace(/^(keyword|tag)s?:\s*/i, '').trim()
    }
  }
  return result
}
