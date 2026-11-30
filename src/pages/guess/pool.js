// "이거 얼마게?" 문제 창고: 돈미터 다른 계산기가 이미 출처를 달아 정리한 자료에서만 문제를 만든다 (지어낸 값 없음)
//
// - 아파트: ./apt-pool.json (scripts/build-guess.mjs 가 /apt/ 실거래가 자료에서 뽑는다)
// - 자동차: ../car/cars.js (엔카 중고 시세 보도)
// - 프로야구: ../kbo/kbo.js (KBO·구단 연봉 발표 보도)
// - 골프: ../klpga, ../kpga, ../pga, ../lpga (시즌 상금 결산 보도)
// - 구독료: ../subscription/subscription.js (공식 요금표·보도)
// 각 자료가 바뀌면 문제도 저절로 바뀐다. answer 는 모두 원 단위.
import APT from './apt-pool.json'
import { CARS, USED_AS_OF } from '../car/cars.js'
import { PLAYERS as KBO_PLAYERS, TEAM_BY_ID, SEASON as KBO_SEASON } from '../kbo/kbo.js'
import KLPGA_T from '../klpga/klpga.js'
import KPGA_T from '../kpga/kpga.js'
import PGA_T from '../pga/pga.js'
import LPGA_T from '../lpga/lpga.js'
import { SERVICES, CATEGORIES as SUB_CATS, AS_OF as SUB_AS_OF } from '../subscription/subscription.js'
import { APT as APT_PATH, CAR, KBO, SUBSCRIPTION } from '../../lib/menu.js'

const ym = (s) => s.replace('-', '년 ').replace(/^(\d{4})년 0?/, '$1년 ') + '월'

// 하루 문제 순서 (카테고리마다 하루 한 문제)
export const CATS = [
  { id: 'apt', label: '아파트', title: '부동산', emoji: '🏢' },
  { id: 'car', label: '중고차', title: '중고차', emoji: '🚗' },
  { id: 'kbo', label: '야구 연봉', title: '야구 연봉', emoji: '⚾' },
  { id: 'golf', label: '골프 상금', title: '골프 상금', emoji: '⛳' },
  { id: 'sub', label: '구독료', title: '구독료', emoji: '📺' },
]
export const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c]))

const aptQs = APT.apts.map(([id, name, sido, sgg, dong, built, p84, n84]) => ({
  id: `apt:${id}`,
  cat: 'apt',
  title: name,
  detail: `${sido} ${sgg} ${dong}${built ? ` · ${built}년 준공` : ''} · 전용 84㎡`,
  ask: '최근 1년 실거래 가격은?',
  answer: p84 * 10000,
  basis: `국토교통부 실거래가 ${ym(APT.from)}~${ym(APT.to)} 거래 ${n84}건의 가중 중간값이에요.`,
  link: APT_PATH,
  linkLabel: '연봉 모아 집 사기에서 몇 년 걸리는지 보기',
}))

const carQs = CARS.filter((c) => c.used).map((c) => ({
  id: `car:${c.id}`,
  cat: 'car',
  title: `${c.maker} ${c.model}`,
  detail: `2023년식${c.gen ? ` ${c.gen}` : ''} · ${c.trim} · 6만km 무사고`,
  ask: '지금 중고 시세는?',
  answer: c.used * 10000,
  basis: `엔카 ${ym(USED_AS_OF)} 중고차 시세 보도 기준이에요.`,
  link: `${CAR}?car=${encodeURIComponent(c.id)}`,
  linkLabel: '자차 계산기에서 3년 감가 보기',
}))

const kboQs = KBO_PLAYERS.filter((p) => p.pay).map((p) => ({
  id: `kbo:${p.name}:${p.team}`,
  cat: 'kbo',
  title: p.name,
  detail: `${TEAM_BY_ID[p.team]?.full || p.team} · ${p.pos}`,
  ask: `${KBO_SEASON}년 연봉은?`,
  answer: p.pay * 10000,
  basis: 'KBO·구단 발표를 옮긴 보도 기준이에요. 계약금과 옵션은 빠져 있어요.',
  link: `${KBO}?name=${encodeURIComponent(p.name)}`,
  linkLabel: '프로야구 선수 연봉에서 1구당 얼마인지 보기',
}))

const golfQs = [KLPGA_T, KPGA_T, PGA_T, LPGA_T].flatMap((T) =>
  T.PLAYERS.filter((p) => p.prize).map((p) => ({
    id: `golf:${T.id}:${p.name}`,
    cat: 'golf',
    title: p.name,
    detail: `${T.text.org}${p.team ? ` · ${p.team}` : ''}`,
    ask: `${T.SEASON} 시즌 상금은?`,
    answer: p.prize,
    basis: `${T.text.card} 기준이에요.${p.usd ? ' 달러 상금은 원화로 바꿨어요.' : ''} 후원 계약금은 빠져 있어요.`,
    link: `${T.path}?name=${encodeURIComponent(p.name)}`,
    linkLabel: `${T.text.who} 선수 상금에서 하루에 얼마인지 보기`,
  })),
)

// 1년권은 1년 값, 나눠 계산한 값(90일권 ÷ 3 같은)은 뺀다. 달러로 결제하는 서비스(원화 값이 딱 떨어지지 않는)도 뺀다
// 보기에는 같은 서비스의 다른 요금제 실제 값(siblings)을 먼저 섞는다: 한 달 문제는 다른 월 요금제 값, 1년 문제는 다른 요금제의 1년 값
const subOk = (t) => !t.per && (t.yearly ? t.yearly % 10 === 0 : t.price % 10 === 0) && t.price > 0
const subCat = Object.fromEntries(SUB_CATS.map((c) => [c.id, c.label]))
const subQs = SERVICES.flatMap((s) =>
  s.tiers
    .filter(subOk)
    .map((t) => ({
      id: `sub:${s.id}:${t.id}`,
      cat: 'sub',
      // 요금제가 하나뿐이거나 이름이 겹치면(유튜브 프리미엄 + 프리미엄) 서비스 이름만, 요금제 이름은 설명 줄로
      title: s.tiers.length > 1 && !s.name.endsWith(t.label) ? `${s.name} ${t.label}` : s.name,
      detail: [subCat[s.cat], s.tiers.length === 1 && !s.name.includes(t.label) ? t.label : '', t.note, s.tiers.length > 1 ? `요금제 ${s.tiers.length}개 중 하나` : ''].filter(Boolean).join(' · '),
      ask: t.yearly ? '1년 요금은?' : '한 달 요금은?',
      answer: t.yearly || t.price,
      siblings: s.tiers
        .filter((o) => o !== t && subOk(o))
        .map((o) => ({ value: t.yearly ? o.yearly || o.price * 12 : o.yearly ? null : o.price, label: t.yearly && !o.yearly ? `${o.label} 12달 치` : o.label }))
        .filter((o) => o.value),
      basis: `${SUB_AS_OF} 기준 공식 요금(부가세 포함)이에요. 첫 달 무료 같은 행사 가격은 뺐어요.`,
      link: SUBSCRIPTION,
      linkLabel: '월 구독료 계산기에서 월급의 몇 %인지 보기',
    })),
)

export const POOL = { apt: aptQs, car: carQs, kbo: kboQs, golf: golfQs, sub: subQs }
