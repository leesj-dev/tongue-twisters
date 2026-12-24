import { memo, useState, type MouseEvent } from 'react'
import { authorsOf, firstDate, formatDate, latestVersion, type Twister } from '../domain/twister'
import { EditPanel } from './editing/EditPanel'
import { PencilIcon } from './icons'
import { TwisterText } from './TwisterText'
import { VersionHistory } from './VersionHistory'

const isLong = (text: string) => text.length > 180 || text.split('\n').length > 5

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
      className={`relative flex min-h-[184px] min-w-0 flex-col rounded-[14px] border bg-white px-6 pt-6 pb-3 shadow-[0_2px_5px_#2f1c0e06] max-md:px-[17px] max-md:pt-[19px] max-md:pb-2.5 ${showsHistory ? 'border-[#c3a38c]' : 'border-line'} ${hasHistory ? 'cursor-pointer hover:border-[#bca48c]' : ''}`}
    >
      {savedCount > 0 && <div key={savedCount} className="pointer-events-none absolute inset-0 -z-0 animate-flash rounded-[inherit]" />}
      <TwisterText
        text={text}
        notes={twister.notes}
        term={term}
        className={`relative mb-4 text-[1.23rem] max-md:text-[1.1rem] ${collapsed ? 'line-clamp-5' : ''}`}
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
      <footer className="relative mt-auto flex min-h-9 flex-wrap items-center gap-1 text-sm font-medium text-[#80746a] tabular-nums max-md:text-[13px]">
        <time dateTime={firstDate(twister)}>{formatDate(firstDate(twister))}</time>
        <span className="ml-auto font-[550] text-[#614d41]">{authorsOf(twister).join(' · ')}</span>
        {hasHistory ? (
          <button
            type="button"
            aria-expanded={showsHistory}
            aria-label={showsHistory ? '버전 접기' : '버전 펼치기'}
            onClick={toggleHistory}
            className="flex h-9 items-center gap-1.5 rounded-[9px] p-[5px] text-[13px] after:size-1.5 after:-translate-y-0.5 after:rotate-45 after:border-r-[1.5px] after:border-b-[1.5px] hover:bg-[#eee4da] aria-expanded:after:translate-y-0.5 aria-expanded:after:rotate-225"
          >
            v{versionCount}
          </button>
        ) : (
          <span className="p-[5px] text-[13px]">v1</span>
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
