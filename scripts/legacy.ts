import { sql } from 'drizzle-orm'
import { occurrencesOf, type Note, type Twister } from '../src/domain/twister'
import type { Database } from '../src/server/database'
import { contributors, notes, twisters, versions } from '../src/server/schema'

type LegacyNote = [word: string, meaning: string]
type LegacyVersion = [date: string, author: string, markedText: string, notes: LegacyNote[]]
export type LegacyEntry = [date: string, text: string, people: string[], notes: LegacyNote[], history: LegacyVersion[], length: number]
export type LegacyEdit = { id: number; revision: number; payload: string }
type LegacyPayload = {
  versions: [date: string, author: string, text: string][]
  notes: [word: string, occurrence: number, meaning: string][]
  corrections?: Record<string, string>
}

const withoutMarks = (text: string) => text.replaceAll('*', '')

/** The old text marks the end of each annotated word with `*`, in the same order as its notes. */
function readNotes([, , marked, legacyNotes]: LegacyVersion): Note[] {
  const plain = withoutMarks(marked)
  let cursor = 0
  return legacyNotes.map(([word, meaning]) => {
    const mark = marked.indexOf('*', cursor)
    cursor = mark + 1
    const start = withoutMarks(marked.slice(0, mark)).length - word.length
    return { word, occurrence: occurrencesOf(plain, word).indexOf(start), meaning }
  })
}

/** Later notes on the same word replace earlier ones, and an empty meaning deletes the note. */
function mergeNotes(all: Note[]): Note[] {
  const merged = new Map(all.map(note => [JSON.stringify([note.word, note.occurrence]), note]))
  return [...merged.values()].filter(note => note.meaning)
}

function convertEntry(entry: LegacyEntry, id: number, edit?: LegacyEdit): Twister {
  const history = entry[4]
  const payload: LegacyPayload = edit ? JSON.parse(edit.payload) : { versions: [], notes: [] }
  const texts = [...history.map(([date, author, marked]) => [date, author, withoutMarks(marked)]), ...payload.versions]
  return {
    id,
    revision: edit?.revision ?? 0,
    versions: texts.map(([date, author, text], index) => ({
      number: index + 1,
      date,
      author,
      text: payload.corrections?.[index] ?? text,
    })),
    notes: mergeNotes([
      ...history.flatMap(readNotes),
      ...payload.notes.map(([word, occurrence, meaning]) => ({ word, occurrence, meaning })),
    ]),
  }
}

export function convertLegacy(entries: LegacyEntry[], edits: LegacyEdit[]): Twister[] {
  const editById = new Map(edits.map(edit => [edit.id, edit]))
  return entries.map((entry, id) => convertEntry(entry, id, editById.get(id)))
}

/** The old site never displayed this entry. */
const HIDDEN_ID = 8

export async function importTwisters(tx: Database, converted: Twister[]): Promise<void> {
  if (await tx.$count(twisters)) throw new Error('twisters 테이블이 비어 있지 않아 가져오기를 중단했습니다.')

  const names = [...new Set(converted.flatMap(twister => twister.versions.map(version => version.author)))]
  await tx.insert(contributors).values(names.map(name => ({ name }))).onConflictDoNothing()
  const people = await tx.select({ id: contributors.id, name: contributors.name }).from(contributors)
  const contributorIds = new Map(people.map(({ id, name }) => [name, id]))

  await tx.insert(twisters).values(converted.map(({ id, revision }) => ({ id, revision, hidden: id === HIDDEN_ID })))
  await tx.insert(versions).values(
    converted.flatMap(({ id, versions }) =>
      versions.map(({ author, ...version }) => ({ ...version, twisterId: id, contributorId: contributorIds.get(author)! })),
    ),
  )
  await tx.insert(notes).values(converted.flatMap(({ id, notes }) => notes.map(note => ({ ...note, twisterId: id }))))
  await tx.execute(sql`SELECT setval(pg_get_serial_sequence('twisters', 'id'), (SELECT max(id) FROM twisters))`)
}
