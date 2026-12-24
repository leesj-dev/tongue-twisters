import { relations } from 'drizzle-orm'
import { boolean, date, integer, jsonb, pgTable, primaryKey, serial, text, timestamp } from 'drizzle-orm/pg-core'
import type { Change } from '../domain/change'

/** People credited as authors. Only those with a GitHub account ID can edit. */
export const contributors = pgTable('contributors', {
  id: serial().primaryKey(),
  name: text().notNull().unique(),
  githubId: text('github_id').unique(),
})

export const twisters = pgTable('twisters', {
  id: serial().primaryKey(),
  revision: integer().notNull().default(0),
  hidden: boolean().notNull().default(false),
})

const twisterId = () =>
  integer('twister_id')
    .notNull()
    .references(() => twisters.id, { onDelete: 'cascade' })
const contributorId = () =>
  integer('contributor_id')
    .notNull()
    .references(() => contributors.id)

export const versions = pgTable(
  'versions',
  {
    twisterId: twisterId(),
    number: integer().notNull(),
    date: date({ mode: 'string' }).notNull(),
    contributorId: contributorId(),
    text: text().notNull(),
  },
  table => [primaryKey({ columns: [table.twisterId, table.number] })],
)

export const notes = pgTable(
  'notes',
  {
    twisterId: twisterId(),
    word: text().notNull(),
    occurrence: integer().notNull(),
    meaning: text().notNull(),
  },
  table => [primaryKey({ columns: [table.twisterId, table.word, table.occurrence] })],
)

/** Audit log. `previous` holds the text or meaning that the change replaced. */
export const changes = pgTable(
  'changes',
  {
    twisterId: twisterId(),
    revision: integer().notNull(),
    contributorId: contributorId(),
    change: jsonb().$type<Change>().notNull(),
    previous: text(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [primaryKey({ columns: [table.twisterId, table.revision] })],
)

export const twisterRelations = relations(twisters, ({ many }) => ({
  versions: many(versions),
  notes: many(notes),
}))
export const versionRelations = relations(versions, ({ one }) => ({
  twister: one(twisters, { fields: [versions.twisterId], references: [twisters.id] }),
  contributor: one(contributors, { fields: [versions.contributorId], references: [contributors.id] }),
}))
export const noteRelations = relations(notes, ({ one }) => ({
  twister: one(twisters, { fields: [notes.twisterId], references: [twisters.id] }),
}))
