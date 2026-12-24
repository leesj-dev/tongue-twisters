import { and, eq } from 'drizzle-orm'
import { account } from './auth-schema'
import type { Database } from './database'
import { contributors } from './schema'

export type Contributor = { id: number; name: string }

/** Matches the numeric GitHub account ID, which survives username changes. */
export async function findContributor(db: Database, userId: string): Promise<Contributor | null> {
  const [contributor] = await db
    .select({ id: contributors.id, name: contributors.name })
    .from(contributors)
    .innerJoin(account, eq(account.accountId, contributors.githubId))
    .where(and(eq(account.userId, userId), eq(account.providerId, 'github')))
  return contributor ?? null
}

/** Grants a GitHub account the right to edit under this name. */
export async function linkContributor(db: Database, name: string, githubId: string): Promise<void> {
  await db.insert(contributors).values({ name, githubId }).onConflictDoUpdate({ target: contributors.name, set: { githubId } })
}
