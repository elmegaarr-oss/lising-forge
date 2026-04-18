// ─── Tone guides ──────────────────────────────────────────────────────────────

const TONE_GUIDE: Record<string, string> = {
  professional: 'authoritative, precise, trust-building tone. Focus on specs, reliability, proven results.',
  casual:       'friendly, conversational tone. Use "you", contractions, relatable everyday language.',
  luxury:       'premium, aspirational tone. Evoke exclusivity, craftsmanship, elevated lifestyle. No price-talk, only value.',
  playful:      'energetic, enthusiastic tone. Use vivid imagery, enthusiasm, sensory words, memorable phrasing.',
}

// ─── Platform temperatures ────────────────────────────────────────────────────
// Amazon/eBay SEO → precision → lower temp. Etsy/General creative → higher temp.

const PLATFORM_TEMPERATURE: Record<string, number> = {
  amazon:      0.60,
  ebay:        0.65,
  wildberries: 0.65,
  shopify:     0.75,
  general:     0.75,
  etsy:        0.85,
}

export function getPlatformTemperature(platform: string): number {
  return PLATFORM_TEMPERATURE[platform] ?? 0.75
}

// ─── Category-aware strategies ────────────────────────────────────────────────
// Injected when category is detected. Adds field-specific rules on top of
// the platform strategy. ~80 tokens each, big quality lift for category-specific listings.

const CATEGORY_STRATEGIES: Record<string, string> = {
  electronics: `ELECTRONICS — CATEGORY-SPECIFIC RULES:
- Compatibility first: list exact devices/OS/protocols this works with (model numbers if known)
- Specs are trust signals: wattage, speed, capacity, dimensions, protocol version (USB-C 3.2 Gen 2 beats "fast USB")
- Address the #1 fear: "will it actually work with my device?" — answer it explicitly
- Certifications (CE, FCC, RoHS, MFi, UL) are purchase unlockers, not footnotes — put them in bullets
- Warranty is a price-war differentiator — mention it specifically (24-month > "warranty included")`,

  clothing: `APPAREL — CATEGORY-SPECIFIC RULES:
- Size/fit context is the #1 purchase blocker: describe fit style (relaxed/fitted/oversized), note what size model wears and their measurements if available
- Fabric feel converts: weight in gsm, texture description (brushed, ribbed, peached), stretch percentage
- Care instructions belong in the listing — buyers fear shrinkage, color bleed; pre-empt it
- Occasion versatility expands audience: "office → weekend → evening" opens 3 segments at once
- Returns are the silent objection: acknowledge sizing uncertainty and direct to size chart explicitly`,

  food: `FOOD & GROCERY — CATEGORY-SPECIFIC RULES:
- Lead with taste/experience before ingredients — buyers want to imagine consuming the product
- Dietary flags are search and filter gold: Vegan, Gluten-Free, Keto, Organic, Non-GMO, Kosher, Halal — list every applicable one
- Origin story = premium perception: region/country, producer name, production method (cold-pressed, stone-ground, small-batch)
- Serving suggestions and pairings expand perceived value and use cases
- Shelf life and storage instructions reduce the "will it arrive fresh?" objection`,

  tools: `TOOLS & HARDWARE — CATEGORY-SPECIFIC RULES:
- Compatibility is purchase decision #1: exact fit specs — screw sizes, pipe diameters, chuck size, battery platform compatibility
- Materials and build grade are the core differentiator: alloy grade, hardness rating, coating type, load/torque capacity with actual numbers
- Safety certifications (CE, UL, ANSI, GS) are non-negotiable for commercial/professional buyers
- Include precise dimensions and weight — buyers need to verify it fits their application or tool bag
- Warranty length signals durability conviction — specific beats vague ("5-year warranty" > "quality guaranteed")`,

  beauty: `BEAUTY & PERSONAL CARE — CATEGORY-SPECIFIC RULES:
- Skin/hair type targeting in the first sentence: oily/dry/combination, fine/thick/curly — buyers self-select immediately
- Hero ingredients with mechanism: not just "contains retinol" but "0.3% encapsulated retinol for overnight cell renewal without irritation"
- Dermatologist/allergy/patch tested claims are purchase unlockers for sensitive-skin buyers
- Sensory detail drives impulse purchase: scent profile (warm amber + white musk), texture (weightless gel-cream), finish (lit-from-within glow)
- Routine placement: where does it fit in AM/PM routine? Buyers want to know`,

  toys: `TOYS & KIDS — CATEGORY-SPECIFIC RULES:
- Age range is filter #1 — put it in title AND first bullet with developmental stage context (not just "3+" but "ages 3-7, early STEM builders")
- Safety certifications are non-negotiable: ASTM F963, EN71, CPSC compliance; BPA-free, non-toxic materials — address before any feature
- Educational/developmental outcomes sell to parents: fine motor, spatial reasoning, creativity, STEM skills — name the skill, not just the activity
- Gift-occasion framing in tags/keywords: "birthday gift 5 year old boy", "Christmas gift toddler girl" — parents search this way
- Assembly time and adult supervision requirements manage expectations and reduce returns`,

  home: `HOME & GARDEN — CATEGORY-SPECIFIC RULES:
- Exact dimensions are the #1 purchase driver: L × W × H in both imperial and metric; weight capacity if furniture/storage
- Material and maintenance answer "how long will it last and how much work is it?": solid wood vs. MDF, powder-coat vs. paint, UV-rated for outdoor
- Style aesthetic compatibility: mid-century modern, Scandinavian minimal, industrial — helps buyer visualize in their space
- Assembly: number of pieces, time estimate, tools required, note if instructions are included
- Capacity/coverage specificity: sq ft of coverage, gallons per planting bag, number of people seated`,
}

