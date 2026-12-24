import { Select as Radix } from 'radix-ui'
import { ChevronIcon } from './icons'

type Props<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}

export function Select<T extends string>({ label, value, options, onChange, className = '' }: Props<T>) {
  return (
    <Radix.Root value={value} onValueChange={next => onChange(next as T)}>
      <Radix.Trigger
        aria-label={label}
        className={`flex min-w-0 items-center justify-between gap-2.5 rounded-[11px] border border-control bg-white px-[13px] text-[15px] text-[#342821] shadow-[0_1px_2px_#45382a06] hover:border-[#aa9e95] data-[state=open]:border-[#aa9e95] max-md:gap-1 max-md:px-[9px] ${className}`}
      >
        <span className="truncate">
          <Radix.Value />
        </span>
        <ChevronIcon />
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          position="popper"
          sideOffset={4}
          collisionPadding={12}
          className="z-10 max-h-[min(40dvh,270px)] max-w-[calc(100vw-24px)] min-w-[max(164px,var(--radix-select-trigger-width))] overflow-hidden rounded-xl border border-[#dfd6ce] bg-white p-1 text-[#342821] shadow-[0_5px_24px_#41271819]"
        >
          <Radix.Viewport>
            {options.map(option => (
              <Radix.Item
                key={option.value}
                value={option.value}
                className="cursor-pointer rounded-md px-2 py-[9px] text-[15px] leading-normal font-[450] outline-none data-[highlighted]:bg-tint data-[highlighted]:text-[#7b351c] data-[state=checked]:font-bold"
              >
                <Radix.ItemText>{option.label}</Radix.ItemText>
              </Radix.Item>
            ))}
          </Radix.Viewport>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
