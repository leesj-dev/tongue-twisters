import { useState, type ReactNode } from 'react'
import { Button } from './Button'
import { NewTwisterForm } from './NewTwisterForm'

/** The result count, with the form for adding a twister for those who can edit. */
export function ListingSummary({ canEdit, children }: { canEdit: boolean; children: ReactNode }) {
  const [adding, setAdding] = useState(false)

  return (
    <>
      <div className="mt-6 mb-3 flex min-h-10 items-center justify-between gap-3">
        <p aria-live="polite" className="text-[17px] font-bold">
          {children}
        </p>
        {canEdit && (
          <Button variant="primary" aria-expanded={adding} onClick={() => setAdding(!adding)}>
            새 문장
          </Button>
        )}
      </div>
      {canEdit && adding && <NewTwisterForm onClose={() => setAdding(false)} />}
    </>
  )
}