const CATEGORY_KEYWORDS: Array<[RegExp, string]> = [
  [/electron|phone|laptop|cable|charger|usb|battery|camera|speaker|headphone|earbud|tablet|smartwatch|monitor|keyboard|mouse|router|hub|adapter/i, 'electronics'],
  [/cloth|shirt|dress|pants|jeans|jacket|coat|shoe|sneaker|boot|sock|hat|cap|hoodie|skirt|blouse|sweater|legging|apparel|wear|fashion/i, 'clothing'],
  [/food|snack|drink|coffee|tea|chocolate|sauce|oil|vinegar|spice|herb|supplement|vitamin|protein|bar|cookie|candy|jam|honey|flour|pasta|rice/i, 'food'],
  [/tool|drill|saw|wrench|hammer|screwdriver|plier|hardware|fastener|bolt|nut|screw|pipe|valve|sander|grinder|level|tape measure/i, 'tools'],
  [/beauty|skin|face|hair|lipstick|mascara|foundation|serum|cream|lotion|shampoo|conditioner|perfume|cologne|makeup|cosmetic|moisturizer|toner/i, 'beauty'],
  [/toy|game|puzzle|lego|doll|action figure|board game|kids|children|baby|infant|toddler|educational|playset|building block/i, 'toys'],
  [/furniture|chair|desk|table|sofa|bed|lamp|rug|curtain|shelf|storage|garden|plant|pot|outdoor|pillow|cushion|vase|frame|decor/i, 'home'],
]

function detectCategory(input: Record<string, string>): string | null {
  const text = `${input.category ?? ''} ${input.product_name ?? ''}`.toLowerCase()
  for (const [pattern, category] of CATEGORY_KEYWORDS) {
    if (pattern.test(text)) return category
  }
  return null
}

// ─── Few-shot quality examples ────────────────────────────────────────────────
// Compact reference examples per platform — show the PATTERN, not a full listing.
// ~120-200 tokens each. Proven to shift output quality from "good" to "excellent".

