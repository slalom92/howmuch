// 프로N잡러 계산기: 부업(물류센터·배달·편의점·식당·과외·레슨)과 일하는 때(주말만·평일 저녁·주 3일·9 to 6)를 고르면
// 부업으로 버는 1일·1주·1개월·1년 수입(세전)을 어림해 준다
//
// - 사용자는 숫자를 직접 쓰지 않고 부업, 일하는 때, 하루 시간, 근무조·배달 수단 같은 대표 값만 고른다.
// - 시급은 2026년 최저임금(10,320원)에서 출발한다. 과외·레슨은 실제 모집 공고의 시급을, 배달은 건당 배달료 × 시간당 건수로 어림한다.
// - 근로계약을 맺는 일(물류센터·편의점·식당)은 주 15시간 이상이면 주휴수당을 더한다(근로기준법 제55조).
//   물류센터는 5인 이상 사업장이라 밤 10시~아침 6시 야간근로와 하루 8시간 넘는 연장근로에 50%를 더한다(제56조).
//   편의점은 대부분 5인 미만이라 야간 가산을 넣지 않는다(5인 미만은 가산수당 의무가 없다).
// - 배달·과외·레슨은 개인사업자(프리랜서)로 일하는 경우가 많아 주휴수당이 없고, 배달 기름값·보험료 같은 비용은 빼지 않았다.
// - 모두 세금·4대보험을 빼기 전 금액이다. 값이 바뀌면 이 파일의 숫자와 SOURCES 만 고치면 된다.
import { SALARIES } from '../../lib/salary.js'

export { SALARIES }

export const AS_OF = '2026년 12월 7일'
export const MIN_WAGE = 10320 // 2026년 최저시급 (세전)
export const NEXT_MIN_WAGE = 10700 // 2027년 1월 1일부터
export const WEEKS_PER_YEAR = 365 / 7
export const WEEKS_PER_MONTH = WEEKS_PER_YEAR / 12

// 배달: 건당 배달료(가정) × 시간당 건수
// 배민 한집배달 기본 운임은 2025년 4월 서울 기준 2,500원이고 4km면 5,900원이라, 거리·날씨 할증을 더한 건당 평균을 3,500원으로 잡았다(돈미터 가정).
// 전업 라이더(주 40시간 넘게) 월 393만 원이면 시간당 2만 원 안팎이라, 부업 오토바이 1만 2천 원대는 보수적인 값이다.
export const DELIVERY_FEE = 3500
export const DELIVERY_MODES = [
  { id: 'moto', label: '오토바이', perHour: 3.5, note: '면허·보험 필요' },
  { id: 'ebike', label: '전기자전거·킥보드', perHour: 2.5, note: '킥보드는 면허 필요' },
  { id: 'bike', label: '자전거', perHour: 2 },
  { id: 'walk', label: '도보', perHour: 1.5, note: '가까운 콜만 와요' },
]

// 물류센터 근무조: 하루 근무 중 밤 10시~아침 6시에 걸치는 시간
export const SHIFTS = [
  { id: 'day', label: '주간조', note: '아침~저녁', night: 0 },
  { id: 'eve', label: '오후조', note: '오후~새벽 1시', night: 3 },
  { id: 'night', label: '야간조', note: '밤 10시~아침', night: 8 },
]

// 과외 형태 (실제 모집 공고 시급)
export const TUTOR_TYPES = [
  { id: 'online', label: '화상 과외', wage: 20000, note: '공고 1.7만~2.2만 원' },
  { id: 'visit', label: '방문 과외', wage: 25000 },
  { id: 'pro', label: '전문 과외', wage: 50000, note: '이공계·입시 전문' },
]

