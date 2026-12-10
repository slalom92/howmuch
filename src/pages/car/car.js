// 자차 계산기: 연봉과 차를 고르면 "내 연봉에 맞는 차인지", "3년 타면 얼마가 사라지는지"를 보여 준다
//
// - 사용자는 숫자를 직접 쓰지 않고 연봉(대표 값)과 차(목록)만 고른다.
// - 내 연봉에 맞는지: 흔히 권하는 "차값은 세전 연봉의 50% 이내" 기준 (src/lib/carSting.js 와 같은 기준)
// - 차는 두 묶음이다
//   2023년식: 2023년 당시 신차 가격 / 지금 값은 엔카 2026년 11월 2023년식 시세 (src/pages/car/cars.js)
//   지금 새 차: 2026/2027년형 중간 트림 가격 (src/pages/car/newcars.js). 3년 뒤 값은 2023년식 차들이
//   실제로 지킨 평균 비율(KEEP)로 어림한 추정치다
// - 몇 시간 일해야: 실수령 시급(한 달 실수령 ÷ 209시간) 기준
import { SALARIES, PAY_SOURCES } from '../../lib/salary.js'
import { HOURS_PER_MONTH } from '../../lib/sting.js'
import { CAR_RATIO } from '../../lib/carSting.js'
import { CARS as OLD_CARS, SRC, USED_AS_OF, depreciation } from './cars.js'
import { NEW_CARS, NEW_SRC, NEW_AS_OF } from './newcars.js'

// 3년 뒤 남는 비율: 2023년식 가운데 신차 가격이 정확한 차들의 (지금 중고 시세 ÷ 2023년 신차 가격) 평균.
// 전기차는 값이 따로 빠지므로 국산·수입 가리지 않고 전기차끼리, 나머지는 국산·수입을 따로 묶는다
const keepGroup = (c) => (c.fuel === '전기' ? 'ev' : c.kind)
export const KEEP = (() => {
  const sum = {}
  for (const c of OLD_CARS) {
    if (!c.newPrice || c.approx) continue
    const g = keepGroup(c)
    sum[g] = sum[g] || { total: 0, n: 0 }
    sum[g].total += c.used / c.newPrice
    sum[g].n += 1
  }
  const out = {}
  for (const g of Object.keys(sum)) out[g] = { keep: sum[g].total / sum[g].n, n: sum[g].n }
  return out
})()
export const KEEP_LABEL = { kr: '국산 내연기관·하이브리드차', im: '수입 내연기관·하이브리드차', ev: '전기차' }
export const keepOf = (c) => ({ group: keepGroup(c), ...KEEP[keepGroup(c)] })

// 계산기에서 고를 수 있는 모든 차. age: 'new' 지금 새 차, 'used3' 2023년식
export const CARS = [...NEW_CARS.map((c) => ({ ...c, age: 'new' })), ...OLD_CARS.map((c) => ({ ...c, age: 'used3' }))]

export { SALARIES, CAR_RATIO, USED_AS_OF, NEW_AS_OF }

export const DEFAULTS = { pay: '4500', car: 'grandeur' }

export const AGES = [
  { id: 'new', label: '지금 새 차' },
  { id: 'used3', label: '2023년식' },
]

export const KINDS = [
  { id: 'kr', label: '국산차' },
  { id: 'im', label: '수입차' },
]

export const SOURCES = {
  ...PAY_SOURCES,
  ...SRC,
  ...Object.fromEntries(Object.entries(NEW_SRC).map(([k, v]) => [`new-${k}`, v])),
  ratio: { label: '겟차, 연봉별 자동차 추천 2026 (차량 가격은 연봉의 50% 이내 권장)', url: 'https://web.getcha.kr/blog/salary-based-car-recommendations-family-size-2026' },
}

