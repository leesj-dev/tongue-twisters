import { z } from 'zod'

export const limits = { text: 6000, word: 120, meaning: 800 } as const

const text = z.string().trim().min(1).max(limits.text)
const id = z.int().nonnegative()

export const newTwisterSchema = z.object({ text })

export const changeSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('addVersion'), text }),
  z.object({ type: z.literal('correctVersion'), number: z.int().positive(), text }),
  z.object({
    type: z.literal('saveNote'),
    word: z.string().min(1).max(limits.word).refine(word => word.trim() !== ''),
    occurrence: z.int().nonnegative(),
    meaning: z.string().trim().min(1).max(limits.meaning),
  }),
  z.object({
    type: z.literal('deleteNote'),
    word: z.string().min(1).max(limits.word),
    occurrence: z.int().nonnegative(),
  }),
])
export type Change = z.infer<typeof changeSchema>

/** `revision` is the one the editor was looking at; a stale one is rejected instead of overwriting. */
export const editSchema = z.object({ id, revision: z.int().nonnegative(), change: changeSchema })
export type Edit = z.infer<typeof editSchema>

export type EditResult = 'saved' | 'conflict'