// cat: 고르는 칸 묶음 / kind: 계산 방식
//   wage: 시급제 근로자(주휴수당), logistics: 물류센터(근무조·야간·연장 가산 + 주휴), delivery: 배달, tutor: 과외, freelance: 시간당 강습료
export const JOBS = [
  { id: 'coupang', cat: 'logistics', name: '쿠팡 물류센터', kind: 'logistics', tags: '쿠팡 물류 상하차 입고 출고 피킹 일용직 단기', src: ['minwage', 'law', 'coupangPost'] },
  { id: 'kurly', cat: 'logistics', name: '컬리 물류센터', kind: 'logistics', tags: '마켓컬리 컬리 물류 피킹 포장 일용직 단기', src: ['minwage', 'law', 'kurlyPost'] },
  { id: 'delivery', cat: 'delivery', name: '배민·쿠팡이츠 배달', kind: 'delivery', tags: '배달 배민커넥트 쿠팡이츠 라이더 오토바이 자전거 킥보드 도보', src: ['fee', 'longFee', 'perHour', 'walk', 'rider'] },
  { id: 'cvs', cat: 'shop', name: '야간 편의점', kind: 'wage', wage: MIN_WAGE, tags: '편의점 야간 밤샘 GS25 CU 세븐일레븐', src: ['minwage', 'law', 'cvsPost'] },
  { id: 'restaurant', cat: 'shop', name: '일반 식당', kind: 'wage', wage: MIN_WAGE, tags: '식당 서빙 주방 홀 설거지', src: ['minwage', 'law'] },
  { id: 'tutor', cat: 'skill', name: '과외', kind: 'tutor', tags: '과외 화상 방문 대학생 수학 영어 고수익', src: ['tutorOnline', 'tutorVisit', 'tutorPro'] },
  { id: 'lesson', cat: 'skill', name: '스포츠 레슨', kind: 'freelance', wage: 35000, tags: '수영 강사 레슨 운동 스포츠 고수익 주말', src: ['swimPost', 'swimAvg'] },
]

export const CATS = [
  { id: 'logistics', label: '물류센터' },
  { id: 'delivery', label: '배달' },
  { id: 'shop', label: '매장 알바' },
  { id: 'skill', label: '재능 알바' },
]

// 언제 일하나요
export const SCHEDULES = [
  { id: 'weekend', label: '주말만', note: '토·일', days: 2, hours: 8 },
  { id: 'evening', label: '평일 저녁', note: '퇴근 후 주 5일', days: 5, hours: 4 },
  { id: 'three', label: '주 3일', days: 3, hours: 6 },
  { id: 'full', label: '9 to 6', note: '주 5일 하루 8시간', days: 5, hours: 8, fixed: true },
]
export const HOURS = [2, 4, 6, 8, 10].map((h) => ({ id: String(h), label: `${h}시간` }))

export const SOURCES = {
  minwage: { label: '고용노동부, 2027년 적용 최저임금 시간급 10,700원 결정·고시 (2026년 10,320원)', url: 'https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19659' },
  law: { label: '국가법령정보센터, 근로기준법 제55조(주휴일)·제56조(연장·야간근로 가산)', url: 'https://www.law.go.kr/법령/근로기준법' },
  coupangPost: { label: '알바몬, 쿠팡 물류센터 단기 알바 공고 (일급 100,620원, 프로모션 별도, 2026년 8월)', url: 'https://www.albamon.com/jobs/detail/118306998' },
  kurlyPost: { label: '알바몬, 컬리 평택 물류센터 공고 (일급 124,890원, 근무 부서·타임별 상이, 2026년 8월)', url: 'https://www.albamon.com/jobs/detail/118128817' },
  cvsPost: { label: '알바몬, 편의점 야간 공고 (23시~08시, 2027년 1월부터 시급 10,700원)', url: 'https://www.albamon.com/jobs/detail/120601413' },
  fee: { label: '프레시안, 배민 한집배달 기본 운임 서울 3,000원→2,500원 (2025년 4월)', url: 'https://pressian.com/pages/articles/2025080617092215835' },
  longFee: { label: '비즈워치, 배민 배달료 개편: 4km 5,900원·5km 6,900원 (2025년 4월)', url: 'https://news.bizwatch.co.kr/article/consumer/2025/04/14/0001' },
  perHour: { label: '한국경제, 배달 최저보수 논의: 1.5km 배달 약 20분, 1시간에 3건 (2026년 4월)', url: 'https://www.hankyung.com/article/202604245591i' },
  walk: { label: '비즈한국, 쿠팡이츠 도보 배달 체험: 보통 시간당 1~3건', url: 'https://www.bizhankook.com/bk/article/21271' },
  rider: { label: '코리아비즈리뷰, 배민 전업 라이더(주 40시간 이상) 월평균 393만 원, 비용 공제 전 (2026년 6월)', url: 'https://www.koreabizreview.com/articles/kbr-news-issue-briefing-40-import-20260611-3nyy' },
  tutorOnline: { label: '알바몬, 국영수 중·고등 화상 과외 재택 강사 공고 (시급 22,000원, 학년별 차등, 2026년 8월)', url: 'https://www.albamon.com/jobs/detail/118184128' },
  tutorVisit: { label: '알바몬, 국·영·수·탐 방문 과외 선생님 공고 (시급 25,000원, 2026년 7월)', url: 'https://www.albamon.com/jobs/detail/117965177' },
  tutorPro: { label: '알바몬, 미적분·선형대수 과외 튜터 공고 (시급 50,000원, 2026년 8월)', url: 'https://www.albamon.com/jobs/detail/118888476' },
  swimPost: { label: '알바몬, 어린이 수영장 주말 수영 강사 공고 (시급 35,000원, 2026년 7월)', url: 'https://www.albamon.com/jobs/detail/118178135' },
  swimAvg: { label: '숨고, 수영 강습 평균 비용 시간당 35,000원', url: 'https://soomgo.com/a.%EC%B6%A9%EB%82%A8-%EC%B2%9C%EC%95%88%EC%8B%9C%20%EB%8F%99%EB%82%A8%EA%B5%AC/%EC%88%98%EC%98%81' },
}