// 1년 실수령이 net 원이 되는 세전 연봉: 연봉 실수령액표(SALARIES) 사이를 직선으로 잇고,
// 표 밖은 가장 가까운 칸의 실수령 비율로 늘린다 ("한 푼도 안 쓰고 1년에 이 차 사는 연봉")
export function grossForNet(net) {
  const t = SALARIES
  if (net <= t[0].net) return (net / t[0].net) * t[0].gross
  for (let i = 1; i < t.length; i++) {
    if (net <= t[i].net) return t[i - 1].gross + ((net - t[i - 1].net) / (t[i].net - t[i - 1].net)) * (t[i].gross - t[i - 1].gross)
  }
  const last = t[t.length - 1]
  return (net / last.net) * last.gross
}

export const salaryOf = (id) => SALARIES.find((s) => s.id === id) || SALARIES.find((s) => s.id === DEFAULTS.pay)
export const carOf = (id) => CARS.find((c) => c.id === id) || CARS.find((c) => c.id === DEFAULTS.car)

// 차 이름: "현대 그랜저" (차 이름에 회사가 이미 들어 있으면 그대로)
export const carName = (c) => (c.model.startsWith(c.maker) ? c.model : `${c.maker} ${c.model}`)

export function normalize(s) {
  return {
    pay: SALARIES.some((x) => x.id === s.pay) ? s.pay : DEFAULTS.pay,
    car: CARS.some((x) => x.id === s.car) ? s.car : DEFAULTS.car,
  }
}

export function fromSearch(search) {
  const p = new URLSearchParams(search || '')
  return normalize({ pay: p.get('pay'), car: p.get('car') })
}

export function toSearch(s) {
  const p = new URLSearchParams()
  if (s.pay !== DEFAULTS.pay) p.set('pay', s.pay)
  if (s.car !== DEFAULTS.car) p.set('car', s.car)
  const q = p.toString()
  return q ? `?${q}` : ''
}

const WON = 10000 // 데이터는 만 원 단위

export function calculate(state) {
  const s = normalize(state)
  const salary = salaryOf(s.pay)
  const car = carOf(s.car)
  const budget = salary.gross * CAR_RATIO // 연봉 절반 (원)
  const hourly = salary.net / 12 / HOURS_PER_MONTH // 실수령 시급
  const month = salary.net / 12 // 한 달 실수령
  const isNew = car.age === 'new'
  // 지금 새 차: 지금 가격, 3년 뒤 값은 추정 / 2023년식: 2023년 신차 가격, 지금 중고 시세
  const price = isNew ? car.price * WON : car.newPrice ? car.newPrice * WON : null
  const keepInfo = isNew ? keepOf(car) : null
  const used = isNew ? price * keepInfo.keep : car.used * WON
  // 판정은 신차 가격으로, 신차 가격을 모르는 차는 중고 시세로
  const judge = price ?? used
  const dep = isNew ? { lost: (price - used) / WON, keep: keepInfo.keep } : depreciation(car)
  const lost = dep ? dep.lost * WON : null
  const ok = judge <= budget
  const fitsNew = CARS.filter((c) => c.age === 'new' && c.price * WON <= budget).sort((a, b) => b.price - a.price)
  const fitsUsed = CARS.filter((c) => c.age === 'used3' && c.used * WON <= budget).sort((a, b) => b.used - a.used)
  return {
    state: s,
    salary,
    car,
    budget,
    hourly,
    month,
    price,
    used,
    judge,
    judgeBy: isNew ? 'now' : price ? 'new' : 'used', // now: 지금 새 차 값, new: 2023년 새 차 값, used: 지금 중고 시세
    estimated: isNew, // 사라질 돈이 추정치인지
    keepInfo,
    ratio: judge / salary.gross, // 차값 = 연봉의 몇 %
    ok,
    needPay: judge / CAR_RATIO, // 연봉 절반이 되려면 필요한 연봉
    allInPay: grossForNet(judge), // 한 푼도 안 쓰고 1년 실수령으로 이 차를 사는 연봉
    gap: judge / CAR_RATIO - salary.gross, // 그만큼 더 벌어야 (음수면 여유)
    lost, // 3년 남짓 타면 사라진 돈
    keep: dep ? dep.keep : null,
    lostHours: lost ? lost / hourly : null,
    lostMonths: lost ? lost / month : null,
    priceHours: price ? price / hourly : null,
    usedHours: used / hourly,
    fitsNew, // 지금 새 차로 살 수 있는 차
    fitsUsed, // 2023년식(3년 된 중고)으로 살 수 있는 차
    over: CARS.length - fitsNew.length - fitsUsed.length,
  }
}

