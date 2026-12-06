// "오늘의 돈 뉴스" 목록 페이지들을 data/news.json 으로 다시 만든다:  node scripts/build-news.mjs
//
// data/news.json: 글 목록 (새 글이 맨 앞). 한 항목 = { date: "YYYY-MM-DD", slug: "YYYY-MM-DD-영문", tag: "분야", title, summary }
//   새 글을 올리면 public/news/<slug>/index.html 을 만들고, 이 파일 맨 앞에 항목 하나를 넣은 뒤 이 스크립트를 돌린다.
//
// 만드는 것
//   public/news/index.html            최근 두 달의 글 + 달별 모아 보기 링크 (<!-- news:list --> 와 <!-- /news:list --> 사이만 다시 쓴다)
//   public/news/archive/YYYY-MM/      달마다 한 페이지. 머리(head)와 메뉴·바닥글은 public/news/index.html 을 본떠 만든다
//   index.html (사이트 첫 화면)       최근 글 세 편 카드 (<!-- news:home --> 와 <!-- /news:home --> 사이만 다시 쓴다)
// 지난 달 보관 페이지는 이 스크립트가 통째로 다시 쓰므로 손으로 고치지 않는다.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://donmeter.com'
const HUB = path.join(ROOT, 'public/news/index.html')
const DATA = path.join(ROOT, 'data/news.json')
const RECENT_MONTHS = 2
const HOME = path.join(ROOT, 'index.html')
const HOME_CARDS = 3
const HOME_MARK = /( *)<!-- news:home[^>]*-->[\s\S]*?<!-- \/news:home -->/
const WEEKDAY = '일월화수목금토'
const START = /( *)<!-- news:list[^>]*-->[\s\S]*?<!-- \/news:list -->/

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const jsonStr = (t) => JSON.stringify(String(t)).slice(1, -1)

// ---------- 글 목록 읽고 확인 ----------
const items = JSON.parse(fs.readFileSync(DATA, 'utf8'))
const problems = []
const seen = new Set()
for (const it of items) {
  for (const k of ['date', 'slug', 'tag', 'title', 'summary']) if (!it[k]) problems.push(`${it.slug || '?'}: ${k} 가 비어 있어요`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(it.date || '')) problems.push(`${it.slug}: date 형식이 YYYY-MM-DD 가 아니에요`)
  if (seen.has(it.slug)) problems.push(`${it.slug}: 두 번 들어 있어요`)
  seen.add(it.slug)
  if (!fs.existsSync(path.join(ROOT, 'public/news', it.slug, 'index.html'))) problems.push(`${it.slug}: public/news/${it.slug}/index.html 이 없어요`)
}
for (const name of fs.readdirSync(path.join(ROOT, 'public/news'))) {
  if (/^\d{4}-\d{2}-\d{2}-/.test(name) && !seen.has(name)) problems.push(`${name}: 글 폴더는 있는데 data/news.json 에 없어요`)
}
if (problems.length) {
  console.error('[news] 고칠 것:\n  ' + problems.join('\n  '))
  process.exit(1)
}

// 날짜 내림차순 (같은 날이면 news.json 순서대로)
const list = items.map((it, i) => ({ ...it, i })).sort((a, b) => (a.date === b.date ? a.i - b.i : a.date < b.date ? 1 : -1))

const months = []
for (const it of list) {
  const key = it.date.slice(0, 7)
  let m = months[months.length - 1]
  if (!m || m.key !== key) months.push((m = { key, y: +key.slice(0, 4), mo: +key.slice(5, 7), items: [] }))
  m.items.push(it)
}
const monthLabel = (m) => `${m.y}년 ${m.mo}월`
const archiveUrl = (m) => `/news/archive/${m.key}/`

// ---------- 조각 ----------
function row(it, latest) {
  const d = new Date(it.date + 'T00:00:00Z')
  const md = `${d.getUTCMonth() + 1}.${String(d.getUTCDate()).padStart(2, '0')}`
  return `          <li${latest ? ' class="is-latest"' : ''}>
            <time datetime="${it.date}">${md}<small>${WEEKDAY[d.getUTCDay()]}</small></time>
            <div>
              <span class="news-tag">${esc(it.tag)}</span>
              <a href="/news/${it.slug}/">${esc(it.title)}</a>
              <p>${esc(it.summary)}</p>
            </div>
          </li>`
}

function section(m, { heading = true, latestFirst = false } = {}) {
  const head = heading
    ? `\n        <h2>${monthLabel(m)} <span class="news-month__count">${m.items.length}편</span></h2>`
    : ''
  return `      <section class="news-month">${head}
        <ol class="news-list">
${m.items.map((it, i) => row(it, latestFirst && i === 0)).join('\n')}
        </ol>
      </section>`
}

function archiveNav(current) {
  const lis = months
    .map((m) => {
      const here = current && m.key === current.key
      return `          <li><a href="${archiveUrl(m)}"${here ? ' aria-current="page"' : ''}>${monthLabel(m)} <span>${m.items.length}편</span></a></li>`
    })
    .join('\n')
  return `      <nav class="news-archive" aria-label="달별로 모아 보기">
        <h2>달별로 모아 보기</h2>
        <ul>
${lis}
        </ul>
      </nav>`
}

const block = (inner) =>
  `      <!-- news:list 여기부터 아래 표시까지는 scripts/build-news.mjs 가 data/news.json 으로 다시 쓴다. 손으로 고치지 말 것 -->
      <div class="news-filter" data-news-filter hidden></div>
${inner}
      <!-- /news:list -->`