export const DEFAULTS = { job: 'coupang', sch: 'weekend', h: '8', shift: 'day', mode: 'moto', tutor: 'visit' }

const byId = (list, id) => list.find((x) => String(x.id) === String(id))
export const jobOf = (id) => byId(JOBS, id) || byId(JOBS, DEFAULTS.job)

export function normalize(input = {}) {
  const s = { ...DEFAULTS, ...input }
  if (!byId(JOBS, s.job)) s.job = DEFAULTS.job
  if (!byId(SCHEDULES, s.sch)) s.sch = DEFAULTS.sch
  if (!byId(HOURS, s.h)) s.h = String(byId(SCHEDULES, s.sch).hours)
  if (byId(SCHEDULES, s.sch).fixed) s.h = String(byId(SCHEDULES, s.sch).hours)
  if (!byId(SHIFTS, s.shift)) s.shift = DEFAULTS.shift
  if (!byId(DELIVERY_MODES, s.mode)) s.mode = DEFAULTS.mode
  if (!byId(TUTOR_TYPES, s.tutor)) s.tutor = DEFAULTS.tutor
  return s
}

// 하루 일당과 그 내역 (세전)
export function dayPay(job, hours, s) {
  if (job.kind === 'logistics') {
    const shift = byId(SHIFTS, s.shift)
    const night = Math.min(hours, shift.night)
    const over = Math.max(0, hours - 8)
    const base = MIN_WAGE * hours
    const nightAdd = MIN_WAGE * 0.5 * night
    const overAdd = MIN_WAGE * 0.5 * over
    return { pay: base + nightAdd + overAdd, base, nightAdd, overAdd, hourly: MIN_WAGE, weeklyHoliday: true, label: shift.label }
  }
  if (job.kind === 'delivery') {
    const mode = byId(DELIVERY_MODES, s.mode)
    const hourly = DELIVERY_FEE * mode.perHour
    return { pay: hourly * hours, base: hourly * hours, hourly, perHour: mode.perHour, weeklyHoliday: false, label: mode.label, trips: mode.perHour * hours }
  }
  if (job.kind === 'tutor') {
    const t = byId(TUTOR_TYPES, s.tutor)
    return { pay: t.wage * hours, base: t.wage * hours, hourly: t.wage, weeklyHoliday: false, label: t.label }
  }
  // wage(시급제 근로자) / freelance(강습료)
  return { pay: job.wage * hours, base: job.wage * hours, hourly: job.wage, weeklyHoliday: job.kind === 'wage' }
}

// 주휴수당: 1주 소정근로시간 15시간 이상이면 (주 근로시간 ÷ 40) × 8시간 × 시급 (40시간이 넘으면 8시간)
export function weeklyHolidayPay(weeklyHours, hourly) {
  if (weeklyHours < 15) return 0
  return (Math.min(weeklyHours, 40) / 40) * 8 * hourly
}

function incomeOf(job, s) {
  const sch = byId(SCHEDULES, s.sch)
  const hours = Number(s.h)
  const day = dayPay(job, hours, s)
  const weeklyHours = hours * sch.days
  const holiday = day.weeklyHoliday ? weeklyHolidayPay(weeklyHours, MIN_WAGE) : 0
  const weekly = day.pay * sch.days + holiday
  return {
    job,
    day,
    hours,
    days: sch.days,
    weeklyHours,
    holiday,
    daily: day.pay,
    weekly,
    monthly: weekly * WEEKS_PER_MONTH,
    yearly: weekly * WEEKS_PER_YEAR,
    yearHours: weeklyHours * WEEKS_PER_YEAR,
    // 주휴수당까지 넣은 실제 1시간 값
    perHour: weekly / weeklyHours,
  }
}

