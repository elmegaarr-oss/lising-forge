/**
 * AI Generation Module
 * Text:    gpt-4o   — highest quality, platform-tuned temperature
 * Vision:  gpt-4o   — image→listing
 * Image:   dall-e-3 — listing→product photo
 * Fallback: Ollama  — set AI_PROVIDER=ollama for local dev
 */

const AI_PROVIDER = process.env.AI_PROVIDER || 'openai'
const OLLAMA_URL   = process.env.OLLAMA_URL   || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral'

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not set')
  const OpenAI = require('openai')
  return new OpenAI.default({ apiKey: process.env.OPENAI_API_KEY })
}

type ProgressCallback = (tokens: number) => void

// ─── Text listing ─────────────────────────────────────────────────────────────

export async function generateListing(
  platform: string,
  language: string,
  input: Record<string, string>,
  onProgress?: ProgressCallback
) {
  const { buildPrompt, getPlatformTemperature } = await import('./prompts')
  const { validateAndRepair } = await import('./validation')

  const prompt = buildPrompt(platform, language, input)
  const temperature = getPlatformTemperature(platform)

  if (AI_PROVIDER === 'ollama') return generateWithOllama(prompt, onProgress)

  const raw = await generateWithOpenAI(prompt, temperature)
  const { data } = validateAndRepair(platform, raw)
  return data
}

async function generateWithOpenAI(prompt: string, temperature = 0.75) {
  const client = getOpenAIClient()
  try {
    const res = await client.chat.completions.create({
      model:           'gpt-4o',
      messages:        [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature,
      max_tokens:      3000,
    })
    const content = res.choices[0].message.content
    if (!content) throw new Error('OpenAI returned empty response')
    return JSON.parse(content)
  } catch (error: any) {
    let msg = `OpenAI error: ${error.message}`
    if (error?.status === 429) msg = 'OpenAI rate limit exceeded, try again in a minute'
    if (error?.status === 401) msg = 'Invalid OpenAI API key'
    if (error?.status === 503) msg = 'OpenAI is temporarily unavailable, try again shortly'
    throw new Error(msg)
  }
}

// ─── Image listing (always OpenAI Vision) ─────────────────────────────────────

export async function generateListingFromImage(
  platform: string,
  language: string,
  imageBase64: string,
  imageMediaType: string,
  input: Record<string, string>
) {
  const { buildImagePrompt, getPlatformTemperature } = await import('./prompts')
  const { validateAndRepair } = await import('./validation')

  const prompt      = buildImagePrompt(platform, language, input)
  const temperature = getPlatformTemperature(platform)
  const client      = getOpenAIClient()

  try {
    const res = await client.chat.completions.create({
      model:      'gpt-4o',
      max_tokens: 3000,
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${imageMediaType};base64,${imageBase64}`, detail: 'high' } },
          { type: 'text', text: prompt },
        ],
      }],
      response_format: { type: 'json_object' },
      temperature,
    })
    const content = res.choices[0].message.content
    if (!content) throw new Error('OpenAI Vision returned empty response')
    const raw = JSON.parse(content)
    const { data } = validateAndRepair(platform, raw)
    return data
  } catch (error: any) {
    let msg = `OpenAI Vision error: ${error.message}`
    if (error?.status === 429) msg = 'OpenAI rate limit exceeded, try again in a minute'
    if (error?.status === 401) msg = 'Invalid OpenAI API key'
    if (error?.status === 400) msg = 'Invalid image format (use JPEG/PNG/WEBP)'
    throw new Error(msg)
  }
}

// ─── DALL-E 3 product image generation ───────────────────────────────────────

export async function generateProductImage(
  productTitle: string,
  productDescription: string
): Promise<string> {
  const client = getOpenAIClient()

  const shortDesc = productDescription.slice(0, 300).replace(/\n/g, ' ')
  const dallePrompt = `Professional e-commerce product photo: ${productTitle}. ${shortDesc}. White background, studio lighting, high-resolution, sharp focus, photorealistic, commercial photography style. No text, no watermarks, no people.`

  try {
    const res = await client.images.generate({
      model:   'dall-e-3',
      prompt:  dallePrompt,
      n:       1,
      size:    '1024x1024',
      quality: 'standard',
      style:   'natural',
    })
    const url = res.data?.[0]?.url
    if (!url) throw new Error('DALL-E 3 returned no image URL')
    return url
  } catch (error: any) {
    let msg = `Image generation error: ${error.message}`
    if (error?.status === 429) msg = 'Image generation rate limit exceeded, try again in a minute'
    if (error?.status === 401) msg = 'Invalid OpenAI API key'
    if (error?.status === 400) msg = `Image generation rejected: ${error.message}`
    throw new Error(msg)
  }
}

// ─── Ollama fallback (local dev) ──────────────────────────────────────────────

async function generateWithOllama(prompt: string, onProgress?: ProgressCallback, attempt = 1): Promise<any> {
  const MAX_ATTEMPTS = 3
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 180_000)

  try {
    let res: Response
    try {
      res = await fetch(`${OLLAMA_URL}/api/generate`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: true, format: 'json', options: { temperature: 0.75 } }),
      })
    } finally { clearTimeout(timeout) }

    if (!res.ok) {
      if ([502, 503, 504].includes(res.status) && attempt < MAX_ATTEMPTS) {
        await sleep(3000); return generateWithOllama(prompt, onProgress, attempt + 1)
      }
      throw new Error(`Ollama error (${res.status}): ${res.statusText}`)
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let accumulated = '', tokenCount = 0, lineBuffer = ''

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
          if (onProgress && tokenCount % 5 === 0) onProgress(tokenCount)
        }
        if (chunk.error) throw new Error(`Ollama: ${chunk.error}`)
      }
    }

    if (!accumulated) throw new Error('Ollama returned empty response')
    try { return JSON.parse(accumulated) } catch {
      const m = accumulated.match(/\{[\s\S]*\}/)
      if (m) { try { return JSON.parse(m[0]) } catch {} }
      throw new Error('Failed to parse Ollama response as JSON')
    }
  } catch (error: any) {
    const isNet = error.name === 'AbortError' || error.cause?.code === 'ECONNREFUSED'
    if (isNet && attempt < MAX_ATTEMPTS) { await sleep(3000); return generateWithOllama(prompt, onProgress, attempt + 1) }
    throw new Error(error.message || 'Ollama generation failed')
  }
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }

      if (m) { try { return JSON.parse(m[0]) } catch {} }
      throw new Error('Failed to parse Ollama response as JSON')
    }
  } catch (error: any) {
    const isNet = error.name === 'AbortError' || error.cause?.code === 'ECONNREFUSED'
    if (isNet && attempt < MAX_ATTEMPTS) { await sleep(3000); return generateWithOllama(prompt, onProgress, attempt + 1) }
    throw new Error(error.message || 'Ollama generation failed')
  }
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }
