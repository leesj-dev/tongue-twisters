import { formatDate, type Twister } from '../domain/twister'
import { TwisterText } from './TwisterText'

export function VersionHistory({ twister }: { twister: Twister }) {
  return (
    <ol className="relative mt-2.5 border-t border-[#eee4da] pt-[21px] pl-2">
      {twister.versions.map(({ number, author, date, text }) => (
        <li
          key={number}
          className="relative border-l border-[#d7c5b6] pb-6 pl-[19px] before:absolute before:top-[5px] before:-left-[5px] before:size-[9px] before:rounded-full before:bg-[#b99d87] before:ring-3 before:ring-white last:border-transparent last:pb-3 last:before:bg-brand"
        >
          <strong className="mr-2.5 text-brand">v{number}</strong>
          <span className="text-[13.33px] text-muted">
            {author} · {formatDate(date)}
          </span>
          <TwisterText text={text} notes={twister.notes} className="mt-2 text-base" />
        </li>
      ))}
    </ol>
  )
}
