import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import styles from '../styles.css?url'

const title = 'tongue twisters'
const description = '혀꼬임 문장과 판본, 각주를 모아둔 사이트입니다.'
// Link previews need absolute addresses.
const siteUrl = 'https://ttt.leesj.me'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width,initial-scale=1' },
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: siteUrl },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:locale', content: 'ko_KR' },
      { property: 'og:image', content: `${siteUrl}/og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'tongue twisters. 그를 졸라 고르곤졸라 피자를 고르곤 했다.' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: styles },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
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
