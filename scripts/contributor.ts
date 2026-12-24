import { connect } from '../src/server/database'
import { linkContributor } from '../src/server/contributors'

const [name, login] = process.argv.slice(2)
const url = process.env.DATABASE_URL
if (!name || !login || !url) throw new Error('사용법: DATABASE_URL을 설정하고 npm run contributor -- <이름> <GitHub 아이디>')

const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`)
if (!response.ok) throw new Error(`GitHub 계정을 찾지 못했습니다: ${login} (${response.status})`)
const { id } = (await response.json()) as { id: number }

await linkContributor(connect(url), name, String(id))
console.log(`${name} 님을 GitHub 계정 ${login}(${id})에 연결했습니다.`)
