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
export const GitHubIcon = () => (
  <Icon width={18} height={18} viewBox="0 0 16 16" fill="currentColor" stroke="none">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
  </Icon>
)
