import { neon, Pool } from '@neondatabase/serverless'
import { drizzle as drizzleHttp } from 'drizzle-orm/neon-http'
import { drizzle as drizzlePool } from 'drizzle-orm/neon-serverless'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as authSchema from './auth-schema'
import * as contentSchema from './schema'

export const schema = { ...contentSchema, ...authSchema }

/** Any Postgres driver, so that tests and scripts can supply their own. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>

export const connect = (url: string): Database => drizzleHttp(neon(url), { schema })

/** The HTTP driver has no interactive transactions, so writes open a short-lived connection. */
export async function inTransaction<T>(url: string, run: (tx: Database) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: url, max: 1 })
  try {
    return await drizzlePool(pool, { schema }).transaction(run)
  } finally {
    await pool.end()
  }
}
