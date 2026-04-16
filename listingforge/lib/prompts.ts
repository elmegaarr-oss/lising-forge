const TONE_GUIDE: Record<string, string> = {
  professional: 'authoritative, precise, trust-building tone. Focus on specs, reliability, expertise.',
  casual:       'friendly, conversational tone. Use "you", contractions, relatable language.',
  luxury:       'premium, aspirational tone. Evoke exclusivity, craftsmanship, elevated lifestyle.',
  playful:      'energetic, fun tone. Use vivid imagery, enthusiasm, memorable phrasing.',
}

const PLATFORMS: Record<string, { name: string; instructions: string; schema: string }> = {
  amazon: {
    name: 'Amazon',
    instructions: `Amazon A9 algorithm ranks by keyword relevance and conversion rate.
Title rules: front-load the highest-volume search keyword. Include Brand + Model + Key Feature + Size/Color when relevant. Max 200 chars. No ALL CAPS, no promotional language ("best", "sale").
Bullets (exactly 5): each starts with a bold benefit keyword in ALL CAPS (2-3 words), followed by a specific, measurable proof point. Avoid vague adjectives. Include numbers where possible.
Description: reinforce top 3 benefits, tell the product story, address common objections, include secondary long-tail keywords naturally. Mention certifications and package contents if provided.
Search terms: backend keywords — synonyms, alternate spellings, related use cases, complementary product names. Max 250 chars space-separated, no repeats from title.
Title variants: write 2 alternative titles testing different keyword angles (e.g., one feature-led, one use-case-led). Same 200-char limit.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"bullets":["...","...","...","...","..."],"description":"...","search_terms":"..."}
title ≤200 chars | title_variants: exactly 2 strings ≤200 chars | bullets: exactly 5 items 15-25 words each | description 350-500 words | search_terms ≤250 chars`
  },

  shopify: {
    name: 'Shopify',
    instructions: `Shopify product pages need to convert browsers into buyers and rank on Google.
Title: SEO-optimized, primary keyword near the start, human-readable. Avoid keyword stuffing.
Short description (2-3 sentences): shown above the fold — hook immediately with the key benefit or desire this product fulfills.
Description: story-driven, benefit-led structure. Address: what it is → who it's for → why it's better → how to use it → what's in the box (if provided). Use short paragraphs. Certifications add trust.
Meta description: for Google SERPs — include primary keyword, a specific benefit, and a CTA. Max 155 chars.
Tags: for site search and collection filtering — cover product type, use case, audience, material, occasion, style.
Title variants: 2 alternative SEO titles testing different angles.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","meta_description":"...","tags":["..."]}
title 60-80 chars | title_variants: 2 strings | short_description 40-80 words | description 300-450 words | meta_description ≤155 chars | tags 8-12 items`
  },

  etsy: {
    name: 'Etsy',
    instructions: `Etsy search ranks by relevance to buyer queries. Shoppers look for unique, handmade, personalized, or vintage items.
Title: front-load the most searchable phrase. Include: what it IS + material + occasion/recipient/use. Reads naturally, no keyword stuffing.
Description: open with the most compelling line (visible in search preview). Tell the maker story, describe sensory details (texture, weight, smell, feel). Explain customization options if available. Include care/shipping notes. Mention certifications naturally.
Tags: Etsy's #1 ranking signal — use all 13. Think like a buyer searching. Mix: product type, material, occasion, style, recipient, color, size, era.
Materials: actual materials — affects Etsy's material-based search filters.
Title variants: 2 alternatives targeting different buyer intents (e.g., gift-giver vs. self-buyer).`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","tags":["..."],"materials":["..."]}
title ≤140 chars | title_variants: 2 strings ≤140 chars | description 280-420 words | tags: exactly 13 strings (1-2 words each, no duplicates) | materials 3-6 items`
  },

  ebay: {
    name: 'eBay',
    instructions: `eBay Cassini algorithm weights: item specifics > title keywords > description.
Title: 80 chars of pure search value. Format: Brand + Model + Key Feature + Condition + Form Factor. No punctuation waste, no adjectives like "amazing" or "great".
Item specifics: structured data eBay uses for filtering. Be precise and thorough. Required: Brand, Model, Condition, Color, Size/Dimensions. Add: MPN, Compatible With, Country of Manufacture, Material, Package Contents, certifications if applicable.
Description: scannable, buyer-trust focused. Lead with condition details, then feature bullet list (6-10 items), then compatibility info, then what's in the box, then return/shipping confidence message.
Condition description: 1-3 sentences — honest, specific condition notes that build buyer confidence.
Title variants: 2 alternatives testing different keyword combinations.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"specifics":{"Brand":"...","Condition":"..."},"description":"...","condition_description":"..."}
title ≤80 chars | title_variants: 2 strings ≤80 chars | specifics 8-14 key:value pairs | description 180-320 words | condition_description 1-3 sentences`
  },

  wildberries: {
    name: 'Wildberries',
    instructions: `Wildberries ранжирование: релевантность ключевых слов в названии и описании, заполненность характеристик.
Название: первые 2-3 слова — самые частотные поисковые запросы покупателей. Формат: [Категория] [Бренд] [Ключевые характеристики]. Читается естественно.
Описание: SEO-текст с органичным вхождением ключевых слов. Акцент на выгодах для покупателя, ситуациях использования, материале, уходе. Упомяни сертификаты если есть. Перечисли комплектацию если указана. Закончи призывом к действию.
Характеристики: заполни максимально полно — WB использует их для фильтров. Обязательно: Бренд, Страна производства, Материал, Цвет, Размер, Состояние, Комплектация, Сезон (если применимо).
Ключевые слова: частотные запросы + синонимы + разговорные формы + смежные товары + варианты написания.
Варианты названия: 2 альтернативных названия с разными ключевыми словами.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","characteristics":{"key":"value"},"keywords":["..."]}
title ≤100 chars | title_variants: 2 strings ≤100 chars | description 280-420 words | characteristics 10-16 pairs | keywords 18-25 items`
  },

  general: {
    name: 'General',
    instructions: `Write a versatile, high-converting product listing optimized for any e-commerce platform.
Title: lead with the primary keyword + the single most compelling differentiator. Human-readable.
Short description: elevator pitch in one powerful paragraph — answers "what is it, who is it for, and why should I care right now".
Description: full product story structured for conversion. Benefits → proof points → use cases → who it's for → what makes it different → what's in the box → call to action. Mention certifications if provided. Structure for skimmability with natural paragraph breaks.
Keywords: comprehensive SEO list covering product type, features, use cases, audience, occasions, synonyms.
Title variants: 2 alternative titles testing different angles.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","keywords":["..."]}
title 50-100 chars | title_variants: 2 strings | short_description 50-100 words | description 300-450 words | keywords 15-20 items`
  }
}

const FIELD_LABELS: Record<string, string> = {
  product_name:      'Product Name',
  brand_name:        'Brand',
  category:          'Category',
  key_features:      'Key Features',
  usp:               'Unique Selling Point',
  target_audience:   'Target Audience',
  price_range:       'Price Range',
  certifications:    'Certifications / Compliance',
  package_contents:  'Package Contents',
  product_condition: 'Product Condition',
}

function buildFieldList(input: Record<string, string>): string {
  return Object.entries(input)
    .filter(([k, v]) => k !== 'tone' && v && v.trim())
    .map(([k, v]) => `  ${FIELD_LABELS[k] ?? k.replace(/_/g, ' ')}: ${v}`)
    .join('\n')
}

export function buildPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p    = PLATFORMS[platform] ?? PLATFORMS.general
  const tone = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fields = buildFieldList(input)

  return `You are a senior e-commerce copywriter specializing in ${p.name} marketplace optimization with 10+ years of experience writing listings that rank high and convert well.

## Product Information
${fields || '  (no product details provided)'}

## Tone
Use a ${tone}

## Platform Strategy
${p.instructions}

## Quality Standards
- Every sentence must earn its place — cut filler words
- Use specific numbers and measurements over vague adjectives
- Address real buyer objections and desires
- Keywords must flow naturally, never feel stuffed
- Write in ${language}

## Output Format
${p.schema}

Do not include any text outside the JSON object.`
}

export function buildImagePrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p    = PLATFORMS[platform] ?? PLATFORMS.general
  const tone = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const extras = buildFieldList(input)

  return `You are a senior e-commerce copywriter and product analyst specializing in ${p.name} with 10+ years of converting product photos into high-ranking, high-converting listings.

## Task
Analyze the product in the image carefully. Generate a complete, optimized ${p.name} listing based only on what you can see plus the seller notes below.

## Analysis Steps
1. Identify: product type, category, brand (if visible on packaging/label), materials, colors, dimensions estimate, visible features, apparent quality level, target use case
2. Infer: likely target audience, competitive positioning, key purchase drivers
3. Write: a listing that highlights the most compelling aspects, addresses buyer objections, and ranks for relevant search terms

## Seller Notes (if provided)
${extras || '  (none — rely entirely on image analysis)'}

## Important
Do NOT invent specs not visible or stated. If unsure about a detail, describe what you see rather than guessing a number.

## Tone
${tone}

## Platform Strategy
${p.instructions}

## Quality Standards
- Every sentence must earn its place — cut filler words
- Use specific numbers and measurements over vague adjectives
- Address real buyer objections and desires
- Write in ${language}

## Output Format
${p.schema}

Return ONLY the JSON object. No markdown, no commentary, no explanation outside JSON.`
}
