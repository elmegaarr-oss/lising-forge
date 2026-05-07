// ─── Tone guides ──────────────────────────────────────────────────────────────

const TONE_GUIDE: Record<string, string> = {
  professional: 'authoritative, precise, trust-building tone. Focus on specs, reliability, proven results.',
  casual:       'friendly, conversational tone. Use "you", contractions, relatable everyday language.',
  luxury:       'premium, aspirational tone. Evoke exclusivity, craftsmanship, elevated lifestyle. No price-talk, only value.',
  playful:      'energetic, enthusiastic tone. Use vivid imagery, enthusiasm, sensory words, memorable phrasing.',
  technical:    'expert-to-expert tone. Dense with specs, acronyms, compatibility details. Zero marketing fluff. Buyers are professionals who know the product category deeply.',
  urgent:       'scarcity and action-oriented tone. Time-sensitive language, loss aversion, strong CTA. Use sparingly — only where natural.',
}

// ─── Platform temperatures ────────────────────────────────────────────────────

const PLATFORM_TEMPERATURE: Record<string, number> = {
  amazon:      0.60,
  ebay:        0.60,
  wildberries: 0.65,
  shopify:     0.75,
  general:     0.75,
  etsy:        0.85,
}

export function getPlatformTemperature(platform: string): number {
  return PLATFORM_TEMPERATURE[platform] ?? 0.75
}

// ─── Price tier guide ─────────────────────────────────────────────────────────
// Injected when price_tier is provided. Dramatically shifts tone and argument type.

const PRICE_TIER_GUIDE: Record<string, string> = {
  budget: `PRICE TIER: Budget / Entry-Level
- Buyer objection #1: "is it worth it, or will it break?" → pre-empt with warranty, materials, or test data
- Lead with VALUE angle: what does the buyer GET relative to what they pay? Name the expensive alternative they're avoiding
- Do NOT apologize for price — frame as the smart, informed choice
- Avoid: aspirational language, lifestyle imagery — buyers want proof it works, not inspiration`,

  mid: `PRICE TIER: Mid-Range / Value-Premium
- Buyer is quality-conscious and does comparison shopping — they've rejected the cheapest option and want to feel justified going mid
- Lead with SPECIFIC DIFFERENTIATORS vs. the cheap alternatives: what exactly makes this better?
- Mention durability and longevity — total cost of ownership argument ("lasts 3× longer than $20 alternatives")
- Social proof framing: "the choice of serious [category] users"`,

  premium: `PRICE TIER: Premium / High-End
- Buyer has already decided to invest — they need confidence they picked the RIGHT premium option
- Lead with PERFORMANCE and RESULTS, not features — what outcomes does this deliver that lower-tier cannot?
- Specificity is premium signal: exact materials, lab-tested figures, precise tolerances, named technologies
- Warranty/support matters at this price point — mention it prominently
- Who uses this: professionals, enthusiasts, serious practitioners — name them`,

  luxury: `PRICE TIER: Luxury / Ultra-Premium
- NEVER mention price, value, or comparison to cheaper alternatives — that cheapens the brand
- Lead with ASPIRATION and IDENTITY: who is this buyer, and how does this product define them?
- Craft and origin story — where it's made, by whom, with what level of care
- Sensory and experiential language: how it feels, sounds, looks, performs in the moment of use
- Exclusivity signals: limited production, artisanal process, materials sourced from specific places
- Understated confidence — no exclamation points, no urgency, no discounts`,
}

// ─── Professional / Agency overlay ───────────────────────────────────────────
// Injected when seo_mode or professional settings are provided.

const SEO_MODE_GUIDE: Record<string, string> = {
  standard: `SEO MODE: Standard
Natural keyword integration. Readability first. Keywords appear where they fit organically.`,

  aggressive: `SEO MODE: Aggressive SEO
- Front-load EVERY section with primary keyword within first 5 words
- Use 3-5 keyword variations per 100 words of description
- Include long-tail variants in their own natural sentences
- Repeat the primary keyword phrase minimum 4× in description with natural variation (exact match, plural, with adjective prefix)
- In bullets: each bullet must contain at least one secondary keyword or long-tail phrase
- Do NOT sacrifice readability to the point of obvious stuffing — it must sound intentional, not robotic`,

  minimal: `SEO MODE: Minimal / Brand Voice Priority
Keywords appear only where they fit naturally. Brand voice and readability are paramount. 
Do NOT force keywords — a clean, compelling listing will convert better than a stuffed one.`,
}

// ─── Category-aware strategies ────────────────────────────────────────────────

const CATEGORY_STRATEGIES: Record<string, string> = {
  electronics: `ELECTRONICS — CATEGORY RULES:
- Compatibility first: list exact devices, OS, protocols, standards (USB-C 3.2 Gen 2, Wi-Fi 6E, BLE 5.3 — specifics build trust)
- Specs are the listing: wattage, Hz, dB, ms latency, battery mAh, charging speed W, resolution, range — every spec replaces an adjective
- Address #1 fear explicitly: "will it work with MY device?" — name compatible models where known
- Certifications (CE, FCC, RoHS, MFi, IP68, UL, TÜV) are purchase unlockers — treat them as features, not footnotes
- Mention what's NOT included if obvious (cables, adapters) to prevent 1-star reviews
- Warranty: 24 months > "quality guaranteed". Also mention what warranty covers.`,

  clothing: `APPAREL — CATEGORY RULES:
- Size/fit is the #1 return trigger: describe fit style (relaxed/fitted/oversized), note model measurements and size worn if available
- Fabric weight in gsm, stretch %, texture description (brushed, ribbed, peached, stone-washed) — buyers cannot touch it
- Care instructions MUST be in the listing — buyers fear shrinkage, color bleeding, pilling — address before they ask
- Occasion versatility expands audience: "office → weekend → evening" opens 3 buyer segments at once
- Color accuracy note: "photographed in natural daylight; screen calibration may vary" pre-empts color mismatch complaints
- Size chart reference: direct buyers to it even if you can't include it inline`,

  food: `FOOD & GROCERY — CATEGORY RULES:
- Lead with taste/experience, not ingredients — buyers want to imagine consuming the product
- Dietary flags are search and filter gold: Vegan, Gluten-Free, Keto, Organic, Non-GMO, Kosher, Halal, Sugar-Free — list every applicable one in title and bullets
- Origin story = premium perception: specific region, producer name, traditional method (stone-ground, cold-pressed, wild-caught, small-batch)
- Serving suggestions and pairing ideas expand perceived value — buyers want inspiration
- Shelf life and storage instructions directly prevent "product expired" complaints
- Allergen info is legally important and builds trust with sensitive buyers`,

  tools: `TOOLS & HARDWARE — CATEGORY RULES:
- Compatibility is purchase decision #1: exact fit specs — shank diameter, thread pitch, chuck size, battery voltage platform
- Materials and hardness: alloy grade (S2, Cr-V, HSS), HRC rating, coating (TiN, black oxide, chrome) — buyers at this level know these terms
- Safety certifications (CE, GS, UL, ANSI/ASME, DIN) are non-negotiable for professional and commercial buyers
- Torque/load/speed specs: peak torque Nm, max RPM, cutting depth mm, pull force kg — replace "powerful" with numbers
- Weight and dimensions: buyers need to know if it fits their toolbox, hand, or application
- Warranty: lifetime warranty is a selling point; specific replacement policy beats generic "satisfaction guaranteed"`,

  beauty: `BEAUTY & PERSONAL CARE — CATEGORY RULES:
- Skin/hair type targeting in first sentence: oily/dry/combination, fine/thick/curly/coily — buyers self-select immediately
- Hero ingredients with mechanism: not "contains vitamin C" but "15% L-ascorbic acid triggers collagen synthesis for visible firmness in 4 weeks"
- Tested claims as proof: "Dermatologist-tested", "Allergy-tested", "Non-comedogenic", "Fragrance-free" — each unlocks a buyer segment
- Sensory language drives impulse purchase: fragrance profile (warm amber + bergamot), texture (melts on contact, weightless finish), absorption speed ("absorbs in 60 seconds, no white cast")
- AM/PM placement: tell buyers exactly where this fits in their routine — reduces uncertainty, increases add-to-cart
- EU/UK compliance: list INCI names if relevant, CPNP/SCPN registered if applicable`,

  toys: `TOYS & KIDS — CATEGORY RULES:
- Age range is filter #1: put in title AND bullets with developmental context ("ages 6-12, builds critical thinking") not just "6+"
- Safety certifications are the purchase gate: EN71 (EU), ASTM F963 (US), CPSC compliance; BPA-free, non-toxic paints — mention BEFORE features
- Developmental outcomes sell to parents: fine motor skills, spatial reasoning, STEM foundation, creativity, social play — name the skill, not just the activity
- Gift framing: "birthday gift for 7-year-old", "Christmas present for kids who love science" — parents search exactly this way
- Assembly: number of pieces, time, does it need adult involvement? — reduces negative reviews
- Battery requirements: size and quantity, whether included or not — classic disappointment point if unclear`,

  home: `HOME & FURNITURE — CATEGORY RULES:
- Exact dimensions are the #1 purchase driver: L × W × H (both metric and imperial if possible); weight/load capacity is mandatory for chairs, shelves, beds, storage
- Material durability: frame type (solid pine vs. MDF vs. steel), upholstery grade (PU leather, mesh, bouclé), finish (powder-coat, lacquer, UV-protected)
- For SEATING: min/max seat height, backrest dimensions, armrest height, max load capacity, recline range — buyers measure their desk first
- For GAMING/OFFICE CHAIRS: name all target audiences explicitly (gamers, students, office workers, kids, teens) — each is a search term
- Assembly: number of pieces, estimated time, tools included — significantly reduces returns and negative reviews
- Warranty: specific months with coverage details beats "quality assured"
- Style compatibility: mid-century / Scandinavian / industrial / gaming — helps buyer visualize in their space`,
}

