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
- Title: front-load the highest-volume keyword, include brand+model+key feature+size/color if relevant. Do not exceed 200 chars.
- Bullets (exactly 5): each bullet = one core benefit. Start with ALL CAPS keyword phrase (2-3 words), then expand with concrete proof and numbers. No filler words.
- Description: reinforce top benefits, tell the product story, address objections, include secondary keywords naturally. Mention certifications and package contents if provided.
- Search terms: backend keywords Amazon cannot find from title/bullets — synonyms, alternate spellings, related use cases, complementary products`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","bullets":["...","...","...","...","..."],"description":"...","search_terms":"..."}
Constraints: title ≤200 chars, bullets: exactly 5 items (each 15-25 words), description 300-500 words, search_terms ≤250 chars space-separated`
  },

  shopify: {
    name: 'Shopify',
    instructions: `Shopify product pages need to convert browsers into buyers and rank on Google.
- Title: SEO-optimized, primary keyword near the start, readable for humans
- Short description: 2-3 sentences shown above the fold — hook immediately, hit the key desire or pain point
- Description: story-driven, benefit-led. Address: what it is, who it's for, why it's better, how to use it. Include package contents and certifications if provided. Structure with subheadings if needed.
- Meta description: for Google SERPs — include primary keyword, benefit hook, CTA. Fit within 155 chars.
- Tags: for site search and collection filtering — include product type, use case, audience, material, occasion`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","short_description":"...","description":"...","meta_description":"...","tags":["..."]}
Constraints: title 60-80 chars, short_description 40-80 words, description 250-400 words, meta_description ≤155 chars, tags 6-10 items`
  },

  etsy: {
    name: 'Etsy',
    instructions: `Etsy search ranks by relevance to buyer queries. Buyers look for unique, handmade, or personalized items.
- Title: front-load the most searchable phrase. Include: what it IS, material, occasion/use case if relevant. Reads like a real sentence, no keyword stuffing.
- Description: open with the most compelling line (visible in search preview). Tell the maker story, describe texture/feel/experience, explain customization options. Mention certifications or package contents naturally. Include care instructions if relevant.
- Tags: Etsy's primary ranking signal — use all 13. Think like a buyer searching. Mix: product type, material, occasion, style, recipient, color, size.
- Materials: list actual materials — affects Etsy's material-based search filters`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","description":"...","tags":["..."],"materials":["..."]}
Constraints: title ≤140 chars, description 250-400 words, tags: exactly 13 strings (1-2 words each, no duplicates), materials 3-6 items`
  },

  ebay: {
    name: 'eBay',
    instructions: `eBay Cassini algorithm weights: item specifics > title keywords > description.
- Title: 80 chars of pure search value. Include: Brand + Model + Key Feature + Condition + Form Factor. No punctuation waste, no fluff adjectives.
- Item specifics: structured data eBay uses for filtering. Be precise — buyers filter by these. Include all relevant: Brand, Model, MPN, Color, Size, Material, Condition, Compatible With, Country/Region of Manufacture, Package Contents, certifications if applicable.
- Description: scannable, factual. Lead with condition notes, then features list, then compatibility, then what is in the box. End with return/shipping confidence signals.
- Condition description: honest, specific note on product condition — builds buyer trust`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","specifics":{"Brand":"...","Model":"..."},"description":"...","condition_description":"..."}
Constraints: title ≤80 chars, specifics 6-12 key:value pairs, description 150-300 words, condition_description 1-3 sentences`
  },

  wildberries: {
    name: 'Wildberries',
    instructions: `Wildberries ранжирование: ключевые слова в названии и описании, характеристики для фильтров.
- Название: первые слова — самые частотные поисковые запросы. Формат: [Категория] [Бренд] [Ключевые характеристики]
- Описание: SEO-ориентированный текст с естественным вхождением ключевых слов. Акцент на выгодах для покупателя. Упомяни применение, материал, ситуацию использования. Если есть сертификаты — укажи. Если указан состав комплекта — перечисли.
- Характеристики: заполни все доступные поля — WB использует их для фильтрации и ранжирования. Обязательно: Бренд, Страна производства, Материал, Цвет, Размер, Состояние, Комплектация и др.
- Ключевые слова: все формы и вариации запросов, синонимы, разговорные формы, смежные товары`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","description":"...","characteristics":{"key":"value"},"keywords":["..."]}
Constraints: title ≤100 chars, description 250-400 words, characteristics 8-14 pairs, keywords 15-20 items`
  },

  general: {
    name: 'General',
    instructions: `Write a versatile product listing optimized for conversion and readability across any platform.
- Title: lead with the primary keyword + unique differentiator
- Short description: elevator pitch — one powerful paragraph that answers "what is it and why should I care"
- Description: full product story — benefits, use cases, who it's for, what makes it different. Mention certifications if provided. Include package contents if provided. Structure for skimmability with natural paragraph breaks.
- Keywords: comprehensive list for SEO and search — include product type, features, use cases, audience terms`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","short_description":"...","description":"...","keywords":["..."]}
Constraints: title 50-100 chars, short_description 50-100 words, description 250-400 words, keywords 12-18 items`
  }
}

/** Human-readable field names for the prompt */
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

  return `You are a senior e-commerce copywriter specializing in ${p.name} marketplace optimization.

## Product Information
${fields || '  (no product details provided)'}

## Tone
Use a ${tone}

## Platform Strategy
${p.instructions}

## Output Format
Write all text content in ${language}.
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

  return `You are a senior e-commerce copywriter and product analyst specializing in ${p.name}.

## Task
Analyze the product in the image and generate a complete, optimized ${p.name} listing.

## Steps
1. Identify: product type, category, brand (if visible), materials, colors, condition, key visible features, target use case
2. Write the listing using ONLY information from the image plus the seller notes below
3. Do NOT invent specifications that are not visible or explicitly stated by the seller

## Seller Notes
${extras || '  (none provided)'}

## Tone
${tone}

## Platform Strategy
${p.instructions}

## Output Format
Write all text content in ${language}.
${p.schema}

Return ONLY the JSON object. No markdown, no commentary, no explanation outside JSON.`
}