export function calculate(input) {
  const s = normalize(input)
  const job = jobOf(s.job)
  const sch = byId(SCHEDULES, s.sch)
  const me = incomeOf(job, s)
  // 같은 일정으로 다른 부업을 하면: 근무조·배달 수단·과외 형태는 고른 값 그대로 쓴다
  const compare = JOBS.map((j) => incomeOf(j, s)).sort((a, b) => b.monthly - a.monthly)
  const rank = compare.findIndex((c) => c.job.id === job.id) + 1
  return {
    state: s,
    job,
    schedule: sch,
    ...me,
    vsMin: me.perHour / MIN_WAGE,
    nextYear: job.kind === 'logistics' || job.kind === 'wage' ? (me.yearly * NEXT_MIN_WAGE) / MIN_WAGE : null,
    compare,
    rank,
  }
}

// 주소 ↔ 입력값
const KEYS = ['job', 'sch', 'h', 'shift', 'mode', 'tutor']
export function fromSearch(search) {
  const p = new URLSearchParams(search || '')
  const raw = {}
  for (const k of KEYS) if (p.has(k)) raw[k] = p.get(k)
  return normalize(raw)
}
export function toSearch(s) {
  const p = new URLSearchParams()
  p.set('job', s.job)
  p.set('sch', s.sch)
  if (!byId(SCHEDULES, s.sch).fixed) p.set('h', s.h)
  const job = jobOf(s.job)
  if (job.kind === 'logistics') p.set('shift', s.shift)
  if (job.kind === 'delivery') p.set('mode', s.mode)
  if (job.kind === 'tutor') p.set('tutor', s.tutor)
  return p.toString()
}
export const SEARCH_KEYS = KEYS

// 글자 검색: 이름·태그에 들어 있으면
export function searchJobs(q) {
  const t = String(q || '').trim().replace(/\s+/g, '')
  if (!t) return JOBS
  return JOBS.filter((j) => (j.name + j.tags).replace(/\s+/g, '').includes(t))
}

export const won = (v) => `${Math.round(v).toLocaleString('ko-KR')}원`

// 질문과 답은 njob/index.html 의 FAQ 구조화 데이터와 같게 유지한다
export const FAQ = [
  {
    q: '부업 수입은 어떻게 계산하나요?',
    a: '하루 일당 × 한 주에 일하는 날로 한 주 수입을 만들고, 1년은 52.1주, 한 달은 그 12분의 1로 바꿨어요. 근로계약을 맺는 물류센터·편의점·식당은 주 15시간 이상이면 주휴수당을 더했어요. 모두 세금과 4대보험을 빼기 전 금액이에요.',
  },
  {
    q: '물류센터 야간조는 왜 더 많이 받나요?',
    a: '쿠팡·컬리 같은 물류센터는 5인 이상 사업장이라 밤 10시부터 아침 6시까지 일하면 시급의 50%를, 하루 8시간을 넘겨 일하면 넘긴 시간에 50%를 더 줘야 해요. 그래서 같은 8시간이라도 야간조 일당이 주간조보다 4만 원 넘게 많아요. 센터·공정마다 수당과 프로모션이 따로 붙어 실제 공고 금액은 더 높을 수 있어요.',
  },
  {
    q: '배달 수입은 어떻게 어림했나요?',
    a: '건당 배달료 3,500원 × 시간당 건수로 계산했어요. 배민 한집배달 기본 운임이 서울 2,500원이고 거리·날씨에 따라 더 받는 점을 생각한 가정값이에요. 시간당 건수는 오토바이 3.5건, 전기자전거·킥보드 2.5건, 자전거 2건, 도보 1.5건으로 잡았어요. 묶음배달·프로모션이 붙으면 더 벌고, 기름값·보험료·장비값은 빼지 않았어요.',
  },
  {
    q: '편의점 야간 알바는 야간수당을 안 받나요?',
    a: '상시 근로자가 5명 미만인 사업장은 야간·연장 가산수당을 주지 않아도 돼요. 편의점은 대부분 여기에 해당해 최저시급으로 계산했어요. 5인 이상 매장이라면 밤 10시~아침 6시 근무에 50%를 더 받아요. 주휴수당은 사업장 규모와 상관없이 주 15시간 이상이면 받아요.',
  },
  {
    q: '세금은 얼마나 빠지나요?',
    a: '배달·과외·레슨처럼 프리랜서로 받는 돈은 보통 3.3%를 떼고 받고, 다음 해 5월 종합소득세 신고 때 본업 소득과 합쳐 정산해요. 일용직은 하루 15만 원까지 소득세가 거의 없어요. 본업이 있는 직장인은 부업 소득이 생기면 건강보험료가 더 나올 수 있어요.',
  },
  {
    q: '2027년에는 얼마나 달라지나요?',
    a: '2027년 1월 1일부터 최저시급이 10,700원으로 380원(3.7%) 올라요. 최저시급으로 계산하는 물류센터·편의점·식당 수입도 같은 비율로 늘어나요.',
  },
]
