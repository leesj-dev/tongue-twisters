# tongue-twisters

혀꼬임 문장과 판본, 각주를 모아둔 사이트입니다. 누구나 볼 수 있고, 등록된 GitHub 계정만 편집할 수 있습니다.

TanStack Start, React, Tailwind CSS, Better Auth, Drizzle을 쓰며 Vercel과 Neon에서 동작합니다.

## 실행

Node.js 24 이상이 필요합니다.

1. `npm ci`
2. `.env.example`을 `.env.local`로 복사하고 값을 채웁니다. 개발할 때는 운영 DB 대신 Neon 브랜치의 주소를 씁니다.
3. `npm run db:migrate`
4. `npm run dev`

GitHub 로그인에는 [OAuth 앱](https://github.com/settings/developers)이 필요합니다. 콜백 주소는 `<사이트 주소>/api/auth/callback/github`입니다. 로컬에서도 로그인하려면 같은 앱에 `http://localhost:3000/api/auth/callback/github`를 추가합니다.

## 구조

- `src/domain`: 화면과 서버가 함께 쓰는 순수 로직과 입력 검증
- `src/server`: DB 스키마, 조회와 수정, 인증
- `src/functions`: 브라우저가 호출하는 서버 함수. 편집 권한을 여기서 검사합니다.
- `src/components`, `src/routes`: 화면
- `migrations`: Drizzle이 만든 SQL. 스키마를 고친 뒤 `npm run db:generate`로 추가합니다.

각주는 판본이 아니라 문장에 속합니다. `(단어, 순번)`으로 위치를 정하므로, 모든 판본에서 같은 단어의 같은 순번에 표시됩니다. 모든 수정은 `changes` 테이블에 이전 내용과 함께 남습니다.

## 편집 권한

`npm run contributor -- <이름> <GitHub 아이디>`로 기여자와 GitHub 계정을 연결합니다. 이름은 화면에 작성자로 표시됩니다.

## 검사

`npm run check`는 타입 검사, 린트, 테스트를 실행합니다. 테스트는 메모리에서 도는 Postgres를 쓰므로 DB 설정이 필요 없습니다.

## 이전 데이터 가져오기

`legacy`에는 ChatGPT 사이트에서 옮겨 온 원본이 있습니다. 비어 있는 새 테이블에 `npm run db:import`를 한 번 실행합니다. DB에 이전 `edits` 테이블이 있으면 스냅샷 대신 그 내용을 씁니다. 이관이 끝나면 `legacy`, `scripts/legacy.ts`, `scripts/import-legacy.ts`와 관련 테스트를 지워도 됩니다.
