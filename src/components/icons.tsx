import type { SVGProps } from 'react'

function Icon(props: SVGProps<SVGSVGElement>) {
  return <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} className="shrink-0" {...props} />
}

export const SearchIcon = () => (
  <Icon width={21} height={21} viewBox="0 0 24 24">
    <circle cx={10} cy={10} r={7} />
    <path d="m15 15 6 6" />
  </Icon>
)
export const ChevronIcon = () => (
  <Icon width={16} height={16} strokeWidth={1.5}>
    <path d="m4 6 4 4 4-4" />
  </Icon>
)
export const CardsIcon = () => (
  <Icon width={18} height={18} fill="currentColor" stroke="none">
    <path d="M0 0h8v8H0zm10 0h8v8h-8zM0 10h8v8H0zm10 0h8v8h-8z" />
  </Icon>
)
export const ListIcon = () => (
  <Icon width={18} height={18}>
    <path d="M0 3h18M0 9h18M0 15h18" />
  </Icon>
)
export const PencilIcon = () => (
  <Icon width={16} height={16} viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 5.5l4 4M3 21l4.8-1.1L21 6.7a2.83 2.83 0 0 0-4-4L3.9 16z" />
  </Icon>
)
