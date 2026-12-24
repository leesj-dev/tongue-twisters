import { useRouter } from '@tanstack/react-router'
import { authClient } from '../auth-client'
import type { Viewer } from '../functions/twisters'
import { Button } from './Button'
import { GitHubIcon } from './icons'

export function Account({ viewer }: { viewer: Viewer }) {
  const router = useRouter()

  const signIn = () => authClient.signIn.social({ provider: 'github', callbackURL: window.location.href })
  const signOut = async () => {
    await authClient.signOut()
    await router.invalidate()
  }

  if (!viewer) {
    return (
      <Button variant="onBanner" className="flex shrink-0 items-center gap-2" onClick={signIn}>
        <GitHubIcon />
        GitHub로 로그인
      </Button>
    )
  }
  return (
    <div className="flex items-center gap-3 text-sm sm:shrink-0">
      <span>{viewer.contributor?.name ?? `${viewer.name} · 편집 권한이 없는 계정입니다`}</span>
      <Button variant="onBanner" className="shrink-0" onClick={signOut}>
        로그아웃
      </Button>
    </div>
  )
}