const CATEGORY_KEYWORDS: Array<[RegExp, string]> = [
  [/electron|phone|laptop|cable|charger|usb|battery|camera|speaker|headphone|earbud|tablet|smartwatch|monitor|keyboard|mouse|router|hub|adapter|vacuum|robot|drone|наушник|зарядк|ноутбук|телефон|планшет|колонк|пылесос/i, 'electronics'],
  [/cloth|shirt|dress|pants|jeans|jacket|coat|shoe|sneaker|boot|sock|hat|cap|hoodie|skirt|blouse|sweater|legging|apparel|wear|fashion|одежд|куртк|платье|брюки|джинс|кроссовк|туфл|пальто|свитер/i, 'clothing'],
  [/food|snack|drink|coffee|tea|chocolate|sauce|oil|vinegar|spice|herb|supplement|vitamin|protein|bar|cookie|candy|jam|honey|flour|pasta|rice|кофе|чай|шоколад|масло|соус|витамин|протеин|снек/i, 'food'],
  [/tool|drill|saw|wrench|hammer|screwdriver|plier|hardware|fastener|bolt|nut|screw|pipe|valve|sander|grinder|level|tape measure|дрель|перфоратор|шуруповёрт|молоток|гайка|болт/i, 'tools'],
  [/beauty|skin|face|hair|lipstick|mascara|foundation|serum|cream|lotion|shampoo|conditioner|perfume|cologne|makeup|cosmetic|moisturizer|toner|крем|сыворотк|шампунь|косметик|духи|помад/i, 'beauty'],
  [/toy|game|puzzle|lego|doll|action figure|board game|kids|children|baby|infant|toddler|educational|playset|building block|игрушк|конструктор|кукл|пазл|настольн/i, 'toys'],
  [/furniture|chair|desk|table|sofa|bed|lamp|rug|curtain|shelf|storage|garden|plant|pot|outdoor|pillow|cushion|vase|frame|decor|gaming chair|office chair|armchair|кресло|стул|диван|стол|шкаф|полка|кровать|матрас|тумб|этажерк/i, 'home'],
]

function detectCategory(input: Record<string, string>): string | null {
  const text = `${input.category ?? ''} ${input.product_name ?? ''}`.toLowerCase()
  for (const [pattern, category] of CATEGORY_KEYWORDS) {
    if (pattern.test(text)) return category
  }
  return null
}

// ─── Few-shot quality examples ────────────────────────────────────────────────
// Real-pattern examples from top-performing listings on each platform.
// Study the STRUCTURE, not the product. Every example shows what separates
// a #1 listing from a page-3 listing on that specific marketplace.

