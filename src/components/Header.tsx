import type { Twister } from '../domain/twister'
import type { Viewer } from '../functions/twisters'
import { Account } from './Account'
import { Timeline } from './Timeline'

export function Header({ viewer, twisters }: { viewer: Viewer; twisters: Twister[] }) {
  return (
    <header className="overflow-x-clip bg-banner pb-[62px] text-cream">
      <div className="page-width pt-5">
        <div className="flex flex-col items-end gap-4 sm:flex-row-reverse sm:items-start sm:justify-between">
          <Account viewer={viewer} />
          <h1
            lang="en"
            className="self-start font-display text-[clamp(2.9rem,9.4vw,7rem)] leading-[1.06] tracking-[-.055em] whitespace-nowrap sm:pt-7"
          >
            tongue twisters
          </h1>
        </div>
        <Timeline twisters={twisters} />
      </div>
    </header>
  )
}
