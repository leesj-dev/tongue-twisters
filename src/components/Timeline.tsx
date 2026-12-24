import { useMemo, useState } from 'react'
import { weeklyTimeline, type Week } from '../domain/timeline'
import type { Twister } from '../domain/twister'

export function Timeline({ twisters }: { twisters: Twister[] }) {
  const weeks = useMemo(() => weeklyTimeline(twisters), [twisters])
  const [active, setActive] = useState<Week | null>(null)
  const peak = Math.max(1, ...weeks.map(week => week.count))

  return (
    <section
      aria-label="주별 문장 수"
      className="relative mt-4 rounded-[14px] border border-[#e6dfd7] bg-white px-5 py-[15px] max-[540px]:p-3.5"
    >
      <p className="pointer-events-none absolute top-1 right-4 text-xs font-medium text-muted">{active?.label}</p>
      <div className="overflow-x-auto">
        <div className="flex pt-[15px] pb-[25px]" style={{ minWidth: weeks.length * 4 }}>
          {weeks.map(week => (
            <button
              key={week.key}
              type="button"
              aria-label={week.label}
              className={`group relative flex h-[84px] min-w-0 flex-1 items-end border-b border-[#d8cabe] hover:bg-[#e8d8c8] focus:bg-[#e8d8c8] ${week.newYear ? 'shadow-[inset_1px_0_#e4dbd2]' : ''}`}
              onMouseEnter={() => setActive(week)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(week)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(week)}
            >
              {week.newYear && <span className="absolute top-[89px] left-0 text-xs leading-tight text-muted">{week.newYear}</span>}
              <span
                className="w-[calc(100%-1px)] rounded-t-[3px] bg-bar group-hover:bg-[#452419] group-focus:bg-[#452419]"
                style={{ height: `${(100 * week.count) / peak}%` }}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
