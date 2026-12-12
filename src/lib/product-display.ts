// How catalogue data is presented. Display only; no imports so it is unit-testable.

type ImageSource = { image: string; images?: Array<{ src: string }> }

const ON_BODY = /camera_label=(?:model-front|person-1-front|person-front|person-1|model)/

/** The flat product shot, plus an on-body or alternate shot for hover when one exists. */
export function cardImages(product: ImageSource): { primary: string; secondary?: string } {
  const others = (product.images ?? []).map(image => image.src).filter(src => src !== product.image)
  return { primary: product.image, secondary: others.find(src => ON_BODY.test(src)) ?? others[0] }
}

/** True when a photo shows the product worn, so it should fill its frame rather than float. */
export const isOnBodyShot = (src: string) => /camera_label=(?:model|person)/.test(src)

const CATEGORY_LABELS: Record<string, string> = {
  polos: 'Polos',
  hats: 'Hats',
  shorts: 'Shorts',
  tees: 'Tees',
  hoodies: 'Hoodies',
  accessories: 'Accessories',
  shirts: 'Shirts',
}

// The synced catalogue files the Aloha shirt under accessories.
const CATEGORY_OVERRIDES: Record<string, string> = {
  'printify-68a3e324865f34cdd60981d4': 'shirts',
}

export function displayCategory(product: { id: string; category: string }): { key: string; label: string } {
  const key = CATEGORY_OVERRIDES[product.id] ?? product.category
  return { key, label: CATEGORY_LABELS[key] ?? key }
}

/** Synced products repeat their name as the tagline; only show a tagline that adds something. */
export function displayTagline(product: { name: string; tagline: string }): string | null {
  const tagline = product.tagline?.trim()
  if (!tagline || tagline.toLowerCase() === product.name.trim().toLowerCase()) return null
  return tagline
}

/** Case-insensitive match of every search word against a product's searchable text. */
export function matchesSearch(haystack: string[], query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return false
  const text = haystack.join(' ').toLowerCase()
  return words.every(word => text.includes(word))
}

export type ParsedDescription = {
  /** Opening prose, one entry per paragraph. */
  intro: string[]
  /** Headed bullet lists from the supplier copy, e.g. "Product features", "Care instructions". */
  sections: Array<{ title: string; items: string[] }>
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' }

/**
 * Turns synced supplier descriptions (plain text with <br/> tags and "- " bullets,
 * often cut off mid-sentence at a length limit) into clean paragraphs and lists.
 * Nothing is added: a line that was cut off is dropped rather than completed.
 */
export function parseDescription(description: string): ParsedDescription {
  const text = String(description ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:amp|nbsp|quot|#39|lt|gt);/g, entity => ENTITIES[entity] ?? entity)
    .replace(/\t+/g, ' ')
    .trim()

  // Supplier copy that hit the length limit ends in ".." or "..." mid-thought.
  const truncated = /[^.]\.{2,3}$/.test(text)
  const lines = text.split('\n').map(line => line.trim()).filter(Boolean)
  if (truncated && lines.length) {
    const last = lines[lines.length - 1].replace(/\.{2,3}$/, '')
    if (last.startsWith('- ')) {
      lines.pop()
    } else {
      const sentenceEnd = Math.max(last.lastIndexOf('. '), last.lastIndexOf('! '), last.lastIndexOf('? '))
      if (sentenceEnd > 0) lines[lines.length - 1] = last.slice(0, sentenceEnd + 1)
      else lines.pop()
    }
  }

  const result: ParsedDescription = { intro: [], sections: [] }
  lines.forEach((line, index) => {
    if (line.startsWith('- ')) {
      if (!result.sections.length) result.sections.push({ title: 'Details', items: [] })
      result.sections[result.sections.length - 1].items.push(line.slice(2).trim())
      return
    }
    const next = lines[index + 1]
    if (line.length <= 40 && next?.startsWith('- ')) {
      result.sections.push({ title: line.replace(/:$/, ''), items: [] })
      return
    }
    // A heading whose list was cut off entirely leaves nothing to show.
    if (truncated && !next && line.length <= 40 && !/[.!?]$/.test(line)) return
    result.intro.push(line)
  })
  result.sections = result.sections.filter(section => section.items.length > 0)
  return result
}
