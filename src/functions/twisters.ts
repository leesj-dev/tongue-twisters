import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { editSchema, newTwisterSchema } from '../domain/change'
import { auth, db } from '../server/auth'
import { findContributor } from '../server/contributors'
import { inTransaction } from '../server/database'
import { env } from '../server/env'
import { createTwister, editTwister, findTwisters } from '../server/twisters'

async function currentViewer() {
  const session = await auth.api.getSession({ headers: getRequestHeaders() })
  if (!session) return null
  return { name: session.user.name, contributor: await findContributor(db, session.user.id) }
}

const contributorOnly = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const viewer = await currentViewer()
  if (!viewer?.contributor) throw new Error('편집 권한이 없습니다.')
  return next({ context: { contributor: viewer.contributor } })
})

export const getViewer = createServerFn().handler(currentViewer)
export type Viewer = Awaited<ReturnType<typeof currentViewer>>

export const getTwisters = createServerFn().handler(() => findTwisters(db))

export const addTwister = createServerFn({ method: 'POST' })
  .middleware([contributorOnly])
  .validator(newTwisterSchema)
  .handler(({ data, context }) =>
    inTransaction(env.DATABASE_URL, tx => createTwister(tx, context.contributor.id, data.text)),
  )

export const saveEdit = createServerFn({ method: 'POST' })
  .middleware([contributorOnly])
  .validator(editSchema)
  .handler(({ data, context }) =>
    inTransaction(env.DATABASE_URL, tx => editTwister(tx, context.contributor.id, data)),
  )