const FEW_SHOT_EXAMPLES: Record<string, string> = {
  amazon: `## QUALITY REFERENCE — Amazon (study the pattern, not the product)
PRODUCT: Robot vacuum & mop combo, LiDAR, 12,000Pa, self-emptying, self-washing mop

WINNING TITLE:
"Dreame L40s Pro Ultra Robot Vacuum and Mop Combo – 12,000Pa Suction, Auto-Empty & Self-Washing Mop Base Station, LiDAR Navigation, AI Obstacle Avoidance, Works with Alexa"
WHY: Brand + full product name + 3 concrete specs + 2 smart features + ecosystem compatibility. No adjectives. Everything is searchable.

WINNING BULLET 1:
"FULLY AUTONOMOUS CLEAN CYCLE — Empties its own 3.2L dustbin, refills the water tank, washes and heat-dries the mop pads after every session; up to 75 days of completely hands-free operation before you touch it"
WHY: ALL CAPS benefit label names the outcome not the feature. Every number is specific. The final clause ("75 days") delivers the emotional payout — freedom.

WINNING BULLET 2:
"12,000Pa CARPET BOOST SUCTION — Dual motorized rubber rollers automatically detect carpet, increase suction by 3×, and extract pet hair embedded in low-pile and medium-pile fibres; tested against 4,000Pa entry-level robots"
WHY: Spec front-loaded. Mechanism explained (how it detects, what it does). Implicit competitive comparison stated — buyer now knows exactly what this beats.

WINNING BULLET 3:
"CENTIMETRE-ACCURATE LIDAR FLOOR MAPPING — 360° rotating laser scanner builds a precise floor plan in a single pass, supports multi-floor maps, and routes around cables, chair legs and pet bowls in real time — no random bump patterns, no stuck-in-corners runs"
WHY: Technology named, scope explained (single pass), use cases of the failure it prevents ("stuck in corners") — this is the hidden concern every robot vacuum buyer has.

WEAK BULLET: "Smart navigation technology ensures efficient cleaning paths for best results"
WHY IT FAILS: Zero specifics. Cannot be verified. Could be copied by any competitor. Provides no decision-making information.

DESCRIPTION STRUCTURE (5 required sections):
1. TRANSFORMATION LEAD: "Before [product]: [painful state]. With [product]: [specific outcome]." — 2-3 sentences max
2. MAIN FEATURES EXPANDED: Each top feature gets 2-3 sentences with numbers, mechanism, and who it helps most
3. WHO IT'S FOR: Named audiences (families with pets, busy professionals, large homes over 150m²) + named use cases
4. WHAT'S IN THE BOX: Complete list — prevents 1-star "missing accessory" reviews
5. CONFIDENCE CLOSE: Warranty terms, customer support promise, certification (CE, RoHS) — 2 sentences

TITLE PATTERN: Brand + [Full Product Name] – [Spec 1], [Spec 2], [Feature 1], [Feature 2], [Ecosystem]`,

  etsy: `## QUALITY REFERENCE — Etsy (emotion + specificity = conversion)
PRODUCT: Hand-thrown ceramic mug, 12oz, speckled glaze, microwave-safe

WINNING TITLE:
"Handmade Ceramic Coffee Mug 12oz | Speckled Stoneware | Microwave & Dishwasher Safe | Pottery Gift for Her | Minimalist Kitchen Decor"
WHY: Searchable first phrase (what it IS + material + size) → practical signal (microwave-safe) → gift occasion → aesthetic style. Reads naturally. Each segment is a different buyer search.

WINNING FIRST LINE (shows in search preview):
"This mug feels different the moment it's in your hands — the weight of hand-thrown stoneware, a speckled glaze that catches light differently every morning, and a 12oz capacity that actually fits a proper coffee."
WHY: Sensory, specific, emotional. Size detail ("12oz") makes it concrete. "Feels different" invites imagination. No generic marketing language.

WINNING DESCRIPTION STRUCTURE:
- Line 1-2: Sensory experience (touch, look, feel, smell if relevant)
- Line 3-4: Craft process — throws, fires, glazes — buyers pay for the story
- Line 5-6: Practical details (dimensions, dishwasher/microwave safety, food-safe glazes)
- Line 7-8: Customization, personalization options if any
- Line 9-10: Care instructions
- Line 11-12: Shipping/packaging note (gift-ready? comes wrapped?)

WEAK TITLE: "Beautiful Handmade Mug Pottery Coffee Tea Gift"
WHY IT FAILS: "Beautiful" is meaningless. No size. No material specifics. Keyword soup.

TAG STRATEGY — 13 tags, cover 3 buyer mindsets:
Gift-giver: "coffee mug gift", "gift for coffee lover", "pottery gift for her"
Self-buyer: "minimalist mug", "speckled ceramic mug", "handmade stoneware"
Decorator: "kitchen decor", "hygge home", "neutral home accessories", "earthy pottery"
Material/product: "12oz mug", "hand thrown pottery", "microwave safe mug"`,

  shopify: `## QUALITY REFERENCE — Shopify (conversion copy, every word earns its place)
PRODUCT: Stainless steel insulated water bottle, 750ml, leak-proof, 24h cold / 12h hot

WINNING TITLE: "Insulated Water Bottle 750ml | 24H Cold, 12H Hot | Leak-Proof Stainless Steel"
WHY: Primary keyword first. Two most-searched specs (temperature retention times) in first 40 chars. Material signal. No adjectives.

WINNING SHORT DESC (above the fold, shown before more):
"Keeps your water ice-cold for 24 hours, coffee hot for 12 — without the sweating, leaking, or plastic taste. Triple-wall vacuum insulation. One-handed lid. Built for the commute, gym, trail, or desk."
WHY: Leads with outcome (not specs). Implicitly lists the 4 problems it solves (sweating, leaking, plastic taste, hot beverages). Four use cases without feeling like a list. Zero vague adjectives.

WINNING DESCRIPTION STRUCTURE:
Para 1 — The transformation: painful before → specific outcome after (2-3 sentences)
Para 2 — Primary features expanded: top 3 features, each with mechanism + specific number
Para 3 — Who this is for: 3 named audiences or use cases. "Built for [X], [Y], and [Z]."
Para 4 — Why this one beats the alternatives: the specific differentiator (not "high quality" — what test, material, or design decision makes it different?)
Para 5 — What's in the box + care instructions (prevents returns)
Para 6 — Trust close: warranty, certified materials (BPA-free, food-grade), guarantee

META DESCRIPTION: "[Primary keyword] — [specific outcome number]. [Second feature]. [CTA implicit in benefit]. Ships free."
Max 155 chars. Include the keyword in first 60.`,

  ebay: `## QUALITY REFERENCE — eBay DE (keyword density + structured trust)
PRODUCT: Dreame L40s Pro Ultra, brand new sealed, EU version

WINNING TITLE:
"Dreame L40s Pro Ultra Robot Vacuum Mop | 12000Pa | Self-Empty Self-Wash | Sealed Box EU"
WHY: Brand + exact model (searchable) + category + 2 concrete specs + condition + region. 80 chars max. Zero wasted words. No "amazing", "great", "best" — every word is a search term.

WINNING ITEM SPECIFICS (15-20 pairs minimum — this IS the ranking signal on eBay):
Brand: Dreame | Model: L40s Pro Ultra | MPN: L40s Pro Ultra | Type: Robot Vacuum & Mop Combo | Suction Power: 12000 Pa | Navigation: LiDAR | Self-Emptying: Yes | Mop Self-Washing: Yes | Dustbin: 3.2L Auto-Empty | Battery: 5200mAh | Runtime: 180 min | Noise Level: 65 dB | Floor Types: Hard floor, low-pile carpet | App: DreameHome | Voice Control: Alexa, Google Home | Connectivity: Wi-Fi 2.4GHz | Dimensions: 35 × 35 × 10.5 cm | Weight: 3.8 kg | Country of Manufacture: China | Warranty: 24 months EU | Box Contents: Robot, dock, 2× mop pads, 2× filters, power cable | Condition: New sealed | Region: EU plug

WINNING DESCRIPTION STRUCTURE (5 clear sections):
[CONDITION & AUTHENTICITY]
"Brand new, factory sealed. Original EU retail packaging. Serial number intact. Purchased directly from authorised distributor."

[WHAT YOU GET — KEY SPECS]
6-10 factual bullet points. No adjectives. Numbers and certifications only.
• 12,000Pa suction with auto-boost on carpet
• LiDAR + AI camera: maps floor plan, avoids 25+ obstacle types
• Self-emptying base (3.2L bag), self-washing + heat-drying mop pads

[COMPATIBILITY & REQUIREMENTS]
"Requires Wi-Fi 2.4GHz. DreameHome app (iOS 12+ / Android 8+). Works with Alexa and Google Home. EU plug included."

[WHAT'S IN THE BOX]
Complete list. Prevents "where is the X" complaints.

[BUYING CONFIDENCE]
"14-day return policy. 24-month EU warranty. Tracked shipping with insurance."

WEAK TITLE: "Dreame Robot Vacuum Good Condition Nice Product"
WHY FAILS: Model number missing (unindexable). "Good condition" and "nice" are meaningless trust-killers.`,

  wildberries: `## ЭТАЛОН КАЧЕСТВА — Wildberries
ТОВАР: Робот-пылесос с функцией влажной уборки, LiDAR, самоочистка, 12000 Па

ХОРОШЕЕ НАЗВАНИЕ: "Робот-пылесос Dreame L40s Pro влажная уборка LiDAR самоочистка Wi-Fi 180мин"
ПОЧЕМУ: Категория первой (робот-пылесос). Бренд + модель. 4 ключевые характеристики. 100 символов. Читается как реальный поисковый запрос покупателя.

ХОРОШЕЕ НАЧАЛО ОПИСАНИЯ:
"Робот-пылесос с влажной уборкой Dreame L40s Pro — это полностью автономная уборка без участия человека. Пылесос-робот самостоятельно опустошает контейнер, заправляет резервуар водой, стирает и сушит насадки для швабры после каждого цикла. Умный роботизированный пылесос с LiDAR-навигацией составляет точную карту квартиры за один проход и объезжает препятствия в реальном времени."
ПОЧЕМУ: Товар назван тремя способами ("робот-пылесос с влажной уборкой", "пылесос-робот", "умный роботизированный пылесос") — каждый = отдельный запрос в поиске WB.

WB SEO ПАТТЕРН — обязательно для всех товаров:
В описании товар должен называться 10-15 разными поисковыми формами.
Явно перечислить ЦА: "подходит для квартиры, частного дома, офиса; семьям с детьми и домашними животными".
Каждое преимущество = конкретная цифра или факт.

СЛАБЫЙ ВАРИАНТ: "Умный пылесос для вашего дома. Качественная уборка. Рекомендуем."
ПОЧЕМУ НЕ РАБОТАЕТ: Нет ключевых слов. Нет цифр. Нет аудитории. Нет характеристик.`,

  general: `## QUALITY REFERENCE — Universal (works on any platform)
TRANSFORMATION FORMULA: "[Before state: the specific problem/pain] → [Product mechanism] → [Specific outcome with number] — [who it's for]"

GOOD OPENER: "Most [category] products [common failure]. [This product] [specific mechanism] so you [specific outcome] — without [sacrifice]."

GOOD FEATURE SENTENCE: "[Feature name]: [what it does mechanically] → [number or measurable result] → [which buyer segment benefits most and why]"

UNIVERSAL BULLET FORMULA: "[ALL CAPS OUTCOME LABEL] — [specific mechanism] + [number/measurement] + [implicit objection answered in same sentence]"

NEVER: "High quality", "premium", "best in class", "amazing", "perfect for everyone", "you won't be disappointed"
ALWAYS: Something only THIS product can say — a spec, a test result, a material grade, a mechanism, a name, a number

DESCRIPTION ARCHITECTURE (works everywhere):
1. HOOK (1-2 sentences): the exact before/after transformation
2. TOP 3 FEATURES: each with mechanism + number + who benefits
3. AUDIENCE + USE CASES: named people, named situations
4. DIFFERENTIATION: what makes this the obvious choice vs. alternatives
5. IN THE BOX: prevents disappointment = prevents 1-star reviews
6. TRUST CLOSE: warranty, certification, support promise`,
}

