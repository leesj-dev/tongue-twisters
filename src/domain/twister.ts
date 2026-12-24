export type Note = { word: string; occurrence: number; meaning: string }
export type Version = { number: number; date: string; author: string; text: string }
export type Twister = { id: number; revision: number; versions: Version[]; notes: Note[] }

export type TextRange = { start: number; end: number }
export type TextPiece = { text: string; highlighted: boolean }
export type TextSegment = { note?: Note; pieces: TextPiece[] }

export const latestVersion = (twister: Twister) => twister.versions.at(-1)!
export const firstDate = (twister: Twister) => twister.versions[0].date
export const authorsOf = (twister: Twister) => [...new Set(twister.versions.map(v => v.author))]
export const characterCount = (text: string) => Array.from(text).length
export const formatDate = (date: string) => date.replaceAll('-', '.')

/** Start offsets of every non-overlapping occurrence of `word`. */
export function occurrencesOf(text: string, word: string): number[] {
  const starts: number[] = []
  if (!word) return starts
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) starts.push(at)
  return starts
}

/** Notes belong to the twister, so a note only appears in versions containing its word that many times. */
function locateNotes(text: string, notes: Note[]) {
  const located = notes
    .flatMap(note => {
      const start = occurrencesOf(text, note.word)[note.occurrence]
      return start === undefined ? [] : [{ note, start, end: start + note.word.length }]
    })
    .sort((a, b) => a.start - b.start || b.end - a.end)

  let covered = 0
  return located.filter(({ start, end }) => {
    if (start < covered) return false
    covered = end
    return true
  })
}

function splitByHighlights(text: string, { start, end }: TextRange, highlights: TextRange[]): TextPiece[] {
  const pieces: TextPiece[] = []
  const push = (from: number, to: number, highlighted: boolean) => {
    if (from < to) pieces.push({ text: text.slice(from, to), highlighted })
  }
  let cursor = start
  for (const highlight of highlights) {
    const from = Math.max(cursor, highlight.start)
    const to = Math.min(end, highlight.end)
    if (from >= to) continue
    push(cursor, from, false)
    push(from, to, true)
    cursor = to
  }
  push(cursor, end, false)
  return pieces
}

/** Splits text into plain and annotated segments, each divided by search highlights. */
export function segmentText(text: string, notes: Note[], highlights: TextRange[] = []): TextSegment[] {
  const segments: TextSegment[] = []
  const push = (range: TextRange, note?: Note) => {
    const pieces = splitByHighlights(text, range, highlights)
    if (pieces.length) segments.push({ note, pieces })
  }
  let cursor = 0
  for (const { note, start, end } of locateNotes(text, notes)) {
    push({ start: cursor, end: start })
    push({ start, end }, note)
    cursor = end
  }
  push({ start: cursor, end: text.length })
  return segments
}
