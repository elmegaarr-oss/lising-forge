// Photo Studio — prompt building for AI-generated product images and videos

export const ENVIRONMENTS = {
  studio_white:      { label: 'Studio White',     prompt: 'clean white seamless studio background, professional product photography setup' },
  studio_gray:       { label: 'Studio Gray',      prompt: 'neutral light gray gradient seamless studio backdrop, commercial photography' },
  studio_black:      { label: 'Studio Black',     prompt: 'matte black background, dark dramatic studio environment, premium product shot' },
  lifestyle_home:    { label: 'Home Lifestyle',   prompt: 'modern minimalist home interior, warm ambient tones, tasteful soft-focus background' },
  lifestyle_kitchen: { label: 'Kitchen',          prompt: 'bright clean modern kitchen countertop, natural window light streaming in, fresh organic feel' },
  lifestyle_desk:    { label: 'Desk / Office',    prompt: 'clean minimal desk workspace, soft diffused natural light, contemporary office environment' },
  luxury_marble:     { label: 'Luxury Marble',    prompt: 'polished white Carrara marble surface, high-end luxury brand environment, editorial upscale look' },
  nature:            { label: 'Nature / Organic', prompt: 'natural reclaimed wood surface, green botanical plants in soft bokeh, organic earthy lifestyle setting' },
  tech:              { label: 'Tech / Dark',      prompt: 'sleek dark environment with subtle premium RGB ambient glow, modern tech aesthetic' },
  outdoor:           { label: 'Outdoor Natural',  prompt: 'outdoor natural setting, bright clean daylight, soft bokeh background of nature or urban environment' },
}

export const LIGHTING_STYLES = {
  studio_soft:  { label: 'Studio Soft',    prompt: 'even professional softbox studio lighting, shadowless, no harsh highlights, clean product illumination' },
  natural:      { label: 'Natural',         prompt: 'soft diffused natural daylight, warm ambient fill light, subtle gentle shadows for depth' },
  golden_hour:  { label: 'Golden Hour',    prompt: 'warm cinematic golden hour sunlight, long elegant shadows, film-like warm amber tones' },
  dramatic:     { label: 'Dramatic',       prompt: 'single strong directional light source, deep dramatic shadows, chiaroscuro contrast, moody cinematic atmosphere' },
  neon:         { label: 'Neon Accent',    prompt: 'cool neon accent lighting with colorful RGB reflections on the product surface, contemporary editorial look' },
  backlit:      { label: 'Backlit',        prompt: 'elegant cinematic rim lighting behind the product, glowing edges, dramatic silhouette backlight effect' },
}

export const SHOT_TYPES = {
  front:      { label: 'Front View',     prompt: 'perfectly centered front-facing hero shot, symmetric composition, main product face forward' },
  angle_45:   { label: '45° Angle',     prompt: '45-degree three-quarter angle view, showing product depth, dimension and side profile' },
  overhead:   { label: 'Flat Lay',      prompt: 'overhead flat lay top-down view, artfully arranged product composition, editorial flat-lay styling' },
  close_up:   { label: 'Close-up',      prompt: 'extreme macro close-up shot, revealing texture, material quality and fine detail, shallow depth of field with bokeh' },
  lifestyle:  { label: 'In Use',        prompt: 'product in realistic lifestyle context showing real-world use scenario, dynamic natural composition' },
  multiple:   { label: 'Multi-angle',   prompt: 'showing multiple angles of the same product in a clean composed arrangement, showcasing different views' },
}

export const PHOTO_STYLES = {
  hyperrealistic: { label: 'Hyperrealistic', prompt: 'ultra-photorealistic commercial photography, 8K resolution detail, completely indistinguishable from a real professional photograph' },
  commercial:     { label: 'Commercial',     prompt: 'professional commercial product photography, clean polished catalog quality, e-commerce ready' },
  editorial:      { label: 'Editorial',      prompt: 'high-end editorial magazine photography style, artistic composition, luxury lifestyle brand aesthetic' },
  minimal:        { label: 'Minimalist',     prompt: 'minimalist product photography, generous negative space, zen clean composition, Scandinavian aesthetic' },
  cinematic:      { label: 'Cinematic',      prompt: 'cinematic film photography quality, anamorphic lens feel, movie poster grade production value' },
}

