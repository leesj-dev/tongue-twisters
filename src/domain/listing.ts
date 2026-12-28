import { z } from 'zod'
import { authorsOf, characterCount, latestVersion, type TextRange, type Twister } from './twister'

export const sortLabels = {
  newest: '최신순',
  oldest: '오래된순',
  alphabetical: '가나다순',
  shortest: '짧은순',
  longest: '긴순',
} as const
export type Sort = keyof typeof sortLabels

export const listingSchema = z.object({
  q: z.string().default('').catch(''),
  author: z.string().default('').catch(''),
  sort: z.enum(Object.keys(sortLabels) as [Sort, ...Sort[]]).default('newest').catch('newest'),
  view: z.enum(['cards', 'list']).default('cards').catch('cards'),
})
export type Listing = z.infer<typeof listingSchema>
export const defaultListing: Listing = listingSchema.parse({})

const textOf = (twister: Twister) => latestVersion(twister).text
const lengthOf = (twister: Twister) => characterCount(textOf(twister))

const comparators: Record<Sort, (a: Twister, b: Twister) => number> = {
  newest: (a, b) => latestVersion(b).date.localeCompare(latestVersion(a).date) || b.id - a.id,
  oldest: (a, b) => latestVersion(a).date.localeCompare(latestVersion(b).date) || a.id - b.id,
  alphabetical: (a, b) => textOf(a).localeCompare(textOf(b), 'ko'),
  shortest: (a, b) => lengthOf(a) - lengthOf(b),
  longest: (a, b) => lengthOf(b) - lengthOf(a),
}

/** Finds the search term case-insensitively, treating it as literal text. */
export function findMatches(text: string, term: string): TextRange[] {
  if (!term) return []
  const literal = Array.from(term, char => `\\u{${char.codePointAt(0)!.toString(16)}}`).join('')
  return Array.from(text.matchAll(new RegExp(literal, 'giu')), match => ({
    start: match.index,
    end: match.index + match[0].length,
  }))
}

export function listTwisters(twisters: Twister[], { q, author, sort }: Omit<Listing, 'view'>): Twister[] {
  const term = q.trim()
  return twisters
    .filter(twister => !author || authorsOf(twister).includes(author))
    .filter(twister => !term || findMatches(textOf(twister), term).length > 0)
    .sort(comparators[sort])
}
