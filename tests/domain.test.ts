import { describe, expect, test } from 'vitest'
import { changeSchema } from '../src/domain/change'
import { defaultListing, findMatches, listingSchema, listTwisters } from '../src/domain/listing'
import { moveEdge, wordAt } from '../src/domain/selection'
import { weeklyTimeline } from '../src/domain/timeline'
import { occurrencesOf, segmentText, type Twister } from '../src/domain/twister'

const twister = (id: number, date: string, text: string, author = '이승준'): Twister => ({
  id,
  revision: 0,
  versions: [{ number: 1, date, author, text }],
  notes: [],
})

describe('segmentText', () => {
  const flatten = (...args: Parameters<typeof segmentText>) =>
    segmentText(...args).map(({ note, pieces }) => [note?.meaning ?? null, pieces.map(p => (p.highlighted ? `[${p.text}]` : p.text)).join('')])

  test('annotates only the chosen occurrence', () => {
    expect(flatten('판다가 판다를', [{ word: '판다', occurrence: 1, meaning: '동물' }])).toEqual([
      [null, '판다가 '],
      ['동물', '판다'],
      [null, '를'],
    ])
  })

  test('skips notes whose word is missing from this version', () => {
    expect(flatten('abc', [{ word: 'xyz', occurrence: 0, meaning: '-' }])).toEqual([[null, 'abc']])
  })

  test('prefers the longer note when two overlap', () => {
    const notes = [
      { word: 'ab', occurrence: 0, meaning: 'short' },
      { word: 'abc', occurrence: 0, meaning: 'long' },
    ]
    expect(flatten('abcd', notes)).toEqual([
      ['long', 'abc'],
      [null, 'd'],
    ])
  })

  test('highlights a match that crosses a note boundary', () => {
    const text = '새 판다가 온다'
    expect(flatten(text, [{ word: '판다', occurrence: 0, meaning: '동물' }], findMatches(text, '판다가'))).toEqual([
      [null, '새 '],
      ['동물', '[판다]'],
      [null, '[가] 온다'],
    ])
  })
})

test('occurrences do not overlap', () => {
  expect(occurrencesOf('aaaa', 'aa')).toEqual([0, 2])
  expect(occurrencesOf('abc', '')).toEqual([])
})

describe('listing', () => {
  const twisters = [
    twister(0, '2024-01-01', '나비 (a+b)'),
    twister(1, '2025-01-01', '가나다라마바사', '안진형'),
    twister(2, '2025-01-01', '다 PANDA'),
  ]
  const ids = (options: Partial<typeof defaultListing>) => listTwisters(twisters, { ...defaultListing, ...options }).map(t => t.id)

  test('sorts by the selected criterion', () => {
    expect(ids({})).toEqual([2, 1, 0])
    expect(ids({ sort: 'oldest' })).toEqual([0, 1, 2])
    expect(ids({ sort: 'alphabetical' })).toEqual([1, 0, 2])
    expect(ids({ sort: 'shortest' })).toEqual([1, 2, 0])
  })

  test('sorts by the latest version date rather than the first version date', () => {
    const revised = twister(3, '2020-01-01', '원문')
    revised.versions.push({ number: 2, date: '2026-01-01', author: '이승준', text: '새 버전' })
    const items = [...twisters, revised]
    expect(listTwisters(items, defaultListing).map(t => t.id)).toEqual([3, 2, 1, 0])
    expect(listTwisters(items, { ...defaultListing, sort: 'oldest' }).map(t => t.id)).toEqual([0, 1, 2, 3])
  })

  test('orders same-day entries by creation order in both directions', () => {
    const items = [twister(10, '2026-12-28', '먼저'), twister(11, '2026-12-28', '나중')]
    expect(listTwisters(items, defaultListing).map(t => t.id)).toEqual([11, 10])
    expect(listTwisters(items, { ...defaultListing, sort: 'oldest' }).map(t => t.id)).toEqual([10, 11])
  })

  test('filters by author and by literal, case-insensitive text', () => {
    expect(ids({ author: '안진형' })).toEqual([1])
    expect(ids({ q: ' panda ' })).toEqual([2])
    expect(ids({ q: '(a+b)' })).toEqual([0])
  })

  test('falls back to defaults for a malformed URL', () => {
    expect(listingSchema.parse({ sort: 'nope', view: 3 })).toEqual(defaultListing)
  })
})

test('the timeline includes empty weeks and marks new years', () => {
  const weeks = weeklyTimeline([twister(0, '2024-12-18', 'a'), twister(1, '2025-01-05', 'b'), twister(2, '2025-01-06', 'c')])
  expect(weeks.map(week => [week.label, week.newYear])).toEqual([
    ['2024.12.16 – 12.22 · 1개', '2024'],
    ['2024.12.23 – 12.29 · 0개', undefined],
    ['2024.12.30 – 2025.01.05 · 1개', undefined],
    ['2025.01.06 – 01.12 · 1개', '2025'],
  ])
})

describe('selection', () => {
  test('finds the word at an offset', () => {
    expect(wordAt('안녕, 세계!', 5)).toEqual({ start: 4, end: 6 })
    expect(wordAt('a  .  b', 3)).toBeNull()
  })

  test('moves by whole characters and never becomes empty', () => {
    expect(moveEdge('a😀b', { start: 0, end: 1 }, 'end', 1)).toEqual({ start: 0, end: 3 })
    expect(moveEdge('ab', { start: 0, end: 1 }, 'end', -1)).toBeNull()
    expect(moveEdge('ab', { start: 0, end: 1 }, 'start', -1)).toBeNull()
  })
})

test('rejects blank or oversized changes', () => {
  expect(changeSchema.safeParse({ type: 'addVersion', text: '  ' }).success).toBe(false)
  expect(changeSchema.safeParse({ type: 'addVersion', text: 'a'.repeat(6001) }).success).toBe(false)
  expect(changeSchema.safeParse({ type: 'saveNote', word: 'a', occurrence: 0, meaning: '' }).success).toBe(false)
})
