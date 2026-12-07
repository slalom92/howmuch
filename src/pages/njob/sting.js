// 프로N잡러 계산기의 긁는 한 줄 (도구는 src/lib/sting.js)
// 좋은 긁(부업 수입이 가진 힘)과 아픈 긁(그 돈을 벌려고 내주는 것)을 따로 만든다
import { lines, wonText, workText, pctText, hourlyOf } from '../../lib/sting.js'
import { ITEMS } from '../jonber/jonber.js'
import { MIN_WAGE, WEEKS_PER_MONTH } from './njob.js'

const price = (id) => ITEMS.find((it) => it.id === id).price
const n = (v) => Math.floor(v).toLocaleString('ko-KR')
// '으로/로': 받침이 없거나 ㄹ 받침이면 '로'
const ro = (word) => {
  const c = word.charCodeAt(word.length - 1) - 0xac00
  const jong = c >= 0 && c <= 11171 ? c % 28 : 0
  return word + (jong && jong !== 8 ? '으로' : '로')
}
const one = (v) => (v >= 10 ? n(v) : (Math.floor(v * 10) / 10).toLocaleString('ko-KR'))

export function goodStings(r, salary) {
  const month = r.monthly
  const year = r.yearly
  const myMonth = salary.net / 12
  const rentMonths = year / price('rent')
  return lines(
    `한 달 **${wonText(month)}**. 본업 실수령 월급에 **${pctText(month / myMonth)}** 보너스가 붙는 셈이에요`,
    year >= price('iphone')
      ? `1년 모으면 **${wonText(year)}**. 아이폰 18 프로를 **${one(year / price('iphone'))}대** 사요`
      : `1년 모으면 **${wonText(year)}**. 에어팟 프로 3를 **${one(year / price('airpods'))}개** 사요`,
    rentMonths >= 1
      ? `서울 원룸 월세(70만 원)를 **${one(rentMonths)}달** 대신 내 줘요`
      : `넷플릭스 스탠다드를 **${n(year / price('netflix'))}달** 공짜로 보는 돈이에요`,
    month / price('chicken') >= 9
      ? `한 달 부업비면 치킨 **${n(month / price('chicken'))}마리**. 주말마다 한 마리씩 시켜도 남아요`
      : `한 달 부업비면 치킨 **${n(month / price('chicken'))}마리** 값이에요`,
    `10년 꾸준히 하면 **${wonText(year * 10)}**. 이자 없이 모아도 이만큼이에요`,
    r.nextYear && `2027년엔 최저시급이 오르니 1년 **${wonText(r.nextYear - year)}** 더 벌어요`,
  )
}

export function badStings(r, salary) {
  const myHourly = hourlyOf(salary, 'net')
  const ratio = r.perHour / myHourly
  const yearHours = r.yearHours
  const lostDays = yearHours / 24
  const rest =
    r.schedule.id === 'weekend'
      ? `1년 주말 **104일**을 모두 출근해요. 본업 쉬는 날이 사라지는 거예요`
      : r.schedule.id === 'evening'
        ? `평일 퇴근 뒤 **${r.hours}시간**씩 더 일해요. 저녁 약속과 운동은 주말로 밀려요`
        : null
  return lines(
    ratio < 1
      ? `부업 1시간은 본업 시급의 **${pctText(ratio)}**. 같은 시간 본업에서 일하면 ${wonText(myHourly - r.perHour)} 더 받아요`
      : `시급은 본업보다 높아도 1년 **${n(yearHours)}시간**을 더 일해요. 본업 근무 **${n(yearHours / 8)}일** 치예요`,
    `1년에 **${n(yearHours)}시간**, 꼬박 **${one(lostDays)}일**을 부업에 써요. 잠·운동·약속에서 빠지는 시간이에요`,
    rest,
    r.perHour < MIN_WAGE &&
      `주휴수당 없이 시간당 **${wonText(r.perHour)}**. 최저시급보다 **${wonText(MIN_WAGE - r.perHour)}** 적어요`,
    r.job.kind === 'delivery' &&
      (r.state.mode === 'moto' || r.state.mode === 'ebike'
        ? `기름값·충전비·보험료는 아직 안 뺐어요. 비 오는 날 콜이 몰려도 사고 한 번이면 한 달 수입이 수리비로 나가요`
        : `콜이 뜸한 시간엔 걷거나 페달만 밟고 **0원**이에요. 시간당 건수는 동네와 날씨에 따라 크게 달라요`),
    r.job.kind === 'daeri' &&
      `콜 기다리는 시간은 **0원**이에요. 전화콜 업체를 쓰면 프로그램비·보험료로 하루 **1만 원 남짓**이 먼저 빠져요`,
    r.job.id === 'taksong' && `차를 넘기고 돌아오는 대중교통비·톨비는 내 돈이에요. 복귀 콜을 못 잡으면 그 시간도 **0원**이에요`,
    r.job.kind !== 'delivery' && r.job.kind !== 'daeri' && `한 달 **${n(r.weeklyHours * WEEKS_PER_MONTH)}시간** 더 일해서 버는 돈이 **${wonText(r.monthly)}**. 본업으로 치면 **${workText(r.monthly / myHourly)}**어치예요`,
    ['delivery', 'daeri', 'tutor', 'lesson', 'freelance'].includes(r.job.kind) &&
      `프리랜서 수입이라 3.3%를 떼고, 다음 해 5월 종합소득세 신고도 해야 해요. 1년이면 **${wonText(r.yearly * 0.033)}**이 먼저 빠져요`,
  )
}

// 맨 위 배너 후보
export function njobHero(r) {
  return [
    { big: wonText(r.monthly), cap: `${ro(r.job.name)} 한 달에` },
    { big: wonText(r.yearly), cap: '부업으로 1년에 버는 돈' },
    { big: `${n(r.yearHours)}시간`, cap: '그 돈 벌려고 1년에 더 일하는 시간' },
  ]
}
