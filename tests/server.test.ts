import { readFile } from 'node:fs/promises'
import { beforeEach, describe, expect, test } from 'vitest'
import { convertLegacy, importTwisters } from '../scripts/legacy'
import type { Change } from '../src/domain/change'
import { latestVersion } from '../src/domain/twister'
import { account, user } from '../src/server/auth-schema'
import { findContributor, linkContributor } from '../src/server/contributors'
import type { Database } from '../src/server/database'
import { changes, contributors } from '../src/server/schema'
import { createTwister, editTwister, findTwisters } from '../src/server/twisters'
import { createTestDatabase } from './database'

let db: Database
beforeEach(async () => {
  db = await createTestDatabase()
})

describe('editing', () => {
  let author: number
  let id: number
  beforeEach(async () => {
    ;[{ id: author }] = await db.insert(contributors).values({ name: '이승준' }).returning({ id: contributors.id })
    id = await createTwister(db, author, '처음')
  })

  const edit = (revision: number, change: Change) => db.transaction(tx => editTwister(tx, author, { id, revision, change }))
  const current = async () => (await findTwisters(db))[0]

  test('adds and corrects versions', async () => {
    expect(await edit(0, { type: 'addVersion', text: '둘째' })).toBe('saved')
    expect(await edit(1, { type: 'correctVersion', number: 1, text: '첫째' })).toBe('saved')
    const { revision, versions } = await current()
    expect(revision).toBe(2)
    expect(versions.map(({ number, author, text }) => [number, author, text])).toEqual([
      [1, '이승준', '첫째'],
      [2, '이승준', '둘째'],
    ])
  })

  test('saves, replaces and deletes notes', async () => {
    const key = { word: '처음', occurrence: 0 }
    await edit(0, { type: 'saveNote', ...key, meaning: 'a' })
    await edit(1, { type: 'saveNote', ...key, meaning: 'b' })
    expect((await current()).notes).toEqual([{ ...key, meaning: 'b' }])
    await edit(2, { type: 'deleteNote', ...key })
    expect((await current()).notes).toEqual([])
  })

  test('rejects a stale revision without writing', async () => {
    await edit(0, { type: 'addVersion', text: '둘째' })
    expect(await edit(0, { type: 'addVersion', text: '늦은 수정' })).toBe('conflict')
    expect(latestVersion(await current()).text).toBe('둘째')
  })

  test('rolls back when the version does not exist', async () => {
    await expect(edit(0, { type: 'correctVersion', number: 9, text: 'x' })).rejects.toThrow('no version 9')
    expect((await current()).revision).toBe(0)
  })

  test('logs who changed what and the previous content', async () => {
    await edit(0, { type: 'correctVersion', number: 1, text: '교정' })
    const log = await db.select().from(changes).orderBy(changes.revision)
    expect(log).toHaveLength(2)
    expect(log[1]).toMatchObject({ revision: 1, contributorId: author, previous: '처음', change: { type: 'correctVersion' } })
  })
})

test('only a linked GitHub account is a contributor', async () => {
  await db.insert(user).values([
    { id: 'u1', name: 'a', email: 'a@example.com' },
    { id: 'u2', name: 'b', email: 'b@example.com' },
  ])
  await db.insert(account).values([
    { id: 'a1', userId: 'u1', providerId: 'github', accountId: '100' },
    { id: 'a2', userId: 'u2', providerId: 'github', accountId: '200' },
  ])
  await db.insert(contributors).values([{ name: '이승준' }, { name: '안진형' }])
  await linkContributor(db, '이승준', '100')
  expect(await findContributor(db, 'u1')).toMatchObject({ name: '이승준' })
  expect(await findContributor(db, 'u2')).toBeNull()
})

test('imports the legacy data once, and new twisters continue the numbering', async () => {
  const read = async (path: string) => JSON.parse(await readFile(path, 'utf8'))
  const converted = convertLegacy(await read('legacy/entries.json'), await read('legacy/edits.json'))
  await importTwisters(db, converted)

  const imported = await findTwisters(db)
  expect(imported).toHaveLength(306)
  expect(imported.find(twister => twister.id === 302)?.versions).toHaveLength(5)

  const [{ id: author }] = await db.select().from(contributors)
  expect(await createTwister(db, author, '새 문장')).toBe(307)
  await expect(importTwisters(db, converted)).rejects.toThrow('비어 있지 않아')
})
