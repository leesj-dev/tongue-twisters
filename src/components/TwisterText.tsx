import { Tooltip } from 'radix-ui'
import { useMemo, useState } from 'react'
import { findMatches } from '../domain/listing'
import { segmentText, type Note, type TextPiece } from '../domain/twister'

/** Hangul reads best when words stay whole, but Chinese and Japanese have no spaces to break at. */
const breakingFor = (text: string) =>
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{8}/u.test(text) ? 'break-normal' : 'break-keep'

type Props = { text: string; notes: Note[]; term?: string; className?: string }

export function TwisterText({ text, notes, term = '', className = '' }: Props) {
  const segments = useMemo(() => segmentText(text, notes, findMatches(text, term)), [text, notes, term])
  return (
    <p className={`font-serif leading-[1.75] font-medium tracking-[-.025em] wrap-anywhere whitespace-pre-wrap ${breakingFor(text)} ${className}`}>
      {segments.map(({ note, pieces }, index) =>
        note ? <NoteMark key={index} note={note} pieces={pieces} /> : <Pieces key={index} pieces={pieces} />,
      )}
    </p>
  )
}

function Pieces({ pieces }: { pieces: TextPiece[] }) {
  return pieces.map(({ text, highlighted }, index) =>
    highlighted ? (
      <mark key={index} className="bg-highlight text-inherit">
        {text}
      </mark>
    ) : (
      text
    ),
  )
}

/** Radix tooltips ignore touch, so tapping opens this one explicitly. */
function NoteMark({ note, pieces }: { note: Note; pieces: TextPiece[] }) {
  const [open, setOpen] = useState(false)
  return (
    <Tooltip.Root open={open} onOpenChange={setOpen}>
      <Tooltip.Trigger asChild>
        <span
          role="button"
          tabIndex={0}
          aria-label={`${note.word} ${note.meaning}`}
          className="cursor-help rounded-[3px] underline decoration-[#b58c74] decoration-dotted underline-offset-4 hover:bg-[#f6e7d9] hover:text-[#863c1f] focus:bg-[#f6e7d9] focus:text-[#863c1f]"
          onClick={event => {
            event.preventDefault()
            setOpen(true)
          }}
          onKeyDown={event => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            setOpen(true)
          }}
        >
          <Pieces pieces={pieces} />
          <sup className="text-[.833em] leading-[0] font-extrabold text-[#a44a20] [vertical-align:super] top-0">*</sup>
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          collisionPadding={10}
          className="pointer-events-none z-10 max-w-[min(320px,90vw)] rounded-[10px] bg-[#31231b] px-[15px] py-[11px] text-[15px] leading-[1.55] wrap-anywhere text-white shadow-[0_5px_24px_#29140a20]"
        >
          {note.meaning}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
