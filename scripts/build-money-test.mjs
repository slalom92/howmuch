// 돈 성향 테스트 유형별 공유 페이지를 만든다:  npm run money-test
//
// 카카오톡·X·페이스북은 자바스크립트를 실행하지 않고 HTML 의 og 태그만 읽는다. 그래서 /money-test/?t=SIAW 로 공유하면
// 모든 유형이 같은 미리보기로 보인다. 유형마다 public/money-test/<코드>/index.html 을 두고
// 그 유형의 og 이미지(public/og/money-test/<코드>.png)와 문구를 넣은 뒤, 사람이 열면 바로 /money-test/?t=코드 로 넘긴다.
// 검색에는 /money-test/ 하나만 나오도록 noindex 와 canonical 을 단다 (사이트맵에서도 빠진다).
// 유형 이름이나 한 줄 소개(src/pages/money-test/types.js)를 바꾸면 다시 돌린다. og 이미지는 따로 만든다.
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { TYPES, CODES, axesOfCode } from '../src/pages/money-test/types.js'

const SITE = 'https://donmeter.com'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

for (const code of CODES) {
  const t = TYPES[code]
  const slug = code.toLowerCase()
  const to = `/money-test/?t=${code}`
  const tags = axesOfCode(code).map((x) => x.pick.label).join('·')
  const title = `나의 돈 성향은 ${t.emoji} ${t.name} | 돈미터 돈 성향 테스트`
  const desc = `${t.line}. ${tags} 유형이에요. 너는 어떤 유형이야? 12문항, 1분이면 알 수 있어요.`
  const html = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <!-- scripts/build-money-test.mjs 가 만든 공유용 페이지: 미리보기(og)만 보여 주고 테스트 화면으로 넘긴다 -->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${SITE}/money-test/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="돈미터" />
    <meta property="og:locale" content="ko_KR" />
    <meta property="og:url" content="${SITE}/money-test/${slug}/" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${SITE}/og/money-test/${slug}.png" />
    <meta property="og:image:width" content="1600" />
    <meta property="og:image:height" content="800" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${SITE}/og/money-test/${slug}.png" />
    <meta http-equiv="refresh" content="0; url=${to}" />
    <script>location.replace(${JSON.stringify(to)})</script>
  </head>
  <body>
    <p><a href="${to}">${esc(t.emoji)} ${esc(t.name)} 결과 보기</a></p>
  </body>
</html>
`
  const dir = path.join(process.cwd(), 'public', 'money-test', slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'index.html'), html)
}
console.log(`[money-test] 유형 공유 페이지 ${CODES.length}개를 public/money-test/ 에 만들었습니다`)
