import { neon } from '@neondatabase/serverless'
const sql = neon(process.env.DATABASE_URL)
const send = (res, status, data) => res.status(status).setHeader('Cache-Control', 'no-store').json(data)
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const rows = await sql`SELECT id, revision, payload FROM edits ORDER BY id`
    return send(res, 200, rows)
  }
  if (req.method !== 'POST' || req.headers['x-tt'] !== 'edit') return send(res, 400, {})
  const { id, revision, change: c } = req.body || {}
  const str = (x, n) => typeof x === 'string' && x.length <= n
  if (!Number.isInteger(id) || id < 0 || id >= 307 || !Number.isSafeInteger(revision) || !c) return send(res, 400, {})
  const rows = await sql`SELECT revision, payload FROM edits WHERE id = ${id}`
  if ((rows[0]?.revision || 0) !== revision) return send(res, 409, {})
  const state = JSON.parse(rows[0]?.payload || '{"versions":[],"notes":[]}')
  if (c.type === 'correct' && Number.isInteger(c.slot) && c.slot >= 0 && c.slot < 10000 && str(c.text, 6000) && c.text.trim() && !c.text.includes('*')) {
    state.corrections ??= {}
    state.corrections[c.slot] = c.text.trim()
  } else if (c.type === 'version' && ['이승준', '안진형', '윤현승'].includes(c.author) && str(c.text, 6000) && c.text.trim() && !c.text.includes('*')) {
    state.versions.push([new Date(Date.now() + 32400000).toISOString().slice(0, 10), c.author, c.text.trim()])
  } else if (c.type === 'note' && str(c.word, 120) && c.word.trim() && !c.word.includes('*') && str(c.meaning, 800) && Number.isInteger(c.index) && c.index >= 0 && c.index < 6000) {
    state.notes = state.notes.filter(([w, i]) => w !== c.word || i !== c.index)
    state.notes.push([c.word, c.index, c.meaning.trim()])
  } else return send(res, 400, {})
  const payload = JSON.stringify(state)
  if (payload.length > 150000) return send(res, 413, {})
  const updated = await sql`
    INSERT INTO edits (id, revision, payload)
    VALUES (${id}, ${revision + 1}, ${payload})
    ON CONFLICT (id) DO UPDATE SET revision = EXCLUDED.revision, payload = EXCLUDED.payload
    WHERE edits.revision = ${revision}
    RETURNING id`
  return updated.length ? send(res, 200, { id, revision: revision + 1, payload }) : send(res, 409, {})
}