export const MOTION_TYPES = {
  orbit:     { label: 'Slow Orbit',      prompt: 'slow smooth camera orbiting around the product 360 degrees, revealing all angles' },
  zoom_in:   { label: 'Zoom In',         prompt: 'slow dramatic camera zoom-in towards the product, closing in on key detail' },
  float:     { label: 'Float / Hover',   prompt: 'product gently floating and hovering with subtle rotation, zero-gravity elegant feel' },
  pan:       { label: 'Pan Across',      prompt: 'smooth horizontal camera pan across the product from left to right' },
  reveal:    { label: 'Reveal',          prompt: 'cinematic reveal — product starts partially obscured then elegantly revealed in full' },
}

export const FORMAT_SIZES = {
  '1:1':  { label: '1:1 Square',    size: '1024x1024' as const },
  '9:16': { label: '9:16 Vertical', size: '1024x1792' as const },
  '16:9': { label: '16:9 Wide',     size: '1792x1024' as const },
}

// ── Prompt builders ───────────────────────────────────────────────────────────

export function buildPhotoPrompt({
  productName,
  description,
  keywords,
  environment,
  lighting,
  shotType,
  style,
}: {
  productName: string
  description: string
  keywords: string
  environment: keyof typeof ENVIRONMENTS
  lighting:    keyof typeof LIGHTING_STYLES
  shotType:    keyof typeof SHOT_TYPES
  style:       keyof typeof PHOTO_STYLES
}): string {
  const env   = ENVIRONMENTS[environment]    ?? ENVIRONMENTS.studio_white
  const light = LIGHTING_STYLES[lighting]    ?? LIGHTING_STYLES.studio_soft
  const shot  = SHOT_TYPES[shotType]         ?? SHOT_TYPES.front
  const sty   = PHOTO_STYLES[style]          ?? PHOTO_STYLES.commercial

  const kwPart   = keywords.trim()     ? `. Key product attributes: ${keywords.trim().slice(0, 200)}` : ''
  const descPart = description.trim()  ? ` — ${description.trim().slice(0, 280)}` : ''

  return [
    `${sty.prompt}:`,
    `${productName}${descPart}${kwPart}.`,
    shot.prompt + '.',
    env.prompt + '.',
    light.prompt + '.',
    'Ultra-sharp focus throughout. No text overlays, no watermarks, no people, no hands in frame.',
    'Professional e-commerce product image, marketplace ready.',
  ].join(' ')
}

export function buildVideoPrompt({
  productName,
  description,
  keywords,
  environment,
  lighting,
  style,
  motion,
}: {
  productName: string
  description: string
  keywords: string
  environment: keyof typeof ENVIRONMENTS
  lighting:    keyof typeof LIGHTING_STYLES
  style:       keyof typeof PHOTO_STYLES
  motion:      keyof typeof MOTION_TYPES
}): string {
  const env    = ENVIRONMENTS[environment]    ?? ENVIRONMENTS.studio_white
  const light  = LIGHTING_STYLES[lighting]    ?? LIGHTING_STYLES.studio_soft
  const sty    = PHOTO_STYLES[style]          ?? PHOTO_STYLES.commercial
  const mot    = MOTION_TYPES[motion]         ?? MOTION_TYPES.orbit

  const kwPart   = keywords.trim()     ? `. Product attributes: ${keywords.trim().slice(0, 150)}` : ''
  const descPart = description.trim()  ? ` — ${description.trim().slice(0, 200)}` : ''

  return [
    `${sty.prompt} product advertisement video:`,
    `${productName}${descPart}${kwPart}.`,
    mot.prompt + '.',
    env.prompt + '.',
    light.prompt + '.',
    'Professional brand commercial video quality. No text overlay, no voice-over, no people in frame.',
    'Smooth seamless 5-second loop. Cinematic product showcase.',
  ].join(' ')
}
