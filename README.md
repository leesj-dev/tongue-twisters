# tongue-twisters

혀꼬임 문장과 판본, 각주를 모아둔 사이트입니다.

## 실행

Node.js 20 이상에서 `npm ci` 후 `npm run build`로 글꼴을 준비합니다. Vercel 개발 서버를 쓰려면 `DATABASE_URL`을 설정하고 `npx vercel dev`를 실행합니다.

## 데이터

`public/data.js`에 원본 문장이 있습니다. `edits` 테이블에 별도로 버전과 각주를 저장합니다. 초기 이전용 데이터는 `migration/edits-snapshot.json`에 있습니다. 새 데이터베이스를 만든 뒤 `DATABASE_URL`을 설정하고 `npm run migrate`를 실행합니다. 가져오기는 기존 행을 덮어쓰지 않습니다.

기존 사이트에서 편집한 내용은 이전 시점의 스냅샷입니다. 전환 전에 추가된 편집이 있으면 다시 가져와야 합니다.