const FEW_SHOT_EXAMPLES: Record<string, string> = {
  amazon: `## QUALITY REFERENCE — Amazon (study the pattern, write your own)
PRODUCT: 65W GaN USB-C 4-port charger
GOOD TITLE:  "Anker 65W 4-Port USB-C Charging Station | GaN Fast Charger | MacBook Air/Pro, iPhone 15, iPad Pro, Galaxy S24"
GOOD BULLET: "POWERS 4 DEVICES SIMULTANEOUSLY — 65W output splits via PowerIQ 4.0: MacBook Air charges at full 45W even while 3 phones top up at once; zero throttling under full load"
WEAK BULLET: "High quality fast charger that can charge multiple devices at the same time"
PATTERN: ALL CAPS LABEL (2-3 words) → specific number or mechanism → implicit objection resolved in same sentence.`,

  etsy: `## QUALITY REFERENCE — Etsy (study the emotional feel)
PRODUCT: Hand-poured lavender soy candle, 8oz, cotton wick
GOOD FIRST LINE: "Close your eyes, breathe deep — this hand-poured lavender candle fills a room in under 3 minutes and burns clean for 55+ hours without a trace of soot."
GOOD TITLE: "Lavender Soy Candle | Hand-Poured 8oz | Clean Cotton Wick | Aromatherapy Gift for Her | Relaxation Candle"
WEAK TITLE: "Scented Candle Lavender Soy Hand Poured Natural Gift"
PATTERN: First line = sensory + emotional + specific number. Title = what it IS + material + occasion/recipient + use case. Reads like a human wrote it.`,

  shopify: `## QUALITY REFERENCE — Shopify (conversion-first)
PRODUCT: Bamboo cutting board, 18×12 inch, juice groove, handle
GOOD SHORT DESC: "The last cutting board you'll replace. This 18×12" end-grain bamboo self-heals surface scratches with use, protects knife edges 3× longer than plastic, and channels every drip through a deep juice groove — built for cooks who take their kitchen seriously."
WEAK SHORT DESC: "Great bamboo cutting board for your kitchen. High quality material."
PATTERN: Hook = bold transformation claim → specific proof with number → who it's for. No vague adjectives.`,

  ebay: `## QUALITY REFERENCE — eBay (keyword density + factual trust)
PRODUCT: Dyson V11 Absolute, refurbished, tested, all accessories
GOOD TITLE: "Dyson V11 Absolute Cordless Vacuum | Refurbished | Tested Working | All Accessories | 90-Day Warranty"
WEAK TITLE: "Dyson Vacuum Cleaner V11 Good Condition Used"
PATTERN: Brand + Model (exact) + Condition + Trust Signal + What's Included. Every word is a search term or a trust builder. Zero adjectives like "great" or "nice".`,

  wildberries: `## ЭТАЛОН КАЧЕСТВА — Wildberries
ТОВАР: Городской рюкзак 30л, водонепроницаемый, USB-порт
ХОРОШЕЕ НАЗВАНИЕ: "Рюкзак городской мужской 30л для ноутбука 15.6 водонепроницаемый с USB-портом чёрный"
ХОРОШИЙ СТАРТ ОПИСАНИЯ: "Рюкзак, который не подведёт ни в дождь, ни в час пик. Водоотталкивающий нейлон 600D защищает ноутбук, а встроенный USB выносит зарядку телефона на лямку — никаких поисков кармана в метро."
СЛАБЫЙ ВАРИАНТ: "Качественный рюкзак для всех ваших нужд, идеально подходит для работы и учёбы."
ПАТТЕРН: Название = поисковый запрос покупателя (как он реально ищет). Первое предложение = конкретная ситуация + конкретная функция.`,

  general: `## QUALITY REFERENCE — Universal standard
GOOD OPENER: [Painful before state] → [product mechanism] → [specific outcome] → [who it's for]
GOOD FEATURE: Lead with the outcome (not the feature) → add one proof point with a number or material → close with who benefits or what objection it resolves
NEVER: "High quality product that is perfect for all your needs. Amazing value!"
ALWAYS: Something a competitor listing of the same product COULD NOT COPY because it's too specific.`,
}

// ─── Forbidden phrases ────────────────────────────────────────────────────────

const FORBIDDEN_PHRASES = `
FORBIDDEN — never use these overused, vague, trust-destroying phrases:
- "high quality" / "premium quality" / "top quality" (replace with specific material, grade, or test result)
- "best in class" / "industry-leading" / "state of the art" (replace with concrete proof or metric)
- "amazing" / "incredible" / "awesome" / "fantastic" (use specific sensory or outcome language instead)
- "perfect for" used without specificity (say WHO and WHAT situation exactly)
- "you won't be disappointed" / "100% satisfaction" (hollow — replace with guarantee specifics)
- "great value" / "affordable" (let the price speak; describe value in terms of outcomes)
- Generic filler openers like "Introducing..." / "Welcome to..." / "Are you looking for..."
`

// ─── Buyer psychology ─────────────────────────────────────────────────────────

const BUYER_PSYCHOLOGY = `
BUYER PSYCHOLOGY — apply these principles:
1. JTBD (Job-To-Be-Done): Every buyer hires a product to do a specific job in their life. Identify and name that job in your writing.
2. Before/After contrast: Show the painful before state, then the relief/outcome the product delivers.
3. Specificity builds trust: "Holds 15kg" beats "sturdy". "Charges in 45 min" beats "fast charging". Replace every vague adjective with a number, material, or test result.
4. Objection pre-emption: The top 3 buyer objections for any product are quality/durability, compatibility/fit, and value. Address at least 2 of them.
5. Social proof signals: Reference who this is designed for, and imply it's the choice of informed, discerning buyers — without being arrogant.
6. Loss aversion: Where natural, mention what the buyer AVOIDS or SAVES (time, money, frustration, embarrassment) not just what they gain.
`

// ─── Competitive angle ────────────────────────────────────────────────────────

