const PLATFORMS: Record<string, { name: string; format: string }> = {
  amazon: {
    name: 'Amazon',
    format: `Return JSON: { title, bullets: string[5], description, search_terms }
- title: max 200 chars, keyword-rich
- bullets: 5 items, start with CAPS benefit keyword
- description: 300-500 words
- search_terms: 250 chars, space-separated`
  },
  shopify: {
    name: 'Shopify',
    format: `Return JSON: { title, short_description, description, meta_description, tags: string[] }
- title: 60-80 chars
- description: 200-400 words, HTML-friendly
- meta_description: max 155 chars
- tags: 5-10 items`
  },
  etsy: {
    name: 'Etsy',
    format: `Return JSON: { title, description, tags: string[13], materials: string[] }
- title: max 140 chars
- description: 200-400 words (first 160 chars = SEO)
- tags: exactly 13 items, 1-2 words each`
  },
  ebay: {
    name: 'eBay',
    format: `Return JSON: { title, specifics: Record<string,string>, description, condition_description }
- title: max 80 chars
- specifics: 5-8 key:value pairs
- description: 100-300 words`
  },
  wildberries: {
    name: 'Wildberries',
    format: `Return JSON: { title, description, characteristics: Record<string,string>, keywords: string[] }
- title: max 100 chars
- description: 200-500 words
- characteristics: 6-10 pairs`
  },
  general: {
    name: 'General',
    format: `Return JSON: { title, short_description, description, keywords: string[] }
- title: concise, catchy
- description: 200-400 words
- keywords: 10-15 items`
  }
}

export function buildPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p = PLATFORMS[platform] ?? PLATFORMS.general
  return `You are an expert e-commerce copywriter specializing in ${p.name}.

Product info:
${Object.entries(input).map(([k, v]) => `${k}: ${v}`).join('\n')}

Output language: ${language}
Platform: ${p.name}

${p.format}

Rules: benefits over features, natural keywords, persuasive tone, no markdown in strings.`
}
