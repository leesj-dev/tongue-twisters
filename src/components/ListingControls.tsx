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
    <search className="mt-6 flex gap-2.5 max-md:mt-4 max-md:flex-wrap max-md:gap-[7px]">
      <SearchField initialValue={listing.q} onChange={q => onChange({ q })} />
      <Select
        label="기여자"
        value={listing.author || EVERYONE}
        options={authorOptions}
        onChange={author => onChange({ author: author === EVERYONE ? '' : author })}
        className="h-[46px] w-[135px] max-md:flex-1"
      />
      <Select
        label="정렬"
        value={listing.sort}
        options={sortOptions}
        onChange={sort => onChange({ sort })}
        className="h-[46px] w-[109px] max-md:w-[94px]"
      />
      <div className="flex">
        {viewOptions.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={listing.view === value}
            onClick={() => onChange({ view: value })}
            className="grid h-[46px] w-[45px] place-items-center border border-control bg-white text-[#342821] first:rounded-l-[11px] last:-ml-px last:rounded-r-[11px] hover:bg-[#eee4da] aria-pressed:bg-[#f7e1d5] aria-pressed:text-[#622612] max-md:w-[39px]"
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
    <label className="flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-[11px] border border-control bg-white px-3.5 text-[#342821] focus-within:outline-3 focus-within:outline-[#c6926f] max-md:flex-[1_0_100%]">
      <SearchIcon />
      <input
        type="search"
        placeholder="단어나 문장 검색"
        aria-label="단어나 문장 검색"
        className="h-full min-w-0 flex-1 outline-none placeholder:text-[#83776e]"
        value={text}
        onChange={event => {
          setText(event.target.value)
          onChange(event.target.value)
        }}
      />
    </label>
  )
}
