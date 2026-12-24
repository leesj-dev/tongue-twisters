import type { TextRange } from './twister'

const WORD = /[^\s.,!?“”]+/gu

/** The word touching the given offset, if any. */
export function wordAt(text: string, offset: number): TextRange | null {
  for (const match of text.matchAll(WORD)) {
    const range = { start: match.index, end: match.index + match[0].length }
    if (range.start <= offset && offset <= range.end) return range
  }
  return null
}

/** Moves one edge by a whole character. Returns null if the range would become empty or leave the text. */
export function moveEdge(text: string, range: TextRange, edge: keyof TextRange, direction: 1 | -1): TextRange | null {
  const from = range[edge]
  const character = direction === 1 ? Array.from(text.slice(from))[0] : Array.from(text.slice(0, from)).at(-1)
  if (!character) return null
  const moved = { ...range, [edge]: from + direction * character.length }
  return moved.start < moved.end ? moved : null
}
