import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import type { EditResult } from '../domain/change'

const messages = {
  conflict: '다른 수정이 있습니다. 내용을 복사한 뒤 새로고침하세요.',
  failed: '저장하지 못했습니다. 로그인 상태와 연결을 확인하세요.',
}

/** Runs a save, reloads the twisters on success, and keeps the form open with a message otherwise. */
export function useSave(onSaved: () => void) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save(request: () => Promise<EditResult>) {
    setSaving(true)
    setError('')
    try {
      if ((await request()) === 'conflict') return setError(messages.conflict)
      await router.invalidate()
      onSaved()
    } catch {
      setError(messages.failed)
    } finally {
      setSaving(false)
    }
  }

  return { save, saving, error, setError }
}
