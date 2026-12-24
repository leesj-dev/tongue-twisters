import { Tooltip } from 'radix-ui'
import type { Listing } from '../domain/listing'
import type { Twister } from '../domain/twister'
import { TwisterCard } from './TwisterCard'

type Props = { twisters: Twister[]; view: Listing['view']; term: string; canEdit: boolean }

export function TwisterGrid({ twisters, view, term, canEdit }: Props) {
  if (!twisters.length) return <p className="py-[60px] text-center">검색 결과가 없습니다.</p>

  return (
    <Tooltip.Provider delayDuration={0} skipDelayDuration={0}>
      <div
        className={`grid items-start gap-[18px] max-md:gap-3 ${view === 'cards' ? 'md:grid-cols-2' : ''} grid-cols-[minmax(0,1fr)]`}
      >
        {twisters.map(twister => (
          <TwisterCard key={twister.id} twister={twister} term={term} canEdit={canEdit} />
        ))}
      </div>
    </Tooltip.Provider>
  )
}
