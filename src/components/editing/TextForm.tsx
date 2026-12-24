import { useState } from 'react'
import { limits } from '../../domain/change'
import { Button } from '../Button'
import { Actions, ErrorMessage, Form, Hint, rowsFor, TextArea } from '../fields'
import type { FormProps } from './EditPanel'

/** `correcting` is the version number to overwrite, or null to add a new version. */
type Props = FormProps & { correcting: number | null }

export function TextForm({ correcting, text, saving, error, onError, onSubmit, onCancel }: Props) {
  const [draft, setDraft] = useState(text)

  function submit() {
    const next = draft.trim()
    if (!next || next === text) return onError('변경된 본문을 입력하세요.')
    if (correcting === null) return onSubmit({ type: 'addVersion', text: next })
    if (confirm('새 버전 없이 이 판본을 교정할까요?')) onSubmit({ type: 'correctVersion', number: correcting, text: next })
  }

  return (
    <Form onSubmit={submit}>
      <Hint>
        {correcting === null
          ? '저장하면 내 이름으로 새 버전이 공개됩니다.'
          : '선택한 판본을 직접 교정합니다. 날짜와 기여자는 유지됩니다.'}
      </Hint>
      <TextArea
        aria-label="본문"
        maxLength={limits.text}
        rows={rowsFor(text)}
        value={draft}
        onChange={event => setDraft(event.target.value)}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <Actions>
        <Button onClick={onCancel}>취소</Button>
        <Button type="submit" variant="primary" disabled={saving}>
          저장
        </Button>
      </Actions>
    </Form>
  )
}
