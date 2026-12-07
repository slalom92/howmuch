// 핫이슈 계산기의 긁는 한 줄 (도구는 src/lib/sting.js)
// 이슈마다 센 문장(ISSUE_STINGS)을 먼저 보여 주고, 뒤에 어느 이슈에나 맞는 공통 문장을 붙인다.
// 원칙: 세게 찌르되 과녁은 '내 월급'과 '돈을 쏘는 쪽·가져가는 쪽'이다. 출연자의 몸이나 외모를 웃음거리로 쓰지 않는다.
import { lines, wonText, workText, bigTime, bigSec, yearsText, pctText, sinceText } from '../../lib/sting.js'
import { ITEMS } from '../jonber/jonber.js'

const price = (id) => ITEMS.find((it) => it.id === id).price
const n = (v) => Math.floor(v).toLocaleString('ko-KR')
const one = (v) => (v >= 10 ? n(v) : (Math.floor(v * 10) / 10).toLocaleString('ko-KR'))
const DAY_SEC = 24 * 3600
const MONTH_SEC = (365 / 12) * DAY_SEC

// 직장인 연차로 바꾸기: 몇 년 모아야 하는지 → 회사에서 그동안 생기는 일
function careerText(years) {
  if (years < 0.25) return '수습 기간도 안 끝났을 때'
  if (years < 1) return '첫 연봉협상도 하기 전'
  if (years < 3) return '신입이 대리 달 때까지'
  if (years < 8) return '신입이 과장 달 때까지'
  if (years < 15) return '신입이 차장 달 때까지'
  if (years < 30) return '신입이 부장 달고도 한참'
  return '입사해서 정년퇴직할 때까지 일해도 모자라요'
}

// 공통 계산: 그쪽이 내 하루(8시간) 일당을 버는 데 걸리는 시간 등
function measures(r) {
  const perSec = r.item.per === 'day' ? r.amount / DAY_SEC : r.item.per === 'month' ? r.amount / MONTH_SEC : 0
  const myDay = r.myHour * 8
  return {
    perSec,
    myDay,
    myDayIn: perSec ? myDay / perSec : 0, // 초
    myMonthIn: perSec ? r.myMonth / perSec : 0, // 초
    myYearIn: perSec ? (r.myMonth * 12) / perSec : 0, // 초
    workDays: r.myHours / 8, // 내가 이 돈 벌려고 출근하는 날
  }
}
const sec = (s) => (s < 60 ? `${Math.max(1, Math.round(s))}초` : bigSec(s))
const dur = (s) => (s < 24 * 3600 ? sec(s) : `${one(s / DAY_SEC)}일`)

