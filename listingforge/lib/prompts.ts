const PLATFORMS: Record<string, { name: string; format: string }> = {
  amazon: {
    name: 'Amazon',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","bullets":["...","...","...","...","..."],"description":"...","search_terms":"..."}
- title: max 200 chars, keyword-rich, no ALL CAPS
- bullets: exactly 5 strings, each starts with a capitalized benefit keyword, 1-2 sentences
- description: 150-250 words, persuasive, SEO-friendly
- search_terms: up to 250 chars, space-separated keywords`
  },
  shopify: {
    name: 'Shopify',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","short_description":"...","description":"...","meta_description":"...","tags":["..."]}
- title: 60-80 chars
- short_description: 1-2 sentences, hook
- description: 150-250 words, HTML-friendly prose
- meta_description: max 155 chars
- tags: 5-8 items`
  },
  etsy: {
    name: 'Etsy',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","description":"...","tags":["..."],"materials":["..."]}
- title: max 140 chars, front-load keywords
- description: 150-250 words, first 160 chars must hook
- tags: exactly 13 items, 1-2 words each, no repeats
- materials: 3-5 items`
  },
  ebay: {
    name: 'eBay',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","specifics":{"key":"value"},"description":"...","condition_description":"..."}
- title: max 80 chars, model/brand/condition upfront
- specifics: 5-8 key:value pairs (Brand, Model, Color, etc.)
- description: 80-150 words
- condition_description: 1-2 sentences`
  },
  wildberries: {
    name: 'Wildberries',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","description":"...","characteristics":{"key":"value"},"keywords":["..."]}
- title: max 100 chars
- description: 150-300 words, focus on benefits
- characteristics: 6-8 pairs
- keywords: 10-15 items`
  },
  general: {
    name: 'General',
    format: `Return ONLY valid JSON (no markdown, no extra text):
{"title":"...","short_description":"...","description":"...","keywords":["..."]}
- title: concise, catchy, keyword in first 3 words
- short_description: 1-2 sentences
- description: 150-250 words
- keywords: 10-12 items`
  }
}

export function buildPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p = PLATFORMS[platform] ?? PLATFORMS.general
  const fields = Object.entries(input)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')

  return `You are an expert e-commerce copywriter for ${p.name}. Write in ${language}.

Product:
${fields}

${p.format}

Important: output language must be ${language}. Benefits > features. Natural tone. No markdown inside string values.`
}