// 만 원 → "3,155만 원", "1억 2,940만 원"
export function manText(man) {
  const eok = Math.floor(man / 10000)
  const rest = Math.round(man % 10000)
  if (!eok) return `${rest.toLocaleString('ko-KR')}만 원`
  return rest ? `${eok}억 ${rest.toLocaleString('ko-KR')}만 원` : `${eok}억 원`
}

export const FAQ = [
  {
    q: '내 연봉에 맞는 차는 어떻게 정했나요?',
    a: '재무 가이드에서 흔히 권하는 "차값은 세전 연봉의 50% 이내" 기준을 썼어요. 연봉 4,500만 원이면 2,250만 원까지예요. 할부 이자, 보험료, 기름값 같은 유지비는 빠져 있어서 실제로는 이보다 넉넉하게 잡는 게 좋아요.',
  },
  {
    q: '차값은 언제 가격인가요?',
    a: '차는 두 묶음이에요. "지금 새 차"는 2026년 12월에 정리한 2026·2027년형 가격이고, 주력 트림 가운데 중간 트림(가장 싼 엔진 기준, 스페셜 트림 제외)을 골랐어요. "2023년식"은 2023년 당시 제조사가 발표한 가격이에요. 둘 다 옵션, 할인, 취등록세는 빠져 있어요. 가격을 찾지 못한 차는 지어내지 않고, 지금 중고 시세로만 판정해요.',
  },
  {
    q: '새 차의 3년 뒤 값은 어떻게 어림했나요?',
    a: '2023년식 차들이 3년 동안 실제로 지킨 값의 비율(엔카 2026년 11월 중고 시세 ÷ 2023년 신차 가격)을 평균 내어 새 차 가격에 곱했어요. 국산차, 수입차, 전기차를 따로 묶어 평균을 냈고, 추정치라서 차마다 실제 감가는 달라질 수 있어요.',
  },
  {
    q: '중고 시세는 어디서 가져왔나요?',
    a: '엔카가 매달 공개하는 시세 보도자료(2026년 11월, 2023년식, 주행거리 6만km, 무사고 기준)의 숫자를 그대로 옮겼어요. 엔카 사이트를 따로 긁어 오지는 않았고, 실제 매물 가격은 옵션과 상태에 따라 달라요.',
  },
  {
    q: '3년 타면 사라진 돈은 무엇인가요?',
    a: '2023년식은 2023년 신차 가격에서 지금 중고 시세를 뺀 값이고, 지금 새 차는 3년 뒤 값을 어림해 뺀 추정치예요. 이 돈을 실수령 시급으로 나눠 몇 시간, 몇 달 일해야 버는 돈인지 보여 드려요. 세금과 유지비는 빠져 있어 실제로 쓴 돈은 더 많아요.',
  },
  {
    q: '"한 푼도 안 쓰고 1년에 사는 연봉"은 무엇인가요?',
    a: '1년 실수령액이 차값과 같아지는 세전 연봉이에요. 2026년 연봉 실수령액표의 두 연봉 사이를 비례로 나눠 구했어요. 월급을 한 푼도 안 쓰고 1년 모아 그 차를 현금으로 사려면 이만큼 벌어야 한다는 뜻이고, 연봉 절반 기준으로 계산한 "필요한 연봉"과는 다른 숫자예요.',
  },
  {
    q: '입력한 정보는 저장되나요?',
    a: '숫자를 입력하지 않고 연봉과 차를 고르기만 해요. 고른 값은 주소창과 이 브라우저에만 남고, 돈미터 서버에는 저장하지 않아요.',
  },
]
