import { and, eq, max } from 'drizzle-orm'
import type { Change, Edit, EditResult } from '../domain/change'
import type { Twister } from '../domain/twister'
import type { Database } from './database'
import { changes, notes, twisters, versions } from './schema'

export async function findTwisters(db: Database): Promise<Twister[]> {
  const rows = await db.query.twisters.findMany({
    columns: { id: true, revision: true },
    where: eq(twisters.hidden, false),
    orderBy: twisters.id,
    with: {
      versions: {
        columns: { number: true, date: true, text: true },
        orderBy: versions.number,
        with: { contributor: { columns: { name: true } } },
      },
      notes: { columns: { word: true, occurrence: true, meaning: true }, orderBy: [notes.word, notes.occurrence] },
    },
  })
  return rows.map(row => ({
    ...row,
    versions: row.versions.map(({ contributor, ...version }) => ({ ...version, author: contributor.name })),
  }))
}

const todayInSeoul = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })

export async function createTwister(tx: Database, contributorId: number, text: string): Promise<number> {
  const [{ id }] = await tx.insert(twisters).values({}).returning({ id: twisters.id })
  await tx.insert(versions).values({ twisterId: id, number: 1, date: todayInSeoul(), contributorId, text })
  await tx.insert(changes).values({ twisterId: id, revision: 0, contributorId, change: { type: 'addVersion', text } })
  return id
}

/** Must run in a transaction: claiming the revision locks the twister until the change is written. */
export async function editTwister(tx: Database, contributorId: number, edit: Edit): Promise<EditResult> {
  const { id, revision, change } = edit
  const [claimed] = await tx
    .update(twisters)
    .set({ revision: revision + 1 })
    .where(and(eq(twisters.id, id), eq(twisters.revision, revision)))
    .returning({ id: twisters.id })
  if (!claimed) return 'conflict'

  const previous = await applyChange(tx, id, contributorId, change)
  await tx.insert(changes).values({ twisterId: id, revision: revision + 1, contributorId, change, previous })
  return 'saved'
}

/** Returns the content that was replaced, or null when the change only adds something. */
async function applyChange(tx: Database, id: number, contributorId: number, change: Change): Promise<string | null> {
  switch (change.type) {
    case 'addVersion': {
      const [{ last }] = await tx.select({ last: max(versions.number) }).from(versions).where(eq(versions.twisterId, id))
      const number = (last ?? 0) + 1
      await tx.insert(versions).values({ twisterId: id, number, date: todayInSeoul(), contributorId, text: change.text })
      return null
    }
    case 'correctVersion': {
      const target = and(eq(versions.twisterId, id), eq(versions.number, change.number))
      const [current] = await tx.select({ text: versions.text }).from(versions).where(target)
      if (!current) throw new Error(`Twister ${id} has no version ${change.number}`)
      await tx.update(versions).set({ text: change.text }).where(target)
      return current.text
    }
    case 'saveNote': {
      const { word, occurrence, meaning } = change
      const previous = await findMeaning(tx, id, change)
      await tx
        .insert(notes)
        .values({ twisterId: id, word, occurrence, meaning })
        .onConflictDoUpdate({ target: [notes.twisterId, notes.word, notes.occurrence], set: { meaning } })
      return previous
    }
    case 'deleteNote': {
      const previous = await findMeaning(tx, id, change)
      await tx.delete(notes).where(noteTarget(id, change))
      return previous
    }
  }
}

type NoteKey = { word: string; occurrence: number }

const noteTarget = (id: number, { word, occurrence }: NoteKey) =>
  and(eq(notes.twisterId, id), eq(notes.word, word), eq(notes.occurrence, occurrence))

async function findMeaning(tx: Database, id: number, key: NoteKey): Promise<string | null> {
  const [note] = await tx.select({ meaning: notes.meaning }).from(notes).where(noteTarget(id, key))
  return note?.meaning ?? null
}
