// 핫이슈 계산기: 요즘 뉴스에 나온 큰돈을 내 월급·시급으로 바꿔 본다
//
// 새 이슈를 올릴 때는 ISSUES 맨 앞에 객체 하나만 더하면 된다 (맨 앞이 첫 화면에 나온다).
//   id      주소에 쓰는 짧은 영문 (?i=excel)
//   date    이슈가 보도된 날 (YYYY-MM-DD, 한국 날짜)
//   tag     어디서 나온 이야기인지 짧게 (예: 그것이 알고싶다)
//   title   화면 제목, kicker 제목 위 한 줄, lede 제목 아래 설명
//   items   비교할 돈 [{ id, per, label, amount(원), note, src }] — 첫 번째가 기본으로 골라진다
//           per: 'day'(하루에 버는 돈) | 'month'(한 달) | 'one'(한 번·1개). 긁는 문장의 '내 하루 = 그쪽 몇 분' 계산에 쓴다
//   센 긁는 문장은 sting.js 의 ISSUE_STINGS[id] 에 이슈별로 쓴다
//   context 이슈를 이해하는 데 필요한 사실 몇 줄 (보도된 것만, 출처 id 를 붙인다)
//   split   (선택) 돈이 어디로 나뉘는지 막대로 보여 줄 때 [{ label, amount, note }]
//   faq     질문과 답, sources 출처 목록 { id: { label, url } }
//
// 원칙: 보도된 숫자만 쓰고 출처를 단다. 개인(일반인·출연자)의 실명이나 얼굴을 쓰지 않는다.
// 선정적인 표현으로 사람을 조롱하지 않고, 돈의 크기와 흐름을 내 월급과 비교하는 데 집중한다.

export const MIN_WAGE = 10320 // 2026년 최저시급 (세전)

export const ISSUES = [
  {
    id: 'excel',
    date: '2026-11-21',
    tag: '그것이 알고싶다',
    title: '엑셀방송 큰손의 하룻밤, 내 월급으로 몇 달?',
    kicker: '그알이 다룬 엑셀방송의 돈',
    lede: '별풍선 순위를 엑셀표처럼 띄워 놓고 후원 경쟁을 붙이는 인터넷 방송. 보도된 큰손의 하룻밤 후원, 1위 대표 BJ의 하루 수익을 내 월급과 시급으로 바꿔 봤어요.',
    hero: '엑셀방송 별풍선',
    items: [
      { id: 'top', per: 'day', label: '1위 대표 BJ 하루 수익', amount: 85000000, note: '2023년 별풍선 약 3억 9,756만 개, 수수료 20%를 뺀 추정', src: 'topDay' },
      { id: 'whale', per: 'day', label: '큰손 1명의 하룻밤 후원', amount: 50000000, note: '한 후원자가 하루에 쏜 최대 금액', src: 'whale' },
      { id: 'record', per: 'day', label: '하루 최고 기록', amount: 2310000000, note: '18시간 방송, 별풍선 2,100만 개 × 110원', src: 'record' },
      { id: 'small', per: 'month', label: '시청자 100명 방송의 한 달', amount: 50000000, note: '방송 매니저 증언: 큰손 10명이면 된다', src: 'small' },
      { id: 'guest', per: 'month', label: '게스트 출연자 한 달 (적게)', amount: 20000000, note: '중간 정산 공개분, 최소 금액', src: 'guest' },
      { id: 'guestMax', per: 'month', label: '게스트 출연자 한 달 (많이)', amount: 300000000, note: '중간 정산 공개분, 3억~5억 중 낮은 값', src: 'guest' },
      { id: 'star', per: 'one', label: '별풍선 1개', amount: 110, note: '시청자가 사는 값', src: 'star' },
    ],
    split: {
      title: '별풍선 1개 110원은 어디로 갈까',
      lede: '시청자가 110원에 산 별풍선을 BJ는 등급에 따라 60~80원으로 바꿔 받아요. 엑셀방송에서는 대표 BJ가 받은 돈을 게스트 출연자와 다시 나누는데, 그 비율은 공개되지 않아요.',
      rows: [
        { label: '일반 BJ', bj: 60 },
        { label: '베스트 BJ', bj: 70 },
        { label: '파트너 BJ', bj: 80 },
      ],
      price: 110,
      src: 'star',
    },
    context: [
      { text: 'SBS 그것이 알고싶다 1512회(2026년 11월 21일)는 엑셀방송을 "사이버 룸살롱"으로 부르며, 하루 후원금 규모만 수십억 원에 이른다고 전했어요.', src: 'sbs' },
      { text: '성인 인증 없이 유튜브·SNS에서 미성년자도 쉽게 볼 수 있다는 점, 순위가 낮은 출연자에게 벌칙을 주는 구조가 함께 지적됐어요.', src: 'sbs' },
      { text: '플랫폼의 하루 결제 한도는 100만 원이지만 대리결제 업체를 거치면 하루 4,000만 원까지 결제된 사례가 있었어요.', src: 'topDay' },
      { text: '국세청은 2025년 엑셀방송 BJ 9명에 대한 세무조사를 시작했어요.', src: 'small' },
    ],
    faq: [
      {
        q: '엑셀방송이 뭔가요?',
        a: '대표 BJ가 여러 게스트 출연자를 모아 놓고, 출연자별로 받은 별풍선을 엑셀표처럼 실시간 순위로 보여 주며 후원 경쟁을 붙이는 인터넷 방송이에요. 후원 금액에 따라 출연자의 직급과 퇴출이 정해지는 구조가 문제로 지적돼 왔어요.',
      },
      {
        q: '별풍선 1개는 얼마고, 누가 얼마를 가져가나요?',
        a: '시청자는 별풍선 1개를 110원에 사요. BJ는 등급에 따라 일반 60원, 베스트 70원, 파트너 80원으로 바꿔 받고 나머지는 플랫폼 몫이에요. 엑셀방송은 대표 BJ가 받은 돈을 게스트와 다시 나누지만 비율은 공개되지 않아요.',
      },
      {
        q: '1위 대표 BJ 하루 8,500만 원은 어떻게 나온 숫자인가요?',
        a: '별풍선 집계 사이트 기준 2023년 한 해 약 3억 9,756만 개를 받았고, 개당 110원에서 플랫폼 수수료 20%를 빼면 1년 약 290억 원, 하루 약 8,500만 원이라는 언론 추정이에요. 출연자 분배·세금은 빼기 전이라 실제로 손에 쥐는 돈은 이보다 적어요.',
      },
      {
        q: '내 월급과 비교한 숫자는 어떻게 계산했나요?',
        a: '고른 연봉의 2026년 실수령액을 12로 나눈 월급, 209시간으로 나눈 시급으로 나눴어요. 최저시급 비교는 2026년 최저시급 10,320원(세전) 기준이에요.',
      },
      {
        q: '핫이슈 계산기는 얼마나 자주 바뀌나요?',
        a: '돈과 관련된 큰 뉴스가 나오면 새 이슈를 맨 앞에 더해요. 지난 이슈도 위의 이슈 목록에서 계속 계산해 볼 수 있어요. 숫자는 모두 보도된 내용이고 출처를 함께 달아요.',
      },
    ],
    sources: {
      sbs: { label: 'SBS 그것이 알고싶다 1512회 "당신의 도파민은 얼마입니까? 사이버 룸살롱 비즈니스" 예고 보도 (2026년 11월)', url: 'https://supple.kr/news/cmwq88lblnywtkwp8txf1as6x' },
      topDay: { label: '뉴스토마토, 엑셀방송 1위 BJ 2023년 별풍선 3억 9,756만 개·일 8,500만 원 추정, 대리결제로 하루 4,000만 원 결제 (2024년 4월)', url: 'https://newstomato.com/ReadNews.aspx?no=1225415' },
      whale: { label: '다음뉴스(채널A), 엑셀방송에 하루 5,000만 원까지 후원한 큰손 (2024년 3월)', url: 'https://v.daum.net/v/20240324190843944' },
      record: { label: '위키트리, 엑셀방송 하루 별풍선 2,100만 개(18시간) 신기록, 별풍선 개당 110원·BJ 환전 60~80원', url: 'https://www.wikitree.co.kr/articles/989202' },
      small: { label: '다음뉴스, 연 수천억 시장 엑셀방송: 시청자 100명 방송이 월 5,000만 원, 국세청 BJ 9명 조사 (2025년 11월)', url: 'https://v.daum.net/v/20251113045647552' },
      guest: { label: '세계일보, 엑셀방송 게스트 BJ 정산 최소 2,000만 원~최대 3억~5억 원 (2024년 10월)', url: 'https://www.segye.com/newsView/20241022503078' },
      star: { label: '세계일보, 별풍선 개당 환전 일반 60원·베스트 70원·파트너 80원 (2024년 10월)', url: 'https://www.segye.com/newsView/20241022503078' },
    },
  },
]

