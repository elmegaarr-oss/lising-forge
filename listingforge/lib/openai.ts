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

async function generateWithOllama(prompt: string) {
  try {
    // 120s timeout — Ollama needs time to load model into RAM on first request
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 120_000)

    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false,
        format: 'json'
      })
    })
    clearTimeout(timeoutId)

    if (!res.ok) {
      throw new Error(`Ollama error: ${res.statusText}. Make sure Ollama is running on ${OLLAMA_URL}`)
    }

    const data = await res.json()
    try {
      return JSON.parse(data.response || '{}')
    } catch {
      // Fallback: try to extract JSON from response
      const jsonMatch = data.response.match(/\{[\s\S]*\}/)
      return jsonMatch ? JSON.parse(jsonMatch[0]) : parseOllamaResponse(data.response)
    }
  } catch (error: any) {
    console.error('Ollama generation failed:', error.message)
    throw new Error(`AI generation failed: ${error.message}`)
  }
}

async function generateWithOpenAI(prompt: string) {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7
  })
  return JSON.parse(res.choices[0].message.content || '{}')
}

// Helper: parse Ollama text response into structured JSON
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
