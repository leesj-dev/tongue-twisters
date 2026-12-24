import { useMemo, useState } from 'react'
import { weeklyTimeline, type Week } from '../domain/timeline'
import type { Twister } from '../domain/twister'

export function Timeline({ twisters }: { twisters: Twister[] }) {
  const weeks = useMemo(() => weeklyTimeline(twisters), [twisters])
  const [active, setActive] = useState<Week | null>(null)
  const peak = Math.max(1, ...weeks.map(week => week.count))

  return (
    <section aria-label="주별 문장 수" className="relative mt-10 pb-[26px] max-sm:mt-7">
      <p className="pointer-events-none absolute right-0 bottom-full text-[13px] font-medium text-banner-muted">
        {active?.label}
      </p>
      <div className="flex">
        {weeks.map(week => (
          <button
            key={week.key}
            type="button"
            aria-label={week.label}
            className="group relative flex h-[68px] min-w-0 flex-1 items-end border-b border-[#6b4a37] hover:bg-cream/15 focus:bg-cream/15"
            onMouseEnter={() => setActive(week)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(week)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(week)}
          >
            {week.newYear && (
              <span className="absolute top-full left-0 pt-2 text-[13px] leading-tight text-banner-muted">
                {week.newYear}
              </span>
            )}
            <span
              className="w-3/4 bg-bar group-hover:bg-cream group-focus:bg-cream"
              style={{ height: `${(100 * week.count) / peak}%` }}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
