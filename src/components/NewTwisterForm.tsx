import { useState } from 'react'
import { limits } from '../domain/change'
import { addTwister } from '../functions/twisters'
import { Button } from './Button'
import { Actions, ErrorMessage, Form, TextArea } from './fields'
import { useSave } from './useSave'

export function NewTwisterForm({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('')
  const { save, saving, error } = useSave(onClose)

  const submit = () =>
    save(async () => {
      await addTwister({ data: { text } })
      return 'saved'
    })

  return (
    <Form onSubmit={submit} className="mb-4 rounded-[14px] border border-line bg-white px-6 py-4">
      <TextArea
        autoFocus
        rows={4}
        maxLength={limits.text}
        aria-label="새 문장"
        placeholder="새 문장"
        value={text}
        onChange={event => setText(event.target.value)}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <Actions>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="primary" disabled={saving || !text.trim()}>
          추가
        </Button>
      </Actions>
    </Form>
  )
}
