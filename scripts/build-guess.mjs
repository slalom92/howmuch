// "이거 얼마게?" 아파트 문제 목록을 만든다:  npm run guess
//
// 연봉 모아 집 사기(/apt/)가 쓰는 public/data/apt/<시도>.json (npm run apt 로 만든 국토교통부 실거래가 정리본)에서
// 전용 84㎡ 거래가 많은 이름 있는 단지만 골라 src/pages/guess/apt-pool.json 에 넣는다.
// 실거래가 자료를 새로 받으면(npm run apt) 이 스크립트도 다시 돌린다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const meta = JSON.parse(readFileSync(path.join(root, 'src/pages/apt/apt-data.json'), 'utf8'))
const REGIONS = [
  { code: '11', take: 120 }, // 서울
  { code: '41', take: 80 }, // 경기
]
const MIN_DEALS = 25 // 84㎡ 거래가 이만큼은 있어야 값이 흔들리지 않는다

const out = []
for (const r of REGIONS) {
  const file = path.join(root, 'public/data/apt', `${r.code}.json`)
  if (!existsSync(file)) {
    console.warn(`[guess] ${file} 이 없어 건너뜁니다 (npm run apt 먼저)`)
    continue
  }
  const d = JSON.parse(readFileSync(file, 'utf8'))
  const short = meta.sido.find((s) => s.code === r.code)?.short || d.sido
  const list = d.apts
    .map(([name, sgg, dong, built, p84, n84, l84]) => ({ name, sgg: d.sgg[sgg]?.name || '', dong, built, p84, n84, l84 }))
    .filter((a) => a.p84 && a.n84 >= MIN_DEALS && a.name && !a.name.startsWith('('))
    .sort((a, b) => b.n84 - a.n84)
    .slice(0, r.take)
  for (const a of list) out.push([`${r.code}-${a.sgg}-${a.dong}-${a.name}`, a.name, short, a.sgg, a.dong, a.built || 0, a.p84, a.n84, a.l84])
  console.log(`[guess] ${short} ${list.length}개 단지`)
}

const body = {
  note: '[id, 단지, 시도, 시군구, 동, 준공연도, 84㎡ 최근 1년 가중 중간값(만 원), 거래 건수, 최근 거래월] — scripts/build-guess.mjs 가 만든다',
  from: meta.from,
  to: meta.to,
  updated: meta.updated,
  apts: out,
}
writeFileSync(path.join(root, 'src/pages/guess/apt-pool.json'), JSON.stringify(body))
console.log(`[guess] src/pages/guess/apt-pool.json 에 ${out.length}개를 넣었습니다`)
