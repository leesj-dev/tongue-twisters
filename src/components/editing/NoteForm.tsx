import { useState } from 'react'
import { limits } from '../../domain/change'
import { occurrencesOf, type Note, type TextRange } from '../../domain/twister'
import { Button } from '../Button'
import { Actions, ErrorMessage, Form, Hint, rowsFor, TextArea } from '../fields'
import { Select } from '../Select'
import type { FormProps } from './EditPanel'
import { WordPicker } from './WordPicker'

const NEW_NOTE = 'new'
const NOTHING: Note = { word: '', occurrence: -1, meaning: '' }

export function NoteForm({ notes, text, saving, error, onError, onSubmit, onCancel }: FormProps & { notes: Note[] }) {
  const [draft, setDraft] = useState(NOTHING)

  const findExisting = (target: Pick<Note, 'word' | 'occurrence'>) =>
    notes.findIndex(note => note.word === target.word && note.occurrence === target.occurrence)
  const existing = findExisting(draft)

  function choose(note: Note) {
    setDraft(note)
    onError('')
  }

  function selectRange({ start, end }: TextRange) {
    const word = text.slice(start, end)
    const target = { word, occurrence: occurrencesOf(text, word).indexOf(start) }
    choose({ ...target, meaning: notes[findExisting(target)]?.meaning ?? '' })
  }

  function submit() {
    const { word, occurrence, meaning } = draft
    if (!word.trim() || occurrence < 0 || word.length > limits.word || !meaning.trim()) {
      return onError('단어와 뜻을 확인하세요.')
    }
    onSubmit({ type: 'saveNote', word, occurrence, meaning })
  }

  function remove() {
    const { word, occurrence } = draft
    if (confirm('모든 판본에서 이 각주를 삭제할까요?')) onSubmit({ type: 'deleteNote', word, occurrence })
  }

  return (
    <Form onSubmit={submit}>
      <Hint>
        본문에서 단어를 탭하거나 드래그해 선택하세요. 목록에서 기존 각주도 선택할 수 있습니다. 모든 판본에서 같은 단어의 같은 순번에
        반영됩니다.
      </Hint>
      <WordPicker text={text} rows={rowsFor(text)} onSelect={selectRange} />
      <Select
        label="각주"
        value={existing < 0 ? NEW_NOTE : String(existing)}
        options={[
          { value: NEW_NOTE, label: '새 각주' },
          ...notes.map(({ word, occurrence, meaning }, index) => ({
            value: String(index),
            label: `${word} (${occurrence + 1}) · ${meaning.slice(0, 16)}`,
          })),
        ]}
        onChange={value => choose(value === NEW_NOTE ? NOTHING : notes[Number(value)])}
        className="my-2.5 h-[42px] w-full"
      />
      <TextArea
        aria-label="뜻"
        placeholder="선택한 단어의 뜻"
        maxLength={limits.meaning}
        rows={2}
        value={draft.meaning}
        onChange={event => setDraft({ ...draft, meaning: event.target.value })}
      />
      {draft.word && (
        <Hint>
          {draft.word} · {draft.occurrence + 1}번째
        </Hint>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <Actions>
        {existing >= 0 && (
          <Button variant="danger" className="mr-auto" disabled={saving} onClick={remove}>
            각주 삭제
          </Button>
        )}
        <Button onClick={onCancel}>취소</Button>
        <Button type="submit" variant="primary" disabled={saving}>
          저장
        </Button>
      </Actions>
    </Form>
  )
}