export const ISSUE_STINGS = {
  excel(r, m) {
    const mo = one(r.months)
    switch (r.item.id) {
      case 'top':
        return [
          `내가 오늘 8시간 일한 돈, 1위 대표 BJ는 **${sec(m.myDayIn)}**이면 벌어요`,
          `1위 대표 BJ의 **하루**를 벌려면 나는 **${mo}달** 출근해야 해요`,
          `부장님한테 깨지면서 버틴 내 1년 연봉, 1위 대표 BJ에겐 **${dur(m.myYearIn)}** 치 수입이에요`,
          `내가 이 돈 버느라 출근하는 **${n(m.workDays)}일** 동안, 그쪽은 같은 돈을 **${n(r.months * 30.4)}번** 더 벌어요`,
          `오늘 야근 2시간? 1위 대표 BJ에겐 **${sec(m.myDayIn / 4)}**짜리 일이에요`,
        ]
      case 'whale':
        return [
          `'회장님' 하룻밤 결제 = 내 월급 **${mo}달**. 나는 ${mo}달 출근하고, 그분은 단체 경례 한 번 받아요`,
          `내가 **${yearsText(r.years)}** 동안 한 푼도 안 쓰고 모을 돈이, 누군가에겐 순위표 한 칸 올리는 값이에요`,
          `회장님 하룻밤이면 서울 원룸 월세 **${n(r.amount / price('rent'))}달**. 내 ${one(r.amount / price('rent') / 12)}년 치 월세가 하룻밤에 화면 속으로 사라져요`,
          r.years > 1 && `내 1년 연봉을 통째로 쏴도 회장님 하룻밤의 **${pctText(1 / r.years)}**예요. 하룻밤도 못 채워요`,
        ]
      case 'record':
        return [
          `하루 18시간 방송에 **${wonText(r.amount)}**. ${sinceText(r.years)} 한 푼도 안 쓰고 모았어야 하는 돈이에요`,
          `내 월급으로 **${n(r.months)}달**. ${careerText(r.years)}`,
          `이 방송 **1시간**이면 내 월급 **${one(r.months / 18)}달**이에요`,
          `내 하루 일당은 이 방송의 **${sec(m.myDayIn)}** 치예요`,
        ]
      case 'small':
        return [
          `시청자 **100명**짜리 방송이 한 달 **${wonText(r.amount)}**. 구독자 말고 "큰손 10명"이면 된대요`,
          `내 월급 **${mo}달** 치를 매달 벌어요. 시청자는 우리 회사 한 층보다 적은데요`,
          `내 한 달 월급, 이 방송은 **${dur(m.myMonthIn)}**이면 벌어요`,
        ]
      case 'guest':
        return [
          `'적게' 받은 달이 한 달 **${wonText(r.amount)}**. 내 월급 **${mo}달**, 내 상반기를 통째로 넣어도 모자라요`,
          `내 한 달 월급, 이 출연료로는 **${dur(m.myMonthIn)}**이면 벌어요`,
        ]
      case 'guestMax':
        return [
          `한 달 **${wonText(r.amount)}** = 내가 **${yearsText(r.years)}** 출근하는 돈. ${careerText(r.years)} 모아야 해요`,
          `내 1년 연봉, 이 출연료로는 **${dur(m.myYearIn)}**이면 벌어요`,
        ]
      case 'star':
        return [
          `별풍선 1개 110원 중 **30~50원**은 플랫폼이 먼저 가져가요. 진짜 큰손은 화면 밖에 있어요`,
          `회장님이 1만 개 쏘면 110만 원. 그중 플랫폼 몫만 **30만~50만 원**, 내 월급의 **${pctText(400000 / r.myMonth)}**예요`,
          `내 시급으로 별풍선 1개는 **${workText(r.myHours)}**. 1만 개면 **${workText(r.myHours * 10000)}** 일해야 해요`,
        ]
      default:
        return []
    }
  },
}

// 어느 이슈에나 맞는 공통 문장 (이슈 전용 문장 뒤에 붙는다)
function commonStings(r, hasOwn) {
  const { item, amount } = r
  const small = amount < r.myMonth
  return [
    !hasOwn &&
      (small
      ? `${item.label} **${wonText(amount)}**. 내 시급으로 **${workText(r.myHours)}** 일하면 벌어요`
      : `${item.label} **${wonText(amount)}**. 내 실수령 월급 **${one(r.months)}달** 치예요`),
    !small && `최저시급(10,320원)으로 벌려면 **${bigTime(r.minHours)}** 쉬지 않고 일해야 해요`,
    amount >= price('chicken') * 100 && `치킨으로 바꾸면 **${n(amount / price('chicken'))}마리**예요`,
    amount >= price('iphone') * 2 && `아이폰 18 프로를 **${n(amount / price('iphone'))}대** 사요`,
  ]
}

export function hotStings(r) {
  const m = measures(r)
  const own = ISSUE_STINGS[r.issue.id] ? ISSUE_STINGS[r.issue.id](r, m) : []
  return lines(...own, ...commonStings(r, own.length > 0))
}

// 맨 위 큰 배너: 이슈별 센 문구를 먼저 후보로
export function hotHero(r) {
  const m = measures(r)
  const out = []
  if (r.item.id === 'whale') {
    out.push({ big: `${one(r.months)}달`, cap: '회장님 하룻밤 = 내 월급' })
    if (r.years > 1) out.push({ big: pctText(1 / r.years), cap: '내 연봉 다 쏴도 회장님 하룻밤의' })
    return out
  }
  if (r.item.per === 'day' && m.myDayIn) out.push({ big: sec(m.myDayIn), cap: '내 하루 출근 = 그쪽', label: r.item.label })
  if (r.months >= 1) out.push({ big: `${one(r.months)}달`, cap: `${r.item.label} = 내 월급` })
  if (r.years >= 3) out.push({ big: yearsText(r.years), cap: '숨만 쉬고 모아야 하는 시간' })
  if (!out.length) out.push({ big: wonText(r.amount), cap: r.item.label })
  return out
}
