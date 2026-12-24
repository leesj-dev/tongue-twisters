import { readFile } from 'node:fs/promises'
import { sql } from 'drizzle-orm'
import { integer, pgTable, text } from 'drizzle-orm/pg-core'
import { inTransaction } from '../src/server/database'
import { convertLegacy, importTwisters, type LegacyEdit, type LegacyEntry } from './legacy'

const readJson = async <T>(path: string): Promise<T> => JSON.parse(await readFile(path, 'utf8'))

const editsTable = pgTable('edits', { id: integer().notNull(), revision: integer().notNull(), payload: text().notNull() })

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL을 설정하세요.')

const entries = await readJson<LegacyEntry[]>('legacy/entries.json')

await inTransaction(url, async tx => {
  // Prefer the live table over the snapshot so that edits made after the export are kept.
  const [{ live }] = await tx
    .select({ live: sql<boolean>`to_regclass('public.edits') IS NOT NULL` })
    .from(sql`(SELECT 1) AS probe`)
  const edits = live ? await tx.select().from(editsTable) : await readJson<LegacyEdit[]>('legacy/edits.json')
  await importTwisters(tx, convertLegacy(entries, edits))
  console.log(`문장 ${entries.length}개와 편집 ${edits.length}건을 가져왔습니다. (편집 출처: ${live ? 'edits 테이블' : '스냅샷'})`)
})
