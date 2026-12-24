import { firstDate, formatDate, type Twister } from './twister'

const DAY = 86_400_000
const WEEK = 7 * DAY

export type Week = { key: string; count: number; label: string; newYear?: string }

function mondayOf(date: string): number {
  const time = Date.parse(`${date}T00:00:00Z`)
  return time - ((new Date(time).getUTCDay() + 6) % 7) * DAY
}

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10)

function weekLabel(start: string, end: string, count: number) {
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  return `${formatDate(start)} – ${formatDate(sameYear ? end.slice(5) : end)} · ${count}개`
}

/** Counts new twisters per week, including the empty weeks in between. */
export function weeklyTimeline(twisters: Twister[]): Week[] {
  if (!twisters.length) return []
  const mondays = twisters.map(twister => mondayOf(firstDate(twister)))
  const counts = new Map<number, number>()
  for (const monday of mondays) counts.set(monday, (counts.get(monday) ?? 0) + 1)

  const weeks: Week[] = []
  const last = Math.max(...mondays)
  let previousYear = ''
  for (let monday = Math.min(...mondays); monday <= last; monday += WEEK) {
    const start = isoDate(monday)
    const year = start.slice(0, 4)
    const count = counts.get(monday) ?? 0
    weeks.push({
      key: start,
      count,
      label: weekLabel(start, isoDate(monday + 6 * DAY), count),
      newYear: year === previousYear ? undefined : year,
    })
    previousYear = year
  }
  return weeks
}
