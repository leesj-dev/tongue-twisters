import { useState } from 'react'
import { sortLabels, type Listing, type Sort } from '../domain/listing'
import { CardsIcon, ListIcon, SearchIcon } from './icons'
import { Select } from './Select'

/** Radix reserves the empty string, so "everyone" needs a value of its own. */
const EVERYONE = '*'

const sortOptions = (Object.keys(sortLabels) as Sort[]).map(value => ({ value, label: sortLabels[value] }))
const viewOptions = [
  { value: 'cards', label: '카드 보기', Icon: CardsIcon },
  { value: 'list', label: '목록 보기', Icon: ListIcon },
] as const

type Props = { listing: Listing; authors: string[]; onChange: (change: Partial<Listing>) => void }

export function ListingControls({ listing, authors, onChange }: Props) {
  const authorOptions = [{ value: EVERYONE, label: '기여자 전체' }, ...authors.map(name => ({ value: name, label: name }))]

  return (
    <search className="relative -mt-[30px] flex flex-wrap items-center gap-1 rounded-[14px] bg-white p-2 shadow-[0_6px_24px_#3a200f24]">
      <SearchField initialValue={listing.q} onChange={q => onChange({ q })} />
      <Select
        variant="plain"
        label="기여자"
        value={listing.author || EVERYONE}
        options={authorOptions}
        onChange={author => onChange({ author: author === EVERYONE ? '' : author })}
        className="h-11 w-[128px] max-md:flex-1"
      />
      <Select
        variant="plain"
        label="정렬"
        value={listing.sort}
        options={sortOptions}
        onChange={sort => onChange({ sort })}
        className="h-11 w-[98px]"
      />
      <div className="ml-1 flex rounded-[10px] bg-[#f3ede5] p-[3px]">
        {viewOptions.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={listing.view === value}
            onClick={() => onChange({ view: value })}
            className="grid h-[38px] w-[42px] place-items-center rounded-lg text-muted hover:text-ink aria-pressed:bg-white aria-pressed:text-brand"
          >
            <Icon />
          </button>
        ))}
      </div>
    </search>
  )
}

/** Keeps its own text because writing Hangul breaks when an input's value lags behind typing. */
function SearchField({ initialValue, onChange }: { initialValue: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(initialValue)

  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-[10px] px-3 text-muted focus-within:outline-2 focus-within:outline-[#c6926f] max-md:flex-[1_0_100%]">
      <SearchIcon />
      <input
        type="search"
        placeholder="단어나 문장 검색"
        aria-label="단어나 문장 검색"
        className="h-full min-w-0 flex-1 text-ink outline-none placeholder:text-muted"
        value={text}
        onChange={event => {
          setText(event.target.value)
          onChange(event.target.value)
        }}
      />
    </label>
  )
}