const COMPETITIVE_ANGLE = `
COMPETITIVE DIFFERENTIATION:
- Write as if 10 competitors sell this exact product. Your listing must answer "why THIS one?"
- Find the angle that makes this product the obvious choice for a specific buyer segment
- Do NOT list features competitors also have — lead with what makes THIS product distinctly better or different
- If no differentiator is provided, create a positioning angle from the product's strongest feature combination
`

// ─── Platform configs ─────────────────────────────────────────────────────────

const PLATFORMS: Record<string, { name: string; instructions: string; schema: string }> = {
  amazon: {
    name: 'Amazon',
    instructions: `Amazon A9 algorithm ranks by keyword relevance AND conversion rate — a listing that converts 2% better ranks higher.
Title: front-load the highest-volume search keyword. Format: Brand + Product Type + Key Feature + Size/Variant. Max 200 chars. No ALL CAPS words, no promotional language ("best", "sale", "#1").
Bullets (exactly 5): MANDATORY structure — start each with a 2-3 word ALL CAPS benefit label, then one specific proof point with a number or measurable outcome, then briefly address an implicit objection or use case. Each bullet = 1 benefit + 1 proof + 1 reassurance. 15-25 words each.
Description: reinforce top 3 benefits, tell the product story (not a spec list), pre-empt the #1 return reason, include secondary long-tail keywords naturally, mention certifications/package contents if provided.
Search terms: backend keywords — synonyms, alternate spellings, misspellings, related use cases, complementary products. Max 250 chars space-separated. Zero repeats from title.
Title variants: 2 alternatives — one feature-led, one use-case/outcome-led. Same 200-char limit.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"bullets":["...","...","...","...","..."],"description":"...","search_terms":"..."}
title ≤200 chars | title_variants: exactly 2 strings ≤200 chars | bullets: exactly 5 items 15-25 words each | description 400-550 words | search_terms ≤250 chars`
  },

  shopify: {
    name: 'Shopify',
    instructions: `Shopify product pages must convert browsers to buyers AND rank on Google. Every word competes for attention.
Title: SEO-optimized, primary keyword near start, sounds human. No keyword stuffing. Under 80 chars.
Short description (2-3 sentences, shown above the fold): open with the outcome or transformation, not the feature. Hook the buyer's desire or solve their pain in the first sentence.
Description: conversion-focused structure — (1) lead with the desired outcome or transformation, (2) main features as benefit statements with proof, (3) who it's for + ideal use case, (4) what makes it different from alternatives, (5) what's in the box, (6) trust signal (materials/certifications/guarantee). Short paragraphs, no walls of text.
Meta description: Google SERP snippet — include primary keyword + specific benefit + implicit CTA. Max 155 chars, no truncation.
Tags: cover product type, use case, audience, material, occasion, style, season — used for filtering and internal search.
Title variants: 2 alternative SEO titles testing different keyword angles.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","meta_description":"...","tags":["..."]}
title 60-80 chars | title_variants: 2 strings | short_description 40-80 words | description 350-500 words | meta_description ≤155 chars | tags 8-12 items`
  },

  etsy: {
    name: 'Etsy',
    instructions: `Etsy buyers are looking for unique, handmade, personalized, or vintage items — they shop with emotion, not logic.
Title: front-load the most searchable phrase buyers actually type. Include: what it IS + material + occasion/recipient/use. Must read naturally, not like a keyword list.
Description: the FIRST LINE is shown in search previews — make it irresistible (sensory detail, emotional outcome, or unique detail). Then: maker story or craft detail, sensory description (texture, weight, smell, look), customization options, care/use instructions, what's included, shipping note. Write like you're describing it to a friend.
Tags: Etsy's #1 ranking factor — use all 13 wisely. Think like a buyer in 3 different emotional states: gift-giver, self-treat buyer, décor enthusiast. Mix product type + material + occasion + style + recipient + color + era/aesthetic.
Materials: exact materials used — affects Etsy's material-based search and buyer filters.
Title variants: 2 alternatives — one for gift-givers ("for her birthday"), one for self-buyers ("I want this for my home").`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","tags":["..."],"materials":["..."]}
title ≤140 chars | title_variants: 2 strings ≤140 chars | description 300-450 words | tags: exactly 13 strings (1-3 words each, no duplicates, no plural+singular of same word) | materials 3-6 items`
  },

  ebay: {
    name: 'eBay',
    instructions: `eBay Cassini algorithm weights: item specifics > title keywords > description. Incomplete specifics = invisible listing.
Title: 80 chars of pure search value. Format: Brand + Model + Key Feature + Condition + Form Factor. No filler words, no punctuation waste, no adjectives like "amazing" or "great". Every word must be something a buyer would search.
Item specifics: this is eBay's most important ranking factor — fill it thoroughly. Required: Brand, Model, Condition, Color, Size/Dimensions. Add: MPN, Compatible With, Country of Manufacture, Material, Package Contents, certifications, warranty if applicable. 10-14 key:value pairs minimum.
Description: structured for buyer trust. Section 1: condition details (specific and honest). Section 2: feature list (6-10 bullets, factual, specific). Section 3: compatibility/fit info. Section 4: what's in the box. Section 5: confidence message (return/warranty/authentic). No hype, just facts.
Condition description: 1-3 sentences — specific, honest condition notes that prevent returns and build buyer confidence.
Title variants: 2 alternatives testing different keyword combinations.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"specifics":{"Brand":"...","Condition":"..."},"description":"...","condition_description":"..."}
title ≤80 chars | title_variants: 2 strings ≤80 chars | specifics 10-14 key:value pairs | description 200-350 words | condition_description 1-3 sentences`
  },

  wildberries: {
    name: 'Wildberries',
    instructions: `Wildberries ранжирование: релевантность ключевых слов в названии + описании + заполненность характеристик + конверсия в заказ.
Название: первые 2-3 слова — САМЫЕ частотные поисковые запросы покупателей WB. Формат: [Категория] [Бренд] [Ключевые характеристики + вариация]. Читается естественно, не как список ключей.
Описание: SEO-текст с ОРГАНИЧНЫМ вхождением ключевых слов (не спам). Структура: (1) главная выгода или трансформация, (2) 3-5 фактических преимущества с конкретикой, (3) ситуации использования (кому и когда подходит), (4) материал/состав/технология, (5) уход или инструкция, (6) комплектация если указана, (7) призыв к действию. Обращайся к покупателю на "вы".
Характеристики: WB использует их для фильтров — заполни максимально. Обязательно: Бренд, Страна, Материал, Цвет, Размер, Состояние, Комплектация, Сезон (если применимо), Пол, Возраст (если применимо). 12-16 пар.
Ключевые слова: высокочастотные запросы + среднечастотные + синонимы + разговорные формы + варианты написания + смежные товары + сезонные запросы.
Варианты названия: 2 альтернативных с разными ключевыми словами.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","characteristics":{"key":"value"},"keywords":["..."]}
title ≤100 chars | title_variants: 2 strings ≤100 chars | description 350-500 words | characteristics 12-16 pairs | keywords 20-28 items`
  },

  general: {
    name: 'General',
    instructions: `Write a versatile, high-converting product listing optimized for any e-commerce platform.
Title: lead with the primary keyword + the single most compelling differentiator. Sounds human.
Short description: one powerful paragraph — the "elevator pitch" that answers: what it is, who it's for, and what outcome it delivers. Open with the transformation, not the product.
Description: conversion-optimized structure — (1) outcome/transformation lead, (2) main benefits as proof statements with numbers, (3) who this is designed for, (4) what makes it distinctly better, (5) how to use it / when to use it, (6) what's in the box, (7) CTA. Skimmable paragraphs. Certifications and materials build trust.
Keywords: comprehensive SEO list — product type, features, use cases, audience, occasions, synonyms, long-tail variants.
Title variants: 2 alternatives testing different positioning angles.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","keywords":["..."]}
title 50-100 chars | title_variants: 2 strings | short_description 50-100 words | description 350-500 words | keywords 15-20 items`
  }
}

// ─── Field label map ──────────────────────────────────────────────────────────

const FIELD_LABELS: Record<string, string> = {
  product_name:      'Product Name',
  brand_name:        'Brand',
  category:          'Category',
  key_features:      'Key Features',
  usp:               'Unique Selling Point / Differentiator',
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


// ─── Main prompt builder ──────────────────────────────────────────────────────

export function buildPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p          = PLATFORMS[platform] ?? PLATFORMS.general
  const tone       = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fields     = buildFieldList(input)
  const category   = detectCategory(input)
  const catStrategy = category ? `\n${CATEGORY_STRATEGIES[category]}\n` : ''
  const fewShot    = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  return `You are a world-class e-commerce copywriter specializing in ${p.name} marketplace optimization. Your listings consistently outperform competitors because you combine deep platform algorithm knowledge with buyer psychology mastery.

${fewShot}

## Product Information
${fields || '  (no product details provided — infer from context and write the strongest possible listing)'}

## Tone
${tone}

## Platform Strategy
${p.instructions}
${catStrategy}
${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Quality Bar
- Every sentence must earn its place — ruthlessly cut filler and redundancy
- Replace every vague adjective with a specific number, material, measurement, or outcome
- The listing should make a buyer think "this is exactly what I was looking for" and "this seller knows their product"
- Write in ${language}
- If language is not English, ensure all idioms and phrasing sound native, not translated

## Output Format
${p.schema}

Do not include any text outside the JSON object. Return only the JSON.`
}

// ─── Image prompt ─────────────────────────────────────────────────────────────

export function buildImagePrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p          = PLATFORMS[platform] ?? PLATFORMS.general
  const tone       = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const extras     = buildFieldList(input)
  const fewShot    = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  return `You are a world-class e-commerce copywriter and product analyst specializing in ${p.name}. You can identify any product from a photo and write a listing that outranks and outconverts competitors.

${fewShot}

## Task
Analyze the product image with expert precision. Generate a complete, optimized ${p.name} listing based on what you observe in the image plus any seller notes provided.

## Image Analysis Protocol
1. IDENTIFY: product type, category, brand (visible on packaging/label/product itself), materials, colors, estimated dimensions, visible features, quality tier, target use case
2. INFER: likely target audience, competitive positioning (budget/mid/premium), key purchase drivers for this buyer segment
3. DIFFERENTIATE: identify the 2-3 aspects most compelling to a buyer comparing this to 10 similar products
4. WRITE: a listing that leads with what makes this product the right choice, addresses the obvious objections a buyer would have, and ranks for the terms buyers actually search

## Seller Notes
${extras || '  (none provided — rely entirely on image analysis)'}

## Critical Rules
- Do NOT invent specifications not visible or stated in the notes
- If you cannot confirm a detail, describe what you observe rather than guessing a number
- Brand: if not clearly visible, omit or write "See listing" rather than guessing

## Tone
${tone}

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Quality Bar
- Every sentence must earn its place — cut filler and redundancy
- Replace every vague adjective with a specific number, material, or outcome
- Write in ${language}

## Output Format
${p.schema}

Return ONLY the JSON object. No markdown, no commentary, no explanation outside JSON.`
}

// ─── Auto Mode ────────────────────────────────────────────────────────────────

export function buildAutoPrompt(
  platform: string,
  language: string,
  input: { product: string; notes?: string; tone?: string }
): string {
  const p        = PLATFORMS[platform] ?? PLATFORMS.general
  const tone     = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fewShot  = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general
  const fakeInput = { product_name: input.product }
  const category = detectCategory(fakeInput)
  const catStrategy = category ? `\n${CATEGORY_STRATEGIES[category]}\n` : ''

  return `You are a world-class e-commerce product researcher and copywriter specializing in ${p.name}. You are given only a brief product description and must produce a complete, competition-ready listing entirely from your own expert knowledge of this product category.

${fewShot}

## Product Input
"${input.product.trim()}"
${input.notes ? `\nAdditional seller notes: "${input.notes.trim()}"` : ''}

## Your Task
1. IDENTIFY: Determine the exact product type, subcategory, primary use case, and competitive tier (budget / mid / premium) based on the input.
2. RESEARCH: Using your training knowledge of this product category, identify the 5-8 most important features buyers care about, the typical specs/materials, the main target audience segments, and the most common purchase objections.
3. DIFFERENTIATE: Craft a positioning angle that would make this listing stand out against generic competitors in this category.
4. WRITE: Generate a complete, fully-optimized ${p.name} listing that would rank high and convert well.

## Critical Rules
- Only include features and specifications that are TYPICAL and REALISTIC for this product type — do NOT invent specific brand claims or unique patented technologies you cannot verify
- If you use specific numbers (dimensions, weights, capacity), ensure they are industry-standard typical values for this product type, not fabricated
- Focus on BENEFITS and OUTCOMES, not generic feature lists
- Position this as the obvious choice for the most likely buyer of this product

## Tone
${tone}

## Platform Strategy
${p.instructions}
${catStrategy}
${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Quality Bar
- Write as if a professional copywriter spent 2 hours researching this product category
- Every claim must be realistic and verifiable for this product type
- Write in ${language}

## Output Format
${p.schema}

Return ONLY the JSON object. No markdown, no commentary, no caveats outside the JSON.`
}

// ─── Optimizer Mode ───────────────────────────────────────────────────────────


// ─── Optimizer Mode ───────────────────────────────────────────────────────────
// Returns: audit report + fully rewritten listing
// Schema includes: audit (score_before, issues, strengths) + full platform listing

export function buildOptimizePrompt(
  platform: string,
  language: string,
  existingListing: string,
  tone?: string
): string {
  const p       = PLATFORMS[platform] ?? PLATFORMS.general
  const t       = TONE_GUIDE[tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fewShot = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  const platformSchema = p.schema
    .replace(/Return ONLY valid JSON.*?\n/, '')
    .replace(/^.*?{/, '{')
    .split('\n')[0]

  return `You are a world-class e-commerce listing auditor and optimizer specializing in ${p.name}. You analyze listings with the eye of a professional consultant and produce a full audit report PLUS a completely rewritten, optimized version.

${fewShot}

## Existing Listing to Optimize
\`\`\`
${existingListing.slice(0, 4000)}
\`\`\`

## Your Task — Two Parts

### PART 1 — AUDIT
Score the existing listing on these 6 dimensions (0-100 each), then calculate overall score:
- **Title quality**: keyword placement, length, structure, no forbidden words
- **Bullet/content depth**: specificity, numbers, benefit vs feature ratio
- **Language quality**: no vague phrases, buyer psychology, clarity
- **SEO coverage**: keyword density, long-tail coverage, search intent match
- **Trust signals**: certifications, specs, materials, warranty, social proof
- **Completeness**: all required sections filled, descriptions long enough

For each issue found, write a SHORT specific action: "Replace 'high quality' with specific material name" not "improve language".

### PART 2 — REWRITTEN LISTING
Apply ALL audit findings. Rules:
- Keep every accurate fact from original — do NOT invent specs or claims
- Fill in all platform-required sections fully
- Description minimum 300 words — no short descriptions
- Every bullet 15-25 words with ALL CAPS label + specific proof + objection resolved
- Write in ${language}

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${FORBIDDEN_PHRASES}

## Tone
${t}

## Output Format — STRICT JSON
Return ONLY valid JSON matching this exact structure:
{
  "audit": {
    "score_before": <number 0-100>,
    "score_after": <number 0-100, your rewrite should be 75+>,
    "grade_before": <"A"|"B"|"C"|"D"|"F">,
    "grade_after": <"A"|"B"|"C"|"D"|"F">,
    "issues": [<string — each a specific actionable finding, 5-8 items>],
    "strengths": [<string — what was already good, 2-4 items>],
    "top_improvement": <string — the single highest-impact change you made>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5 for amazon/ebay/wb>, or omit if platform doesn't use bullets],
  "description": <string — minimum 300 words>,
  "search_terms": <string — for amazon/ebay>,
  "short_description": <string — for shopify/general>,
  "meta_description": <string — for shopify>,
  "tags": [<strings> — for shopify/etsy/general],
  "materials": [<strings> — for etsy],
  "specifics": {<key:value pairs> — for ebay},
  "characteristics": {<key:value pairs> — for wildberries},
  "keywords": [<strings> — for wildberries/general],
  "condition_description": <string — for ebay>
}
Include only the fields relevant to ${p.name}. The "audit" object is ALWAYS required.
Return only the JSON. No markdown, no text outside JSON.`
}

// ─── Review Analyzer ──────────────────────────────────────────────────────────
// Returns: sentiment analysis + voice of customer + improved listing

export function buildReviewAnalyzePrompt(
  platform: string,
  language: string,
  reviews: string,
  existingListing?: string,
  tone?: string
): string {
  const p       = PLATFORMS[platform] ?? PLATFORMS.general
  const t       = TONE_GUIDE[tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fewShot = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  return `You are a conversion rate expert, buyer psychology analyst, and e-commerce copywriter specializing in ${p.name}. You mine customer reviews for gold — finding the exact language, fears, and desires that make listings convert — and rewrite listings based on real buyer voice.

${fewShot}

## Customer Reviews
\`\`\`
${reviews.slice(0, 5000)}
\`\`\`

${existingListing ? `## Existing Listing to Improve\n\`\`\`\n${existingListing.slice(0, 2000)}\n\`\`\`` : '## Task\nWrite a complete new listing for this product using insights from the reviews.'}

## Your Task — Two Parts

### PART 1 — REVIEW ANALYSIS
Extract everything a smart seller would want to know:
- Sentiment split (% positive / neutral / negative) based on review tone
- Top complaints with frequency: "Packaging damaged (8 mentions)" — be specific
- Top praises with frequency: "Battery life exceeded expectations (12 mentions)"
- Pre-purchase fears buyers express: what they were worried about before buying
- Exact buyer phrases to mirror in the listing (3-5 real phrases from the reviews)
- Who is buying: demographics, use cases, gifting patterns you can identify
- The #1 return/complaint reason — what to address first in the listing

### PART 2 — IMPROVED LISTING
Write a listing that:
- Opens by naming the exact pain or desire that drives buyers to this product
- Mirrors buyer language from the reviews (not marketing-speak)
- Turns every top complaint into a reassurance or feature highlight
- Leads with the most-praised feature as the primary benefit
- Makes the ideal buyer think "this was written for exactly my situation"
- Minimum 300 words in description
- Write in ${language}

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${FORBIDDEN_PHRASES}

## Tone
${t}

## Output Format — STRICT JSON
Return ONLY valid JSON:
{
  "analysis": {
    "sentiment": {"positive": <number 0-100>, "neutral": <number 0-100>, "negative": <number 0-100>},
    "top_complaints": [<string with frequency, 3-5 items>],
    "top_praises": [<string with frequency, 3-5 items>],
    "buyer_fears": [<string — pre-purchase concerns, 2-4 items>],
    "buyer_language": [<exact short phrase from reviews, 3-5 items>],
    "who_is_buying": <string — 1-2 sentences describing buyer demographics and use cases>,
    "top_return_reason": <string — #1 thing causing dissatisfaction or returns>,
    "key_insight": <string — the single most valuable finding from this review set>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5>],
  "description": <string — minimum 300 words>,
  "search_terms": <string>,
  "short_description": <string — for shopify/general>,
  "meta_description": <string — for shopify>,
  "tags": [<strings>],
  "materials": [<strings>],
  "specifics": {<key:value>},
  "characteristics": {<key:value>},
  "keywords": [<strings>],
  "condition_description": <string>
}
Include only fields relevant to ${p.name}. "analysis" is ALWAYS required.
Return only the JSON. No text outside JSON.`
}

// ─── Competitor Mode ──────────────────────────────────────────────────────────
// Returns: competitor weaknesses + positioning strategy + superior counter-listing

export function buildCompetitorPrompt(
  platform: string,
  language: string,
  competitorListing: string,
  yourProduct?: string,
  tone?: string
): string {
  const p       = PLATFORMS[platform] ?? PLATFORMS.general
  const t       = TONE_GUIDE[tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fewShot = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  return `You are a world-class competitive positioning strategist and e-commerce copywriter specializing in ${p.name}. You reverse-engineer competitor listings to expose their weaknesses and build a definitively superior counter-positioned listing.

${fewShot}

## Competitor Listing to Analyze
\`\`\`
${competitorListing.slice(0, 4000)}
\`\`\`

${yourProduct ? `## Your Product Details\n${yourProduct.slice(0, 1000)}` : '## Your Product\nYou are selling a comparable product in the same category. Use the competitive gap analysis to write the ideal counter-listing.'}

## Your Task — Two Parts

### PART 1 — COMPETITOR ANALYSIS
Analyze their listing like a strategist:
- Their positioning angle: what story are they telling, what buyer are they targeting?
- Their 4-6 specific weaknesses: vague claims, thin bullets, missing keywords, unaddressed objections, poor title structure, missing sections
- Buyer segments they are IGNORING or serving poorly
- Keyword gaps: important search terms missing from their title/bullets
- Their trust signals score: certifications, specs, warranty — what's missing?
- Their conversion risks: what would make a buyer hesitate or click away?

### PART 2 — YOUR COUNTER-LISTING
Write a listing that is demonstrably superior:
- Position against their weaknesses — lead with what they ignored
- Target the buyer segment they are underserving
- Fill every keyword gap they left open
- Use specific numbers where they used vague language
- Address every objection they left unanswered
- Minimum 300 words in description
- Write in ${language}
- Never mention the competitor by name

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Tone
${t}

## Output Format — STRICT JSON
Return ONLY valid JSON:
{
  "competitor_analysis": {
    "their_positioning": <string — 1-2 sentences: what angle/audience they target>,
    "weaknesses": [<string — specific, actionable finding, 4-6 items>],
    "ignored_segments": [<string — buyer types they are missing, 2-3 items>],
    "keyword_gaps": [<string — important terms missing from their listing, 3-6 items>],
    "conversion_risks": [<string — things that would make buyers hesitate, 2-4 items>],
    "your_angle": <string — your counter-positioning in one punchy sentence>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5>],
  "description": <string — minimum 300 words>,
  "search_terms": <string>,
  "short_description": <string>,
  "meta_description": <string>,
  "tags": [<strings>],
  "materials": [<strings>],
  "specifics": {<key:value>},
  "characteristics": {<key:value>},
  "keywords": [<strings>],
  "condition_description": <string>
}
Include only fields relevant to ${p.name}. "competitor_analysis" is ALWAYS required.
Return only the JSON. No text outside JSON.`
}
