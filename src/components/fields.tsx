import type { ComponentProps, ReactNode } from 'react'

export function TextArea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={`my-[7px] block w-full resize-y rounded-[9px] border border-[#dacfc8] bg-white p-2.5 ${className}`}
      {...props}
    />
  )
}

/** Enough rows to show the text without letting it take over the screen. */
export const rowsFor = (text: string) => Math.max(4, Math.min(14, Math.ceil(text.length / 25)))

export const Hint = ({ children }: { children: ReactNode }) => (
  <p className="text-[13px] wrap-anywhere text-[#725345]">{children}</p>
)

export const ErrorMessage = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="text-[13px] text-[#983928]">
    {children}
  </p>
)

export const Actions = ({ children }: { children: ReactNode }) => (
  <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2">{children}</div>
)

/** Avoids React form actions because they reset the fields, which would discard the input when a save fails. */
export function Form({ onSubmit, ...props }: Omit<ComponentProps<'form'>, 'onSubmit'> & { onSubmit: () => void }) {
  return (
    <form
      onSubmit={event => {
        event.preventDefault()
        onSubmit()
      }}
      {...props}
    />
  )
}
