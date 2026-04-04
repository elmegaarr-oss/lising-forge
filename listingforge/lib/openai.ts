import OpenAI from 'openai'

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function generateListing(
  platform: string,
  language: string,
  input: Record<string, string>
) {
  const { buildPrompt } = await import('./prompts')
  const prompt = buildPrompt(platform, language, input)

  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7
  })

  return JSON.parse(res.choices[0].message.content || '{}')
}
