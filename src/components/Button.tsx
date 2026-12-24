import type { ComponentProps } from 'react'

const variants = {
  primary: 'min-w-[clamp(82px,9vw,110px)] border-brand-dark bg-brand-dark text-white',
  secondary: 'min-w-[clamp(82px,9vw,110px)] border-[#ded6ce] bg-white',
  onBanner: 'border-transparent bg-cream/12 text-cream hover:bg-cream/20',
  danger: 'border-transparent bg-white text-[#983928]',
}

type Props = ComponentProps<'button'> & { variant?: keyof typeof variants }

export function Button({ variant = 'secondary', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`h-10 rounded-[9px] border px-3 text-sm font-[550] hover:brightness-94 disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
