/**
 * Post-generation structure validator & auto-repair.
 * Checks platform constraints and fixes simple violations automatically.
 * Logs issues for monitoring — never crashes, always returns usable data.
 */

interface PlatformConstraints {
  titleMaxLen?:    number
  bulletCount?:    number   // exact required count
  bulletMin?:      number
  tagCount?:       number   // exact required count
  variantCount?:   number
  metaMaxLen?:     number
}

const CONSTRAINTS: Record<string, PlatformConstraints> = {
  amazon:      { titleMaxLen: 200, bulletCount: 5, variantCount: 2 },
  shopify:     { titleMaxLen: 80,  variantCount: 2, metaMaxLen: 155 },
  etsy:        { titleMaxLen: 140, tagCount: 13, variantCount: 2 },
  ebay:        { titleMaxLen: 80,  variantCount: 2 },
  wildberries: { titleMaxLen: 100, variantCount: 2 },
  general:     { variantCount: 2 },
}

/** Truncate a string at max length, cutting at the last word boundary */
function smartTruncate(str: string, max: number): string {
  if (str.length <= max) return str
  return str.slice(0, max).replace(/\s+\S*$/, '').trimEnd()
}

export interface ValidationResult {
  data:   Record<string, any>
  issues: string[]
  valid:  boolean
}

export function validateAndRepair(
  platform: string,
  raw: Record<string, any>
): ValidationResult {
  const c = CONSTRAINTS[platform] ?? {}
  const issues: string[] = []
  const data: Record<string, any> = { ...raw }

  // ── Title ───────────────────────────────────────────────────────────────────
  if (c.titleMaxLen && typeof data.title === 'string') {
    if (data.title.length > c.titleMaxLen) {
      issues.push(`title: ${data.title.length} chars → truncated to ${c.titleMaxLen}`)
      data.title = smartTruncate(data.title, c.titleMaxLen)
    }
  }

  // ── Title variants ──────────────────────────────────────────────────────────
  if (Array.isArray(data.title_variants)) {
    if (c.variantCount && data.title_variants.length > c.variantCount) {
      issues.push(`title_variants: ${data.title_variants.length} → sliced to ${c.variantCount}`)
      data.title_variants = data.title_variants.slice(0, c.variantCount)
    }
    if (c.titleMaxLen) {
      data.title_variants = data.title_variants.map((v: any, i: number) => {
        if (typeof v === 'string' && v.length > c.titleMaxLen!) {
          issues.push(`title_variants[${i}]: ${v.length} chars → truncated to ${c.titleMaxLen}`)
          return smartTruncate(v, c.titleMaxLen!)
        }
        return v
      })
    }
  }

  // ── Bullets (Amazon: exactly 5) ─────────────────────────────────────────────
  if (c.bulletCount !== undefined && Array.isArray(data.bullets)) {
    const got = data.bullets.length
    if (got > c.bulletCount) {
      issues.push(`bullets: ${got} → sliced to ${c.bulletCount}`)
      data.bullets = data.bullets.slice(0, c.bulletCount)
    } else if (got < c.bulletCount) {
      issues.push(`bullets: only ${got} of ${c.bulletCount} returned — model under-generated`)
      // Can't fabricate bullets; flag but keep what we have
    }
  }

  // ── Tags (Etsy: exactly 13) ─────────────────────────────────────────────────
  if (c.tagCount !== undefined && Array.isArray(data.tags)) {
    const got = data.tags.length
    if (got > c.tagCount) {
      issues.push(`tags: ${got} → sliced to ${c.tagCount}`)
      data.tags = data.tags.slice(0, c.tagCount)
    } else if (got < c.tagCount) {
      issues.push(`tags: only ${got} of ${c.tagCount} returned`)
    }
  }

  // ── Meta description (Shopify) ──────────────────────────────────────────────
  if (c.metaMaxLen && typeof data.meta_description === 'string') {
    if (data.meta_description.length > c.metaMaxLen) {
      issues.push(`meta_description: ${data.meta_description.length} → truncated to ${c.metaMaxLen}`)
      data.meta_description = smartTruncate(data.meta_description, c.metaMaxLen)
    }
  }

  // ── Remove model hallucinations (markdown wrappers sometimes sneak in) ──────
  for (const key of Object.keys(data)) {
    if (typeof data[key] === 'string') {
      // Strip accidental leading/trailing markdown fences
      data[key] = data[key].replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '').trim()
    }
  }

  if (issues.length > 0) {
    console.warn(`[validation] platform=${platform} issues:`, issues)
  }

  return { data, issues, valid: issues.length === 0 }
}