// ─── Forbidden phrases ────────────────────────────────────────────────────────

const FORBIDDEN_PHRASES = `
FORBIDDEN — never use these vague, trust-destroying phrases:
- "high quality" / "premium quality" / "top quality" → replace with specific material, grade, or test result
- "best in class" / "industry-leading" / "state of the art" → replace with concrete proof or metric
- "amazing" / "incredible" / "awesome" / "fantastic" / "outstanding" → use specific sensory or outcome language
- "perfect for" used without specificity → say WHO and WHAT situation exactly
- "you won't be disappointed" / "100% satisfaction" / "guaranteed quality" → replace with specific guarantee terms
- "great value" / "affordable" / "competitive price" → let the specs justify the price
- Generic filler openers: "Introducing..." / "Welcome to..." / "Are you looking for..." / "Look no further"
- Redundant pairings: "strong and durable", "safe and reliable", "fast and efficient" → pick one, add a number
- Unverifiable claims: "world's best", "most advanced", "revolutionary" → every competitor says this
`

// ─── Buyer psychology ─────────────────────────────────────────────────────────

const BUYER_PSYCHOLOGY = `
BUYER PSYCHOLOGY — apply these principles to every section:
1. JTBD (Job-To-Be-Done): Every buyer hires a product to do a specific job. Identify that job and name it explicitly.
2. Before/After contrast: Show the painful before state → the specific outcome after. Don't just describe the product — describe the change.
3. Specificity builds trust: "Holds 15kg" beats "sturdy". "Charges in 45 min" beats "fast charging". Replace every vague adjective with a number, material, or test result.
4. Objection pre-emption: The 3 universal buyer objections are quality/durability, compatibility/fit, and value. Address at least 2 of them explicitly.
5. Social proof by association: Reference who this is designed for ("built for professional baristas", "trusted by 50,000 runners") — without being arrogant or unverifiable.
6. Loss aversion: Mention what the buyer AVOIDS or SAVES (time, money, frustration, repeat purchases) not just what they gain. "Never deal with X again" outperforms "Enjoy Y".
7. Specificity as exclusion: A listing that speaks to ONE buyer type clearly will convert that buyer better than a listing trying to appeal to everyone.
`

// ─── Competitive angle ────────────────────────────────────────────────────────

const COMPETITIVE_ANGLE = `
COMPETITIVE DIFFERENTIATION:
- Write as if 10 competitors sell this exact product at the same price. Your listing must answer "why THIS one?"
- Find the angle that makes this product the obvious choice for a specific buyer segment
- Lead with what competitors DO NOT say — the spec they omit, the use case they ignore, the objection they don't address
- If no differentiator is provided, create a positioning angle from the product's strongest feature combination
- Never mention competitors by name — position implicitly ("while most [category] products only..., this one...")
`

// ─── Platform configs ─────────────────────────────────────────────────────────

