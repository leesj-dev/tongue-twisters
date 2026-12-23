import { neon } from '@neondatabase/serverless'
import { readFile } from 'node:fs/promises'
const sql = neon(process.env.DATABASE_URL)
const rows = JSON.parse(await readFile(process.argv[2] || 'migration/edits-snapshot.json', 'utf8'))
await sql`CREATE TABLE IF NOT EXISTS edits (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)`
for (const { id, revision, payload } of rows) {
  await sql`INSERT INTO edits (id, revision, payload) VALUES (${id}, ${revision}, ${payload}) ON CONFLICT (id) DO NOTHING`
}
console.log(`Imported ${rows.length} rows`)
