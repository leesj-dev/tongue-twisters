import { memo, useState, type MouseEvent } from 'react'
import { authorsOf, firstDate, formatDate, latestVersion, type Twister } from '../domain/twister'
import { EditPanel } from './editing/EditPanel'
import { ChevronIcon, PencilIcon } from './icons'
import { TwisterText } from './TwisterText'
import { VersionHistory } from './VersionHistory'

const isLong = (text: string) => text.length > 300 || text.split('\n').length > 8

/** Clicks meant for a control or a text selection should not toggle the card. */
const isPlainClick = (event: MouseEvent) =>
  !(event.target as Element).closest('button, [role=button], form') && !getSelection()?.toString()

type Props = { twister: Twister; term: string; canEdit: boolean }

export const TwisterCard = memo(function TwisterCard({ twister, term, canEdit }: Props) {
  const [showsHistory, setShowsHistory] = useState(false)
  const [showsAll, setShowsAll] = useState(false)
  const [editing, setEditing] = useState(false)
  const [savedCount, setSavedCount] = useState(0)

  const { text } = latestVersion(twister)
  const versionCount = twister.versions.length
  const hasHistory = versionCount > 1
  const collapsible = !term && isLong(text)
  const collapsed = collapsible && !showsAll && !showsHistory

  const toggleHistory = () => setShowsHistory(!showsHistory)

  return (
    <article
      onClick={hasHistory ? event => isPlainClick(event) && toggleHistory() : undefined}
      className={`relative flex min-h-[156px] min-w-0 flex-col rounded-[14px] border border-line bg-white px-[26px] pt-6 pb-3.5 shadow-[0_2px_8px_#3a200f0a] max-md:min-h-[140px] max-md:px-5 max-md:pt-5 max-md:pb-3 ${hasHistory ? 'cursor-pointer hover:border-[#cdb5a4]' : ''}`}
    >
      {savedCount > 0 && <div key={savedCount} className="pointer-events-none absolute inset-0 -z-0 animate-flash rounded-[inherit]" />}
      <TwisterText
        text={text}
        notes={twister.notes}
        term={term}
        className={`relative mb-4 text-[1.3rem] max-md:text-[1.15rem] ${collapsed ? 'line-clamp-8' : ''}`}
      />
      {collapsible && !showsHistory && (
        <button
          type="button"
          onClick={() => setShowsAll(!showsAll)}
          className="relative -mt-1.5 mb-2 self-start rounded-[9px] p-1 text-sm text-brand hover:bg-[#eee4da]"
        >
          {showsAll ? '접기' : '더 보기'}
        </button>
      )}
      <footer className="relative mt-auto flex min-h-9 flex-wrap items-center gap-2 text-sm text-muted tabular-nums">
        <span className="font-semibold text-[#4a382e]">{authorsOf(twister).join(' · ')}</span>
        <time dateTime={firstDate(twister)} className="mr-auto">
          {formatDate(firstDate(twister))}
        </time>
        {hasHistory && (
          <button
            type="button"
            aria-expanded={showsHistory}
            aria-label={showsHistory ? '버전 접기' : '버전 펼치기'}
            onClick={toggleHistory}
            className="flex h-7 items-center gap-1 rounded-full bg-tint px-2.5 text-[13px] font-semibold text-[#86391a] hover:bg-[#f0dccd] aria-expanded:[&>svg]:rotate-180"
          >
            v{versionCount}
            <ChevronIcon />
          </button>
        )}
        {canEdit && (
          <button
            type="button"
            title="편집"
            aria-label="편집"
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
            className="-mr-[7px] grid h-9 w-[34px] place-items-center rounded-[9px] hover:bg-[#eee4da] hover:text-[#79371c] aria-expanded:bg-[#eee4da] aria-expanded:text-[#873e21]"
          >
            <PencilIcon />
          </button>
        )}
      </footer>
      {showsHistory && <VersionHistory twister={twister} />}
      {editing && (
        <EditPanel
          twister={twister}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            setSavedCount(count => count + 1)
          }}
        />
      )}
    </article>
  )
})
