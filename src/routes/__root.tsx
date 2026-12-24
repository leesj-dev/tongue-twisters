import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import styles from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width,initial-scale=1' },
      { title: 'tongue twisters' },
    ],
    links: [{ rel: 'stylesheet', href: styles }],
  }),
  component: Document,
  errorComponent: () => <Message>문장을 불러오지 못했습니다. 새로고침해 주세요.</Message>,
  notFoundComponent: () => <Message>페이지를 찾을 수 없습니다.</Message>,
})

function Document() {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  )
}

function Message({ children }: { children: string }) {
  return <p className="py-16 text-center">{children}</p>
}