// ---------- 목록 페이지 ----------
let hub = fs.readFileSync(HUB, 'utf8')
if (!START.test(hub)) {
  console.error('[news] public/news/index.html 에 <!-- news:list --> … <!-- /news:list --> 표시가 없어요')
  process.exit(1)
}
const recent = months.slice(0, RECENT_MONTHS)
hub = hub.replace(START, () =>
  block(recent.map((m, i) => section(m, { latestFirst: i === 0 })).join('\n') + '\n\n' + archiveNav(null)),
)
fs.writeFileSync(HUB, hub)

// ---------- 달별 보관 페이지 ----------
function setMeta(html, attr, name, value) {
  const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`${name} 메타가 없어요`)
  return html.replace(re, (_, a, b) => a + esc(value) + b)
}

const base = hub
for (const [i, m] of months.entries()) {
  const url = SITE + archiveUrl(m)
  const title = `${monthLabel(m)} 오늘의 돈 뉴스: 큰돈 뉴스 ${m.items.length}편을 내 월급으로 다시 계산`
  const tags = [...new Set(m.items.map((it) => it.tag))]
  const desc = `${monthLabel(m)}에 올린 오늘의 돈 뉴스 ${m.items.length}편 모음입니다. ${tags.join(', ')} 소식의 큰돈을 연봉 4,500만 원 직장인의 월급과 시간으로 다시 계산했어요.`
  let h = base
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} | 돈미터</title>`)
  h = setMeta(h, 'name', 'description', desc)
  h = setMeta(h, 'property', 'og:title', title)
  h = setMeta(h, 'property', 'og:description', desc)
  h = setMeta(h, 'property', 'og:url', url)
  h = setMeta(h, 'name', 'twitter:title', title)
  h = setMeta(h, 'name', 'twitter:description', desc)
  h = setMeta(h, 'name', 'keywords', `오늘의 돈 뉴스, ${monthLabel(m)} 돈 뉴스, ${tags.join(', ')}, 돈미터`)
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  h = h.replace(/("headline": ")[^"]*(")/, `$1${jsonStr(title)}$2`)
  h = h.replace(/("description": ")[^"]*(",\s*"inLanguage")/, `$1${jsonStr(desc)}$2`)
  h = h.replace(/("url": ")https:\/\/donmeter\.com\/news\/(")/, `$1${url}$2`)
  // 이 페이지는 "오늘의 돈 뉴스" 목록 자체가 아니므로 메뉴의 현재 위치 표시는 뺀다 (sync-menu.mjs 와 같은 결과)
  h = h.replace(/ aria-current="page"/g, '')
  // 보관 페이지는 목록뿐이라 검색 결과에는 넣지 않고(noindex), 안의 글 링크는 따라가게 둔다(follow)
  h = h.replace('<link rel="canonical"', '<meta name="robots" content="noindex, follow" />\n    <link rel="canonical"')
  h = h.replace(/<h1>[^<]*<\/h1>/, `<h1>${monthLabel(m)} 오늘의 돈 뉴스</h1>`)
  h = h.replace(
    /<p class="lede">[\s\S]*?<\/p>/,
    `<p class="lede">${monthLabel(m)}에 올린 글 ${m.items.length}편이에요. 가장 최근 글은 <a href="/news/">오늘의 돈 뉴스</a>에서 볼 수 있어요.</p>`,
  )
  const newer = months[i - 1]
  const older = months[i + 1]
  const pager = `      <nav class="news-pager" aria-label="다른 달">
        ${older ? `<a href="${archiveUrl(older)}" rel="prev">← ${monthLabel(older)}</a>` : '<span></span>'}
        <a href="/news/">최근 글 보기</a>
        ${newer ? `<a href="${archiveUrl(newer)}" rel="next">${monthLabel(newer)} →</a>` : '<span></span>'}
      </nav>`
  h = h.replace(START, () => block(section(m, { heading: false }) + '\n\n' + pager + '\n\n' + archiveNav(m)))
  const dir = path.join(ROOT, 'public/news/archive', m.key)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), h)
}

// ---------- 첫 화면 카드 ----------
let home = fs.readFileSync(HOME, 'utf8')
if (!HOME_MARK.test(home)) {
  console.error('[news] index.html 에 <!-- news:home --> … <!-- /news:home --> 표시가 없어 첫 화면 카드는 건너뜁니다')
} else {
  const cards = list.slice(0, HOME_CARDS).map((it) => {
    const d = new Date(it.date + 'T00:00:00Z')
    const md = `${d.getUTCMonth() + 1}.${String(d.getUTCDate()).padStart(2, '0')} ${WEEKDAY[d.getUTCDay()]}`
    return `            <li>
              <a href="/news/${it.slug}/">
                <span class="home-news__meta"><span class="home-news__tag">${esc(it.tag)}</span><time datetime="${it.date}">${md}</time></span>
                <strong>${esc(it.title)}</strong>
                <span class="home-news__sum">${esc(it.summary)}</span>
              </a>
            </li>`
  })
  home = home.replace(HOME_MARK, (_, sp) =>
    `${sp}<!-- news:home 여기부터 아래 표시까지는 scripts/build-news.mjs 가 data/news.json 의 최근 글로 다시 쓴다 -->
${sp}<ul class="home-news__list">
${cards.join('\n')}
${sp}</ul>
${sp}<!-- /news:home -->`,
  )
  fs.writeFileSync(HOME, home)
}

console.log(`[news] 글 ${list.length}편: 목록 페이지(최근 ${recent.length}달)와 달별 보관 페이지 ${months.length}개를 다시 썼습니다`)