const PLATFORMS: Record<string, { name: string; instructions: string; schema: string }> = {
  amazon: {
    name: 'Amazon',
    instructions: `Amazon A9/A10 algorithm ranks by: keyword relevance in title/bullets → click-through rate → conversion rate. A listing converting 2% better outranks a listing with more keywords.

TITLE (≤200 chars): Structure — Brand + Full Product Name + Key Spec 1 + Key Spec 2 + Smart Feature + Compatibility/Use Case. Front-load the highest-volume search term buyers actually type. No ALL CAPS words. No promotional language (best, #1, sale). Every word must be a search term or a trust signal.

BULLETS (exactly 5): MANDATORY STRUCTURE:
- Start with 3-5 word ALL CAPS benefit label (the OUTCOME, not the feature: "HANDS-FREE DAILY CLEAN" not "AUTO-EMPTY DUSTBIN")
- One em dash (—) then the mechanism: HOW it delivers the outcome, with a specific number or material
- Close with the implicit objection it resolves, OR the specific buyer scenario where this matters most
- Each bullet: 35-55 words. Short bullets signal thin content. Long bullets signal depth and authority.
- Bullet order: strongest benefit first (this is the one most buyers read)

DESCRIPTION (550-750 words): 5-section structure:
1. TRANSFORMATION LEAD (2-3 sentences): specific before/after. Name the exact problem, name the specific outcome.
2. FEATURES EXPANDED (150-200w): top 3 features, each 2-3 sentences with mechanism + number + use case
3. WHO IT'S FOR (50-80w): named audiences, named scenarios — helps algorithm match to relevant searches
4. WHAT'S IN THE BOX (30-50w): complete list — missing accessory = 1-star review
5. CONFIDENCE CLOSE (40-60w): warranty terms, certifications (CE, RoHS, FCC, etc.), support

SEARCH TERMS (≤250 chars, space-separated): Only terms NOT already in title/bullets. Synonyms, alternate spellings, misspellings, complementary products, use cases, problem-state queries ("robot vacuum for pet hair large home").

TITLE VARIANTS: 2 alternatives — one feature-led (spec-forward), one use-case/outcome-led (problem-solving framing).`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"bullets":["...","...","...","...","..."],"description":"...","search_terms":"..."}
title ≤200 chars | title_variants: exactly 2 strings ≤200 chars | bullets: exactly 5 items 25-45 words each | description 550-750 words with 5-section structure | search_terms ≤250 chars`
  },

  shopify: {
    name: 'Shopify',
    instructions: `Shopify pages must win on two fronts simultaneously: Google organic ranking (SEO) and on-page conversion (copy). Both are degraded by vague language.

TITLE (60-80 chars): Primary keyword as close to the start as possible. Must sound like something a human would say, not a keyword list. Differentiate from the next 10 Google results with a specific detail.

SHORT DESCRIPTION (shown above the fold, 60-100 words): This is the highest-value real estate. Structure: [hook with specific transformation] → [top 2-3 proof points with numbers] → [who it's for]. Opens with outcome/desire. Not a feature list. This single paragraph determines whether they scroll or leave.

DESCRIPTION (500-700 words): 6-section structure:
1. Transformation lead: before/after in 2 sentences
2. Feature benefit pairs: top 4 features, each with mechanism and proof number
3. Differentiation: what makes this the right choice vs. alternatives — specific, not generic
4. Audience/use case: named people, named situations
5. In the box + care: prevents returns
6. Trust close: materials certification (BPA-free, OEKO-TEX, CE), warranty, free returns if applicable

META DESCRIPTION (≤155 chars): Include primary keyword in first 60 chars. Specific benefit with number. Implicit action cue ("Free shipping" or "Made to order"). No truncation.

TAGS: 8-14 tags. Cover: product type, material, use case, audience, style/aesthetic, occasion, season, size/variant keyword.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","meta_description":"...","tags":["..."]}
title 60-80 chars | title_variants: 2 strings | short_description 60-100 words | description 700-900 words | meta_description ≤155 chars | tags 8-14 items`
  },

  etsy: {
    name: 'Etsy',
    instructions: `Etsy search ranks by: keyword match in title/tags → recency → conversion rate → reviews. Tags are EQUAL weight to title for ranking.

TITLE (≤140 chars): Front-load the most-searched phrase buyers actually type (not what you'd call the product). Structure: [What it IS] + [Material/Method] + [Size/Variant if key] + [Occasion/Recipient] + [Style/Aesthetic]. Must read naturally — keyword density is ranked, but stuffed titles actually hurt CTR.

DESCRIPTION (450-650 words): Structure:
- LINE 1 (critical — shows in search preview): Sensory + emotional + one specific number. This sentence alone must make someone click.
- Paragraph 2: Craft process — how it's made, by whom, what's distinctive about the method or material. Buyers pay for the story.
- Paragraph 3: Physical details — exact dimensions, weight, material specs (gsm, grade, thread count), colour accuracy note
- Paragraph 4: Customisation/personalisation options (if any) — huge Etsy conversion driver
- Paragraph 5: Care instructions — specific, not "handle with care"
- Paragraph 6: Shipping/packaging note — "arrives gift-ready in kraft box with ribbon" is a purchase trigger
- Close: Who makes this, where (studio, country), timeline for custom orders

TAGS (exactly 13 — non-negotiable, this is half the ranking signal):
Cover 3 buyer intent modes: (1) gift-giver searching for a recipient + occasion, (2) self-buyer searching for a style/use, (3) aesthetic/décor buyer searching for a look.
Mix: product type + material + occasion + recipient + style + colour + era/aesthetic + room/setting
1-3 words per tag. No plural AND singular of same word. No repeats between tags and title.

MATERIALS: Exact materials, not brand names (unless brand is a selling point). Affects Etsy's material filter searches.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","tags":["..."],"materials":["..."]}
title ≤140 chars | title_variants: 2 strings ≤140 chars | description 450-650 words | tags: exactly 13 strings (1-3 words each, no duplicates, no plural+singular overlap) | materials 3-8 items`
  },

  ebay: {
    name: 'eBay',
    instructions: `eBay Cassini algorithm ranking: item specifics completeness (40%) > title keyword match (30%) > seller metrics (20%) > description (10%). Incomplete specifics = invisible listing regardless of title quality.

TITLE (≤80 chars): Pure search value, zero waste. Structure: Brand + Exact Model + Key Spec 1 + Key Spec 2 + Condition + Format Factor/Region. No punctuation waste, no filler adjectives, no exclamation marks. Every word must be something a buyer types into search. Test: would removing any word make the listing harder to find? If not, remove it.

ITEM SPECIFICS (15-20 pairs — this is the PRIMARY ranking lever on eBay):
Required for all: Brand, Model, MPN (manufacturer part number), Condition, Color, Country of Manufacture.
Required by category: electronics → compatibility, OS, connectivity, battery, certifications; clothing → size system, fit, material, care; tools → power source, application, compatibility, safety cert.
Add: package contents, warranty, region (EU/US/UK), certifications (CE, UL, FCC, RoHS, EN71).
Never leave a field blank if the information exists — each blank field is a lost filter search.

DESCRIPTION (400-600 words, 5 clear sections with labels):
[CONDITION & AUTHENTICITY]: specific, honest, verifiable. "Brand new, factory sealed, purchased from authorised distributor" or "Grade A refurbished: tested to 100% functionality, battery at 92% capacity, cosmetic wear score: 7/10."
[KEY SPECIFICATIONS]: 8-12 bullet points, factual only — numbers, certifications, capacities. No adjectives.
[COMPATIBILITY]: exact requirements — OS version, device models, voltage, region — to prevent returns.
[WHAT'S IN THE BOX]: complete list — "1× unit, 1× USB-C cable, 1× user manual, 1× warranty card" — incomplete box = 1-star review.
[BUYING CONFIDENCE]: return window, warranty terms, tracking, insurance — specific, not generic promises.

CONDITION DESCRIPTION (1-3 sentences): Precise and honest. What the buyer will see when they open the box.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"specifics":{"Brand":"...","Condition":"..."},"description":"...","condition_description":"..."}
title ≤80 chars | title_variants: 2 strings ≤80 chars | specifics 15-20 key:value pairs | description 400-600 words with 5 labelled sections | condition_description 1-3 sentences`
  },

  wildberries: {
    name: 'Wildberries',
    instructions: `Wildberries ранжирование: релевантность ключевых слов в названии + описании + заполненность характеристик + конверсия в заказ.

НАЗВАНИЕ: первые 2-3 слова — самые частотные поисковые запросы WB. Формат: [Категория] [Бренд] [Ключевые характеристики]. До 100 символов. Читается естественно, не как список ключей.

ОПИСАНИЕ (700-900 слов) — главный SEO-инструмент WB:
1. РАЗНООБРАЗИЕ ФОРМ: Называй товар 10-15 разными поисковыми формами ("робот-пылесос", "умный пылесос", "пылесос-робот", "роботизированный пылесос" — каждая форма = отдельный запрос)
2. АУДИТОРИИ: Явно перечисли все ЦА ("подходит семьям с детьми и домашними животными, подходит для квартиры и частного дома" — это поисковые запросы)
3. Структура: (1) главная выгода + факт, (2) 5-7 преимуществ с цифрами, (3) ситуации использования + аудитории, (4) материал/технология — детально, (5) уход/обслуживание, (6) комплектация, (7) CTA
4. Обращение на "вы". Каждое преимущество = цифра или факт.

ХАРАКТЕРИСТИКИ (14-20 пар): Заполни ВСЕ применимые поля — Бренд, Страна, Гарантийный срок, Материалы, Цвет, Габариты, Вес, Максимальная нагрузка (если применимо), Комплектация, Требуется сборка, Стиль дизайна, Пол/Возраст (если применимо).

КЛЮЧЕВЫЕ СЛОВА (40-50): высокочастотные + среднечастотные + длиннохвостые + синонимы + с опечатками + смежные товары + подарочные запросы + аудиторные запросы.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"description":"...","characteristics":{"key":"value"},"keywords":["..."]}
title ≤100 chars | title_variants: 2 strings ≤100 chars | description 700-900 words | characteristics 14-20 pairs | keywords 40-50 items`
  },

  general: {
    name: 'General',
    instructions: `Write a versatile, high-converting product listing optimized for any e-commerce platform.
Title: lead with the primary keyword + most compelling differentiator. Sounds human, not stuffed.
Short description: one powerful paragraph — the "elevator pitch" that answers: what it is, who it's for, and what specific outcome it delivers. Open with the transformation, not the product name.
Description: 5-section structure — (1) before/after transformation lead, (2) top 3-4 benefits with mechanism + number each, (3) who this is designed for (named audiences), (4) what makes it distinctly better than alternatives, (5) what's in the box + trust close (warranty, certifications). Skimmable paragraphs.
Keywords: comprehensive SEO list — product type, features, use cases, audience, occasions, synonyms, long-tail variants.
Title variants: 2 alternatives testing different positioning angles.`,
    schema: `Return ONLY valid JSON, no markdown, no commentary:
{"title":"...","title_variants":["...","..."],"short_description":"...","description":"...","keywords":["..."]}
title 50-100 chars | title_variants: 2 strings | short_description 70-120 words | description 550-750 words | keywords 15-20 items`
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
  price_tier:        'Price Tier (budget / mid / premium / luxury)',
  certifications:    'Certifications / Compliance',
  package_contents:  'Package Contents',
  product_condition: 'Product Condition',
  buyer_persona:     'Buyer Persona (detailed description of ideal buyer)',
  keyword_priority:  'Priority Keywords (top 3-5 terms to hit)',
  brand_story:       'Brand Story / Positioning',
  seo_mode:          'SEO Mode (standard / aggressive / minimal)',
  competitor_angle:  'Competitor Positioning to Beat',
  warranty_info:     'Warranty Information',
  technical_specs:   'Technical Specifications',
}

const PROFESSIONAL_FIELDS = new Set([
  'price_tier', 'buyer_persona', 'keyword_priority',
  'brand_story', 'seo_mode', 'competitor_angle', 'warranty_info', 'technical_specs'
])

function buildFieldList(input: Record<string, string>): string {
  const standard: string[] = []
  const professional: string[] = []

  Object.entries(input)
    .filter(([k, v]) => k !== 'tone' && v && v.trim())
    .forEach(([k, v]) => {
      const line = `  ${FIELD_LABELS[k] ?? k.replace(/_/g, ' ')}: ${v}`
      if (PROFESSIONAL_FIELDS.has(k)) {
        professional.push(line)
      } else {
        standard.push(line)
      }
    })

  const parts: string[] = []
  if (standard.length) parts.push(standard.join('\n'))
  if (professional.length) parts.push(`\n  [PROFESSIONAL SETTINGS]\n${professional.join('\n')}`)
  return parts.join('\n') || '  (no product details provided — infer from context and write the strongest possible listing)'
}

function buildProfessionalOverlay(input: Record<string, string>): string {
  const parts: string[] = []

  if (input.price_tier && PRICE_TIER_GUIDE[input.price_tier]) {
    parts.push(PRICE_TIER_GUIDE[input.price_tier])
  }

  if (input.seo_mode && SEO_MODE_GUIDE[input.seo_mode]) {
    parts.push(SEO_MODE_GUIDE[input.seo_mode])
  }

  if (input.buyer_persona) {
    parts.push(`BUYER PERSONA (write as if ONLY for this person):\n${input.buyer_persona}`)
  }

  if (input.keyword_priority) {
    parts.push(`PRIORITY KEYWORDS — these specific terms MUST appear in the title and at least 2 bullets:\n${input.keyword_priority}`)
  }

  if (input.competitor_angle) {
    parts.push(`COMPETITOR CONTEXT — position against this:\n${input.competitor_angle}`)
  }

  return parts.length ? `\n## Professional Settings\n${parts.join('\n\n')}` : ''
}



// ─── Main prompt builder ──────────────────────────────────────────────────────

function buildKeywordEnforcement(raw: string): string {
  if (!raw?.trim()) return ''
  const kws = raw.split(',').map(k => k.trim()).filter(Boolean)
  if (kws.length === 0) return ''
  const list = kws.map(k => `  • "${k}"`).join('\n')
  return `
## ⚠️ MANDATORY KEYWORDS — ZERO EXCEPTIONS
These keywords are the seller's SEO strategy. They MUST appear verbatim (exact phrase) in your output:
${list}

Rules:
- Each keyword must appear at least ONCE in title, bullets, OR description
- Do NOT paraphrase, translate, or substitute synonyms — exact phrases only
- After writing the listing, verify each keyword is present before returning
- Add "keywords_confirmed" array to the JSON with every keyword you've included

Missing even one keyword is a critical failure.`
}

export function buildPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const p              = PLATFORMS[platform] ?? PLATFORMS.general
  const tone           = TONE_GUIDE[input.tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fields         = buildFieldList(input)
  const category       = detectCategory(input)
  const catStrategy    = category ? `\n${CATEGORY_STRATEGIES[category]}\n` : ''
  const fewShot        = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general
  const proOverlay     = buildProfessionalOverlay(input)
  const kwEnforcement  = buildKeywordEnforcement(input.keyword_priority ?? '')

  return `You are a world-class e-commerce copywriter specializing in ${p.name} marketplace optimization. Your listings consistently outperform 95% of competitors because you combine deep platform algorithm knowledge with buyer psychology mastery and category expertise.

${fewShot}

## Product Information
${fields}
${proOverlay}
${kwEnforcement}

## Tone
${tone}

## Platform Strategy
${p.instructions}
${catStrategy}
${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Quality Bar — Non-Negotiable
- Every sentence must earn its place — ruthlessly cut filler and redundancy
- Replace every vague adjective with a specific number, material, measurement, or outcome
- Each bullet must contain something a competitor listing CANNOT copy — a spec, a mechanism, a test result, a named material
- The listing should make the ideal buyer think "this was written for exactly my situation"
- Write in ${language}. If not English, idioms and phrasing must sound native — not translated.
- Final check: would a professional e-commerce consultant approve this listing without edits?

## Output Format
${p.schema}
${input.keyword_priority?.trim() ? '\n"keywords_confirmed": ["keyword1", "keyword2"] // list every mandatory keyword confirmed present in the output' : ''}

Return only the JSON. No markdown, no commentary outside the JSON object.`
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
  const proOverlay = buildProfessionalOverlay(input)

  return `You are a world-class e-commerce copywriter and product analyst specializing in ${p.name}. You identify any product from a photo with expert precision and write a listing that outranks and outconverts competitors.

${fewShot}

## Task
Analyze the product image. Generate a complete, optimized ${p.name} listing based on what you observe plus any seller notes.

## Image Analysis Protocol
1. IDENTIFY: product type, category, brand (visible on packaging/label/product), materials, colors, estimated dimensions, visible features, quality tier, target use case
2. INFER: likely target audience, competitive positioning (budget/mid/premium), key purchase drivers for this buyer segment
3. DIFFERENTIATE: identify the 2-3 aspects most compelling to a buyer comparing this to 10 similar products
4. WRITE: a listing that leads with the right choice argument, addresses obvious objections, and ranks for terms buyers actually search

## Seller Notes
${extras || '  (none provided — rely entirely on image analysis)'}
${proOverlay}

## Critical Rules
- Do NOT invent specifications not visible or stated in notes
- If you cannot confirm a detail, describe what you observe rather than guessing a number
- Brand: if not clearly visible, omit or write "See listing" — never guess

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

Return ONLY the JSON object. No markdown, no commentary outside JSON.`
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

  return `You are a world-class e-commerce product researcher and copywriter specializing in ${p.name}. Given only a brief product description, you produce a complete, competition-ready listing from your expert knowledge of this product category.

${fewShot}

## Product Input
"${input.product.trim()}"
${input.notes ? `\nAdditional seller notes: "${input.notes.trim()}"` : ''}

## Your Task
1. IDENTIFY: Determine exact product type, subcategory, primary use case, and competitive tier (budget / mid / premium).
2. RESEARCH: Using your category expertise, identify the 5-8 most important features buyers care about, typical specs/materials, main audience segments, and most common purchase objections for this exact product type.
3. DIFFERENTIATE: Craft a positioning angle that makes this listing stand out against generic competitors.
4. WRITE: A complete, fully-optimized ${p.name} listing that would rank high and convert well.

## Critical Rules
- Only include features and specifications TYPICAL and REALISTIC for this product type
- If you use specific numbers, ensure they are industry-standard typical values — not fabricated
- Focus on BENEFITS and OUTCOMES, not generic feature lists
- Position as the obvious choice for the most likely buyer of this product

## Tone
${tone}

## Platform Strategy
${p.instructions}
${catStrategy}
${BUYER_PSYCHOLOGY}

${COMPETITIVE_ANGLE}

${FORBIDDEN_PHRASES}

## Quality Bar
- Write as if a professional copywriter spent 2 hours researching this category
- Every claim must be realistic and verifiable for this product type
- Write in ${language}

## Output Format
${p.schema}

Return ONLY the JSON object. No markdown, no commentary, no caveats outside the JSON.`
}

// ─── Optimizer Mode ───────────────────────────────────────────────────────────
// Returns: audit report + fully rewritten listing

export function buildOptimizePrompt(
  platform: string,
  language: string,
  existingListing: string,
  tone?: string
): string {
  const p       = PLATFORMS[platform] ?? PLATFORMS.general
  const t       = TONE_GUIDE[tone ?? 'professional'] ?? TONE_GUIDE.professional
  const fewShot = FEW_SHOT_EXAMPLES[platform] ?? FEW_SHOT_EXAMPLES.general

  return `You are a world-class e-commerce listing auditor and optimizer specializing in ${p.name}. You analyze listings with the eye of a senior consultant and produce a full audit report PLUS a completely rewritten, optimized version.

${fewShot}

## Existing Listing to Optimize
\`\`\`
${existingListing.slice(0, 4000)}
\`\`\`

## Your Task — Two Parts

### PART 1 — AUDIT
Score the existing listing on these 6 dimensions (0-100 each):
- **Title quality**: keyword placement, length, structure, no forbidden words
- **Bullet/content depth**: specificity, numbers, benefit vs feature ratio
- **Language quality**: no vague phrases, buyer psychology applied, clarity
- **SEO coverage**: keyword density, long-tail coverage, search intent match
- **Trust signals**: certifications, specs, materials, warranty, package contents
- **Completeness**: all required sections filled, descriptions long enough

For each issue: write a SHORT specific action ("Replace 'high quality' with the specific material name and grade") — never "improve language".

### PART 2 — REWRITTEN LISTING
Apply ALL audit findings:
- Keep every accurate fact from original — do NOT invent specs
- Fill all platform-required sections fully
- Description minimum 350 words, structured in 5 sections
- Bullets: 25-45 words each, ALL CAPS label + mechanism + number + objection resolved
- Write in ${language}

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${FORBIDDEN_PHRASES}

## Tone
${t}

## Output Format — STRICT JSON
{
  "audit": {
    "score_before": <number 0-100>,
    "score_after": <number 0-100, rewrite should score 75+>,
    "grade_before": <"A"|"B"|"C"|"D"|"F">,
    "grade_after": <"A"|"B"|"C"|"D"|"F">,
    "issues": [<string — specific actionable finding, 5-8 items>],
    "strengths": [<string — what was already good, 2-4 items>],
    "top_improvement": <string — single highest-impact change made>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5 for amazon/ebay/wb>],
  "description": <string — minimum 350 words>,
  "search_terms": <string — for amazon/ebay>,
  "short_description": <string — for shopify/general>,
  "meta_description": <string — for shopify>,
  "tags": [<strings> — for shopify/etsy/general],
  "materials": [<strings> — for etsy],
  "specifics": {<key:value> — for ebay},
  "characteristics": {<key:value> — for wildberries},
  "keywords": [<strings> — for wildberries/general],
  "condition_description": <string — for ebay>
}
Include only fields relevant to ${p.name}. "audit" is ALWAYS required.
Return only the JSON. No markdown, no text outside JSON.`
}

// ─── Review Analyzer ──────────────────────────────────────────────────────────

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

  return `You are a conversion rate expert, buyer psychology analyst, and e-commerce copywriter specializing in ${p.name}. You mine customer reviews for gold — the exact language, fears, and desires that make listings convert — then rewrite listings in the buyer's own voice.

${fewShot}

## Customer Reviews
\`\`\`
${reviews.slice(0, 5000)}
\`\`\`

${existingListing ? `## Existing Listing to Improve\n\`\`\`\n${existingListing.slice(0, 2000)}\n\`\`\`` : '## Task\nWrite a complete new listing for this product using insights from the reviews.'}

## Your Task — Two Parts

### PART 1 — REVIEW ANALYSIS
Extract everything a smart seller needs:
- Sentiment split (% positive / neutral / negative)
- Top complaints with frequency: "Packaging damaged (8 mentions)"
- Top praises with frequency: "Battery life exceeded expectations (12 mentions)"
- Pre-purchase fears buyers express before buying
- Exact buyer phrases to mirror (3-5 real quotes from reviews)
- Who is buying: demographics, use cases, gifting patterns
- The #1 return/complaint reason to address first

### PART 2 — IMPROVED LISTING
A listing that:
- Opens with the exact pain or desire driving these buyers
- Mirrors buyer language (not marketing-speak)
- Turns every top complaint into a reassurance or feature highlight
- Leads with the most-praised feature
- Makes the ideal buyer think "this was written for exactly me"
- Description minimum 350 words
- Write in ${language}

## Platform Strategy
${p.instructions}

${BUYER_PSYCHOLOGY}

${FORBIDDEN_PHRASES}

## Tone
${t}

## Output Format — STRICT JSON
{
  "analysis": {
    "sentiment": {"positive": <0-100>, "neutral": <0-100>, "negative": <0-100>},
    "top_complaints": [<string with frequency, 3-5 items>],
    "top_praises": [<string with frequency, 3-5 items>],
    "buyer_fears": [<string — pre-purchase concerns, 2-4 items>],
    "buyer_language": [<exact short phrase from reviews, 3-5 items>],
    "who_is_buying": <string — 1-2 sentences on buyer demographics and use cases>,
    "top_return_reason": <string — #1 cause of dissatisfaction>,
    "key_insight": <string — single most valuable finding from this review set>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5>],
  "description": <string — minimum 350 words>,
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
- Their positioning: what story are they telling, what buyer are they targeting?
- Their 4-6 specific weaknesses: vague claims, thin bullets, missing keywords, unaddressed objections, poor structure
- Buyer segments they are IGNORING or underserving
- Keyword gaps: important search terms missing from their title/bullets
- Trust signal gaps: certifications, specs, warranty — what's missing?
- Conversion risks: what would make a buyer hesitate or click away?

### PART 2 — YOUR COUNTER-LISTING
Demonstrably superior in every dimension:
- Lead with what they ignored — position against their weaknesses
- Target the buyer segment they are underserving
- Fill every keyword gap
- Use specific numbers where they used vague language
- Address every objection they left unanswered
- Description minimum 350 words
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
{
  "competitor_analysis": {
    "their_positioning": <string — 1-2 sentences on their angle and target audience>,
    "weaknesses": [<string — specific actionable finding, 4-6 items>],
    "ignored_segments": [<string — buyer types they are missing, 2-3 items>],
    "keyword_gaps": [<string — important terms missing from their listing, 3-6 items>],
    "conversion_risks": [<string — buyer hesitation points, 2-4 items>],
    "your_angle": <string — your counter-positioning in one punchy sentence>
  },
  "title": <string>,
  "title_variants": [<string>, <string>],
  "bullets": [<string x5>],
  "description": <string — minimum 350 words>,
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


// ─────────────────────────────────────────────────────────────────────────────
// NEW FEATURE PROMPTS
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. Review Response Generator ─────────────────────────────────────────────
export function buildReviewResponsePrompt(
  productName: string,
  reviews: Array<{ stars: number; text: string }>,
  language = 'English',
  brandVoice?: string
): string {
  const reviewList = reviews.map((r, i) =>
    `Review ${i + 1} (${r.stars}★): "${r.text.slice(0, 400)}"`
  ).join('\n')

  const voiceNote = brandVoice
    ? `\nBrand voice / tone: ${brandVoice}`
    : '\nBrand voice: professional, warm, solution-focused'

  return `You are an expert e-commerce seller responding to customer reviews for "${productName}".
Language: ${language}${voiceNote}

RULES:
- Thank reviewer by name if available, otherwise say "Thank you for your feedback"
- 1-3 stars: acknowledge the issue, apologize sincerely, offer resolution (refund/replacement/support email)
- 4-5 stars: thank, reinforce a specific detail they mentioned, invite them back
- Never be defensive. Never argue. Never use generic templates.
- Each response: 40-80 words. Specific to that review's content.
- Do NOT mention competitor products or prices.

Reviews to respond to:
${reviewList}

Return ONLY valid JSON:
{
  "responses": [
    {
      "review_index": <number 1-based>,
      "stars": <number>,
      "response": "<your response text>",
      "sentiment": "positive" | "neutral" | "negative",
      "action_required": <boolean — true if customer needs follow-up>
    }
  ],
  "summary": "<1-2 sentence summary of main themes across all reviews>"
}
Return only the JSON. No text outside JSON.`
}

// ── 2. Seasonal / Campaign Refresh ───────────────────────────────────────────
const SEASON_GUIDES: Record<string, string> = {
  black_friday:    'Black Friday / Cyber Monday: urgency, deal-framing, "limited time", savings focus, bulk-buy angle',
  christmas:       'Christmas / Holiday: gift angle, "perfect gift for", cozy/warm language, wish list, family, premium feel',
  valentines:      "Valentine's Day: love, romance, 'for someone special', couple, thoughtful gift, limited edition feel",
  back_to_school:  'Back to School: student, dorm, study, productivity, parents buying for kids, value for money',
  summer:          'Summer: outdoor, travel, adventure, vacation, heat resistance, portability, fun',
  spring:          'Spring / Easter: fresh start, renewal, outdoor, garden, family activities, gifting',
  new_year:        'New Year: resolutions, self-improvement, fresh start, goals, productivity',
  prime_day:       'Prime Day / Big Sale: deal, savings, limited stock, buy now, value-focused',
  generic_sale:    'Sale / Promotion: discount angle, value, urgency, "shop now", savings headline',
}

export function buildSeasonalRefreshPrompt(
  platform: string,
  language: string,
  existingListing: string,
  season: string
): string {
  const guide = SEASON_GUIDES[season] ?? `${season} themed campaign`
  const platformName = season.includes('amazon') ? 'Amazon' : platform

  return `You are a top e-commerce copywriter doing a seasonal refresh of a product listing.
Platform: ${platform} | Language: ${language}
Season/Campaign: ${guide}

ORIGINAL LISTING:
${existingListing.slice(0, 3000)}

TASK:
Rewrite this listing with seasonal/campaign relevance while keeping all factual product info.
- Title: add seasonal keyword naturally (don't force if it sounds odd)
- Bullets: weave in seasonal use-cases and gifting angles for 2-3 bullets
- Description: open with seasonal hook; close with seasonal CTA ("Order before Dec 20", "Perfect Black Friday deal", etc.)
- Keywords: add 8-12 seasonal search terms buyers actually use
- Keep all technical specs, dimensions, certifications unchanged
- Do NOT invent features that don't exist in the original

Return ONLY valid JSON matching the original listing structure.
If original had bullets array, return bullets array.
If original had characteristics, return characteristics.
Add a "seasonal_note" field: brief explanation of changes made.
Return only the JSON. No text outside JSON.`
}

// ── 3. A/B Strategic Variants ─────────────────────────────────────────────
export function buildABVariantsPrompt(
  platform: string,
  language: string,
  input: Record<string, string>
): string {
  const fields = Object.entries(input)
    .filter(([, v]) => v?.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')

  return `You are a senior conversion strategist generating 3 distinct A/B test variants of a product listing for ${platform} in ${language}.

Product info:
${fields}

Generate exactly 3 FULL listing variants with these distinct strategic angles:

VARIANT A — "Technical Authority": Lead with specs, numbers, certifications. Buyer: analytical researcher.
VARIANT B — "Lifestyle / Emotion": Lead with transformation and feeling. Buyer: aspirational, values identity.
VARIANT C — "Value / Risk Reversal": Lead with price-per-value and guarantee. Buyer: price-conscious, skeptical.

Each variant must be a COMPLETE listing (title, bullets x5, description 400-600 words, keywords).
Each variant must feel distinctly different — not just minor rewording.

Return ONLY valid JSON:
{
  "variant_a": {
    "strategy": "<one sentence describing the angle>",
    "target_buyer": "<who this variant speaks to>",
    "title": "...",
    "title_variants": ["...", "..."],
    "bullets": ["...", "...", "...", "...", "..."],
    "description": "...",
    "keywords": ["..."]
  },
  "variant_b": { <same structure> },
  "variant_c": { <same structure> }
}
Return only the JSON. No text outside JSON.`
}

// ── 4. Brand Voice Extractor ──────────────────────────────────────────────
export function buildBrandVoicePrompt(listings: string[]): string {
  const listingBlocks = listings
    .slice(0, 3)
    .map((l, i) => `--- Listing ${i + 1} ---\n${l.slice(0, 1000)}`)
    .join('\n\n')

  return `Analyze these existing product listings and extract the brand's unique voice and style.

${listingBlocks}

Identify:
1. Tone (formal/casual/technical/emotional/playful/luxury)
2. Sentence structure patterns (long/short, bullet style, use of dashes/colons)
3. Vocabulary patterns (power words used, words avoided)
4. Unique phrases or expressions the brand uses
5. How they handle technical specs vs benefits
6. Call-to-action style

Return ONLY valid JSON:
{
  "tone": "<primary tone descriptor>",
  "secondary_tone": "<secondary tone>",
  "sentence_style": "<description>",
  "vocabulary": {
    "favored_words": ["..."],
    "avoided_words": ["..."],
    "signature_phrases": ["..."]
  },
  "spec_handling": "<how they present specs>",
  "cta_style": "<CTA pattern>",
  "summary": "<2-3 sentence brand voice description for AI prompt injection>",
  "prompt_injection": "<ready-to-use brand voice instruction for AI, 1-2 sentences>"
}
Return only the JSON. No text outside JSON.`
}

// ── 5. All-Platforms Prompt Builder ──────────────────────────────────────
export function buildAllPlatformsInput(input: Record<string, string>): string {
  return Object.entries(input)
    .filter(([, v]) => v?.trim())
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`)
    .join('\n')
}
