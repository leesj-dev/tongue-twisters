import { cp, copyFile, mkdir } from 'node:fs/promises'
await mkdir('public/noto', { recursive: true })
await cp('node_modules/@fontsource/noto-serif-kr/files', 'public/noto/files', { recursive: true, filter: path => !path.includes('/files/') || path.endsWith('-500-normal.woff2') })
let css = await (await import('node:fs/promises')).readFile('node_modules/@fontsource/noto-serif-kr/500.css', 'utf8')
css = css.replace(/format\('woff2'\),\s*url\([^)]+\) format\('woff'\)/g, "format('woff2')")
await (await import('node:fs/promises')).writeFile('public/noto/500.css', css)
await copyFile('node_modules/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2','public/WantedSansVariable.woff2')
