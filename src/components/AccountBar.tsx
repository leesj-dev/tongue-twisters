import { useRouter } from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'
import { authClient } from '../auth-client'
import type { Viewer } from '../functions/twisters'
import { Button } from './Button'
import { NewTwisterForm } from './NewTwisterForm'

export function AccountBar({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
  const router = useRouter()
  const [adding, setAdding] = useState(false)

  const signIn = () => authClient.signIn.social({ provider: 'github', callbackURL: window.location.href })
  const signOut = async () => {
    await authClient.signOut()
    await router.invalidate()
  }

  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="mr-auto">{children}</div>
        {viewer ? (
          <>
            <span className="text-sm text-muted">
              {viewer.contributor?.name ?? `${viewer.name} · 편집 권한이 없는 계정입니다`}
            </span>
            <TextButton onClick={signOut}>로그아웃</TextButton>
            {viewer.contributor && (
              <Button variant="primary" aria-expanded={adding} onClick={() => setAdding(!adding)}>
                새 문장
              </Button>
            )}
          </>
        ) : (
          <TextButton onClick={signIn}>GitHub로 로그인</TextButton>
        )}
      </div>
      {adding && viewer?.contributor && <NewTwisterForm onClose={() => setAdding(false)} />}
    </>
  )
}

function TextButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="rounded-md p-1 text-sm text-brand hover:underline">
      {children}
    </button>
  )
}
