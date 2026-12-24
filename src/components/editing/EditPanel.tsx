import { useState } from 'react'
import type { Change } from '../../domain/change'
import { latestVersion, type Twister } from '../../domain/twister'
import { saveEdit } from '../../functions/twisters'
import { Select } from '../Select'
import { useSave } from '../useSave'
import { NoteForm } from './NoteForm'
import { TextForm } from './TextForm'

const modes = { add: '새 버전 추가', correct: '기존 판본 교정', notes: '각주 관리' }
type Mode = keyof typeof modes
const modeOptions = (Object.keys(modes) as Mode[]).map(value => ({ value, label: modes[value] }))

/** What each editing form needs from the panel. */
export type FormProps = {
  text: string
  saving: boolean
  error: string
  onError: (message: string) => void
  onSubmit: (change: Change) => void
  onCancel: () => void
}

type Props = { twister: Twister; onClose: () => void; onSaved: () => void }

export function EditPanel({ twister, onClose, onSaved }: Props) {
  const latest = latestVersion(twister)
  const [mode, setMode] = useState<Mode>('add')
  const [chosenNumber, setChosenNumber] = useState(latest.number)
  const { save, saving, error, setError } = useSave(onSaved)

  const number = mode === 'add' ? latest.number : chosenNumber
  const form: FormProps = {
    text: twister.versions.find(version => version.number === number)!.text,
    saving,
    error,
    onError: setError,
    onSubmit: change => save(() => saveEdit({ data: { id: twister.id, revision: twister.revision, change } })),
    onCancel: onClose,
  }
  const changeMode = (next: Mode) => {
    setMode(next)
    setError('')
  }

  return (
    <div className="relative mt-2.5 cursor-auto border-t border-[#eee4da] py-3" onClick={event => event.stopPropagation()}>
      <div className="mt-[7px] mb-2.5 flex flex-wrap gap-2">
        <Select label="편집 방식" value={mode} options={modeOptions} onChange={changeMode} className="h-[42px] flex-[1_1_148px]" />
        {mode !== 'add' && (
          <Select
            label="판본"
            value={String(number)}
            options={twister.versions.map(version => ({ value: String(version.number), label: `v${version.number}` }))}
            onChange={value => setChosenNumber(Number(value))}
            className="h-[42px] flex-[1_1_125px]"
          />
        )}
      </div>
      {mode === 'notes' ? (
        <NoteForm key={number} notes={twister.notes} {...form} />
      ) : (
        <TextForm key={`${mode}-${number}`} correcting={mode === 'correct' ? number : null} {...form} />
      )}
    </div>
  )
}