export const AS_OF = '2026년 12월 7일'
export const latest = ISSUES[0]
export const issueOf = (id) => ISSUES.find((x) => x.id === id) || latest

export function normalize(input = {}) {
  const issue = issueOf(input.i)
  const item = issue.items.find((x) => x.id === input.m) || issue.items[0]
  return { i: issue.id, m: item.id }
}

export function fromSearch(search) {
  const p = new URLSearchParams(search || '')
  return normalize({ i: p.get('i'), m: p.get('m') })
}

export function toSearch(s) {
  const p = new URLSearchParams()
  p.set('i', s.i)
  p.set('m', s.m)
  return p.toString()
}

// 내 연봉(실수령) 기준 비교
export function calculate(state, salary) {
  const s = normalize(state)
  const issue = issueOf(s.i)
  const item = issue.items.find((x) => x.id === s.m)
  const myMonth = salary.net / 12
  const myHour = myMonth / 209
  return {
    state: s,
    issue,
    item,
    amount: item.amount,
    months: item.amount / myMonth,
    years: item.amount / salary.net,
    myHours: item.amount / myHour,
    minHours: item.amount / MIN_WAGE,
    myMonth,
    myHour,
  }
}

// 원 → 짧게: "110원", "5,000만 원", "23억 1,000만 원"
export function wonShort(v) {
  const n = Math.round(v)
  if (n < 10000) return `${n.toLocaleString('ko-KR')}원`
  if (n < 100000000) return `${Math.round(n / 10000).toLocaleString('ko-KR')}만 원`
  const eok = Math.floor(n / 100000000)
  const man = Math.round((n % 100000000) / 10000)
  return man ? `${eok.toLocaleString('ko-KR')}억 ${man.toLocaleString('ko-KR')}만 원` : `${eok.toLocaleString('ko-KR')}억 원`
}
