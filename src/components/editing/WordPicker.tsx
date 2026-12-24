import { useState, useSyncExternalStore, type MouseEvent } from 'react'
import { moveEdge, wordAt } from '../../domain/selection'
import type { TextRange } from '../../domain/twister'
import { TextArea } from '../fields'

type Props = { text: string; rows: number; onSelect: (range: TextRange) => void }

const TOUCH_QUERY = '(any-pointer: coarse), (max-width: 700px)'

function useTouchLayout() {
  return useSyncExternalStore(
    notify => {
      const query = matchMedia(TOUCH_QUERY)
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    () => matchMedia(TOUCH_QUERY).matches,
    () => false,
  )
}

/** Selecting text by dragging is awkward on touch screens, so those pick whole words by tapping. */
export function WordPicker(props: Props) {
  return useTouchLayout() ? <TapPicker {...props} /> : <DragPicker {...props} />
}

function DragPicker({ text, rows, onSelect }: Props) {
  return (
    <TextArea
      readOnly
      aria-label="본문"
      rows={rows}
      value={text}
      onSelect={event => {
        const { selectionStart: start, selectionEnd: end } = event.currentTarget
        if (start < end) onSelect({ start, end })
      }}
    />
  )
}

const adjustments = [
  { label: '시작 −', edge: 'start', direction: -1 },
  { label: '시작 +', edge: 'start', direction: 1 },
  { label: '끝 −', edge: 'end', direction: -1 },
  { label: '끝 +', edge: 'end', direction: 1 },
] as const

function TapPicker({ text, onSelect }: Props) {
  const [range, setRange] = useState<TextRange | null>(null)

  function select(next: TextRange | null) {
    if (!next) return
    setRange(next)
    onSelect(next)
  }

  const { start, end } = range ?? { start: 0, end: 0 }
  return (
    <>
      <p
        className="my-[7px] rounded-[9px] bg-[#faf6f2] p-3.5 font-serif text-lg leading-[1.8] font-medium wrap-anywhere whitespace-pre-wrap select-none"
        onClick={event => {
          const offset = textOffsetAt(event)
          if (offset !== null) select(wordAt(text, offset))
        }}
      >
        {text.slice(0, start)}
        <mark className="bg-highlight text-inherit">{text.slice(start, end)}</mark>
        {text.slice(end)}
      </p>
      {range && (
        <div className="my-2 flex gap-1">
          {adjustments.map(({ label, edge, direction }) => (
            <button
              key={label}
              type="button"
              className="flex-1 rounded-[9px] border border-[#d6c6b9] bg-white px-0.5 py-2.5 text-sm text-[#532d1a]"
              onClick={() => select(moveEdge(text, range, edge, direction))}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/** Character offset under the pointer, counted from the start of the clicked element. */
function textOffsetAt({ clientX, clientY, currentTarget }: MouseEvent): number | null {
  const caret = caretAt(clientX, clientY)
  if (!caret || !currentTarget.contains(caret.node)) return null
  const before = document.createRange()
  before.selectNodeContents(currentTarget)
  before.setEnd(caret.node, caret.offset)
  return before.toString().length
}

function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  if ('caretPositionFromPoint' in document) {
    const position = document.caretPositionFromPoint(x, y)
    return position && { node: position.offsetNode, offset: position.offset }
  }
  // Safari before 18.4
  const range = (document as Document).caretRangeFromPoint(x, y)
  return range && { node: range.startContainer, offset: range.startOffset }
}
