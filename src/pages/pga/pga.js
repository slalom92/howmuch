// 미국프로골프(PGA) 투어 선수 시즌 공식 상금 자료 (계산은 ../klpga/golf.js)
//
// - PGA투어 누리집 기록은 이용약관상 뉴스 보도·개인 비상업 용도로만 쓸 수 있어 옮기지 않았다.
//   언론이 보도한 공식 상금(official money)만 옮기고, 선수마다 출처를 단다.
// - 페덱스컵 보너스(셰플러 2,300만 달러 등)는 공식 상금이 아니라서 넣지 않았다.
// - 시즌은 11월 23일(월) RSM 클래식으로 끝났다(가을 시리즈 8개, 토요일 비로 하루 순연). 상위 5명은 시즌 종료 뒤 ESPN 상금 순위,
//   반올림한 금액(rounded)은 마지막 대회 직전(11월 17일) 보도다. 김주형은 8월 30일 플레이오프 종료 기준 보도라 가을 시리즈 상금이 빠져 있을 수 있다.
// - 달러는 ./fx.js 의 환율 하나로 고정해 원으로 바꾼다 (LPGA 도 같은 환율을 쓴다).
import { PGA, KLPGA } from '../../lib/menu.js'
import { makeTour } from '../klpga/golf.js'
import { USD_KRW, FX_DATE } from './fx.js'

const SEASON = 2026
// 1월 15일(소니 오픈 1라운드) ~ 11월 23일(RSM 클래식 마지막 날): 정규 대회 34개, 플레이오프 3개, 가을 시리즈 8개
const TOUR_DAYS = 313
const EVENTS_HELD = 45

const won = (usd) => Math.round(usd * USD_KRW)

const SOURCES = {
  gm: { label: 'Golf Monthly, 2026 투어별 상금 1위 비교 (셰플러 공식 상금·출전 대회·우승 수)', url: 'https://www.golfmonthly.com/news/pga-tour-lpga-tour-dp-world-tour-liv-golf-money-leaders-2026' },
  gw: { label: 'Golfweek(USA TODAY), 2026 PGA 투어 상금 상위 25명 (9월 22일 기준)', url: 'https://sports.yahoo.com/articles/jacob-bridgeman-jumps-top-10-162953380.html' },
  gw1117: { label: 'Golfweek(USA TODAY), 2026 PGA 투어 상금 상위 25명 (11월 17일, RSM 클래식 직전 기준)', url: 'https://sports.yahoo.com/articles/pga-tour-season-money-leaders-164947286.html' },
  espn: { label: 'ESPN, 2026 PGA 투어 상금 순위 (시즌 종료 뒤)', url: 'https://www.espn.com/golf/stats' },
  rsm: { label: 'The Golf News Net, 2026 RSM 클래식 최종 결과와 상금 (시즌 마지막 대회, 2026.11.23)', url: 'https://thegolfnewsnet.com/golfnewsnetteam/2026/11/23/2026-the-rsm-classic-final-results-prize-money-payout-pga-tour-leaderboard-and-how-much-each-golfer-won-145672/' },
  biltmore: { label: 'Golf Magic, 2026 빌트모어 챔피언십 최종 결과와 상금 (브리지먼 우승 90만 달러)', url: 'https://www.golfmagic.com/tour/pga-tour/biltmore-championship-final-scores-and-prize-money-payouts-bridgeman-lands-second-win' },
  fall: { label: 'CBS Sports, 2026 페덱스컵 가을 시리즈 8개 대회 일정 발표', url: 'https://www.cbssports.com/golf/news/pga-tour-fedex-cup-fall-schedule-2026' },
  nine: { label: 'USA TODAY, 2026 PGA 투어 상금 순위 (1천만 달러 넘은 선수 9명)', url: 'https://www.galvnews.com/news_reuters/nation/who-made-the-most-money-on-the-pga-tour-in-2026-updated-top-50-earnings/article_c594b0da-d1f3-5abf-bb9e-a9bc7464a56c.html' },
  tc: { label: 'Golf Channel, 2026 투어 챔피언십 상금 (우승 1,000만 달러)', url: 'https://www.golfchannel.com/pga-tour/news/2026-tour-championship-prize-money-full-payout-for-each-golfer-at-east-lake' },
  khan: { label: '스포츠경향, 김시우·김주형 2026 시즌 상금 보도 (2026.8.31)', url: 'https://sports.khan.co.kr/article/202608311111003/' },
  asiae: { label: '아시아경제, PGA 투어 한국 선수 2026 시즌 성적 보도 (2026.8.31)', url: 'https://view.asiae.co.kr/article/2026083121310160945' },
  viva: { label: '브릿지경제, 2026시즌 PGA 정규 투어 결산 (2026.9.2)', url: 'https://www.viva100.com/article/20260902500221' },
  fx: { label: '아시아경제, 11월 27일 원·달러 환율 1,337.9원 (오후 3시 30분 주간 종가)', url: 'https://www.asiae.co.kr/article/2026112715394199343' },
}

const PLAYERS = [
  {
    name: '스코티 셰플러',
    aliases: ['셰플러', 'scottie scheffler', 'scheffler'],
    team: '미국',
    usd: 30937525,
    wins: 3,
    events: 20,
    titles: ['상금 1위', '페덱스컵 우승'],
    note: 'PGA 투어 역사상 처음으로 한 시즌 공식 상금 3,000만 달러를 넘겼어요. 페덱스컵 우승 보너스 2,300만 달러는 공식 상금이 아니라 여기 넣지 않았어요.',
    src: ['gm', 'tc'],
  },
  { name: '캐머런 영', aliases: ['cameron young', 'young'], team: '미국', usd: 15068482, wins: null, events: null, titles: [], note: '시즌이 끝난 뒤 ESPN 상금 순위의 공식 상금이에요.', src: ['espn', 'gw1117'] },
  { name: '맷 피츠패트릭', aliases: ['피츠패트릭', 'matt fitzpatrick', 'fitzpatrick'], team: '잉글랜드', usd: 14679817, wins: null, events: null, titles: [], note: '시즌이 끝난 뒤 ESPN 상금 순위의 공식 상금이에요.', src: ['espn', 'gw1117'] },
  { name: '윈덤 클라크', aliases: ['클라크', 'wyndham clark', 'clark'], team: '미국', usd: 14661436, wins: null, events: null, titles: [], note: '시즌이 끝난 뒤 ESPN 상금 순위의 공식 상금이에요.', src: ['espn', 'gw1117'] },
  { name: '제이컵 브리지먼', aliases: ['브리지먼', 'jacob bridgeman', 'bridgeman'], team: '미국', usd: 11589508, wins: null, events: null, titles: [], note: '9월 가을 시리즈 첫 대회 빌트모어 챔피언십에서 우승해 90만 달러를 더했어요. 시즌이 끝난 뒤 ESPN 상금 순위의 공식 상금이에요.', src: ['espn', 'gw1117', 'biltmore'] },
  { name: '로리 매킬로이', aliases: ['매킬로이', 'rory mcilroy', 'mcilroy'], team: '북아일랜드', usd: 11600000, rounded: true, wins: null, events: null, titles: [], src: ['gw1117'] },
  { name: '빅토르 호블란', aliases: ['호블란', 'viktor hovland', 'hovland'], team: '노르웨이', usd: 11500000, rounded: true, wins: null, events: null, titles: [], src: ['gw1117'] },
  { name: '라이언 제라드', aliases: ['제라드', 'ryan gerard', 'gerard'], team: '미국', usd: 10500000, rounded: true, wins: null, events: null, titles: [], src: ['gw1117'] },
  { name: '크리스 고터럽', aliases: ['고터럽', 'chris gotterup', 'gotterup'], team: '미국', usd: 10400000, rounded: true, wins: null, events: null, titles: [], src: ['gw1117'] },
  {
    name: '김시우',
    aliases: ['si woo kim', 'kim si-woo'],
    team: '대한민국',
    usd: 10271694,
    wins: 0,
    events: 24,
    titles: ['한국 선수 최초 1천만 달러'],
    note: '우승 없이 준우승 3번, 3위 2번을 포함해 24개 대회에서 톱10에 11번 들었어요. 한국 선수가 PGA 투어 한 시즌 상금 1,000만 달러를 넘긴 건 처음이에요. 가을 시리즈가 끝난 11월 17일 보도에서도 금액이 같아요.',
    src: ['khan', 'asiae', 'gw1117'],
  },
  {
    name: '김주형',
    aliases: ['tom kim', 'kim joo-hyung'],
    team: '대한민국',
    usd: 5352960,
    wins: 1,
    events: 23,
    titles: [],
    note: '7월 제네시스 스코티시 오픈에서 33개월 만에 우승했어요. 지난해 상금(149만 6,889달러)의 3.5배가 넘는 금액이에요. 8월 30일 플레이오프 종료 기준 보도라, 가을 시리즈에서 번 상금은 빠져 있을 수 있어요.',
    src: ['khan', 'viva'],
  },
].map((p) => ({
  ...p,
  prize: won(p.usd),
  note: p.note || '시즌 마지막 대회(RSM 클래식) 직전인 11월 17일 보도에 10만 달러 단위로만 나온 금액이라 원화도 어림값이에요.',
}))

// 질문과 답은 pga/index.html 의 FAQ 구조화 데이터와 같게 유지한다.
const FAQ = [
  {
    q: '달러를 원으로 어떻게 바꿨나요?',
    a: `${FX_DATE} 서울외환시장 원·달러 종가(1달러 = ${USD_KRW.toLocaleString('ko-KR')}원)로 모든 선수를 똑같이 바꿨어요. 환율이 바뀌면 원화 금액도 달라지고, 선수가 실제로 받은 원화와는 다를 수 있어요.`,
  },
  {
    q: '페덱스컵 보너스도 들어 있나요?',
    a: '아니요. PGA 투어 공식 상금만 넣었어요. 셰플러가 페덱스컵 1위로 따로 받은 보너스 2,300만 달러처럼 공식 상금으로 치지 않는 보너스는 빠져 있어요.',
  },
  {
    q: '시즌이 끝난 금액인가요?',
    a: `네. PGA 투어 ${SEASON}시즌은 11월 23일 RSM 클래식으로 끝났어요. 상위 5명은 시즌이 끝난 뒤 공식 상금이고, 10만 달러 단위로 표시한 선수는 마지막 대회 직전인 11월 17일 보도예요. 김주형은 8월 30일 플레이오프 종료 기준이라 가을 시리즈 상금이 빠져 있을 수 있어요.`,
  },
  {
    q: '상금은 어디서 가져왔나요?',
    a: 'PGA 투어 누리집 기록은 상업적으로 옮겨 쓸 수 없어서, 미국과 한국 언론이 보도한 공식 상금만 옮겼어요. 선수마다 기사 출처를 달아 두었어요.',
  },
  {
    q: '찾는 선수가 없어요.',
    a: '지금은 시즌 상금 1,000만 달러를 넘긴 선수와 한국 선수 중 상금이 보도된 선수만 넣었어요. 더 많은 선수의 최종 상금이 보도되면 더 넣을게요.',
  },
]

export default makeTour({
  id: 'pga',
  path: PGA,
  otherPath: KLPGA,
  SEASON,
  TOUR_DAYS,
  EVENTS_HELD,
  FINAL_WIN: won(10000000), // 투어 챔피언십 우승 상금 1,000만 달러
  FINAL_WIN_USD: 10000000,
  USD_KRW,
  FX_DATE,
  SOURCES,
  PLAYERS,
  FAQ,
  text: {
    org: 'PGA',
    who: '미국 PGA',
    tab: '미국 PGA',
    title: 'PGA 투어 선수, 상금 얼마 벌었을까?',
    lede: `선수 이름만 넣으면 ${SEASON} PGA 투어 시즌 공식 상금을 원화로 바꿔 하루, 1초, 대회 하나 단위로 쪼개 직장인 연봉과 비교해 드려요.`,
    example: '김시우',
    days: '개막전부터 시즌 마지막 대회(RSM 클래식)까지',
    rankLede: `시즌 상금 1,000만 달러를 넘긴 선수와 한국 선수예요. 1달러 = ${USD_KRW.toLocaleString('ko-KR')}원(${FX_DATE} 종가)으로 바꿨어요. 이름을 누르면 자세히 볼 수 있어요.`,
    rankNote: '시즌은 11월 23일 RSM 클래식으로 끝났어요. 10만 달러 단위로 보이는 선수는 정확한 최종 금액이 보도되면 고칠게요.',
    footer: '상금은 언론이 보도한 PGA 투어 공식 상금을 돈미터가 옮겨 원화로 바꾼 참고 자료예요. 페덱스컵 보너스, 후원 계약금, 광고 수입은 들어 있지 않아요. 돈미터는 PGA 투어나 선수와 관계없는 개인 사이트예요.',
    card: `언론 보도 공식 상금, 1달러 ${USD_KRW.toLocaleString('ko-KR')}원`,
  },
  guide: {
    facts: [
      { dt: '상금 1위', dd: '3,094만 달러', p: `스코티 셰플러. 원화로 약 ${Math.round(won(30937525) / 1e8).toLocaleString('ko-KR')}억 원이에요. PGA 투어 처음으로 한 시즌 3,000만 달러를 넘겼어요.` },
      { dt: '1,000만 달러 넘은 선수', dd: '10명', p: '시즌 마지막 대회 직전인 11월 17일 보도 기준이에요. 가을 시리즈에서 라이언 제라드가 새로 넘었고, 김시우도 이 안에 들었어요. 약 1,000만 달러로 보도된 콜린 모리카와는 반올림 금액이라 세지 않았어요.' },
      { dt: '한국 선수 최고', dd: '1,027만 달러', p: '김시우. 한국 선수 첫 시즌 1,000만 달러로, 2022-23시즌 김주형의 777만 달러를 넘었어요.' },
      { dt: '최종전 우승 상금', dd: '1,000만 달러', p: '투어 챔피언십(총상금 4,000만 달러). 셰플러가 우승해 페덱스컵 챔피언이 됐어요.' },
    ],
    daysHow: `시즌 상금 ÷ ${TOUR_DAYS}일. 1월 15일 개막전부터 11월 23일 RSM 클래식까지, 대회가 없는 날도 넣었어요.`,
    sources: ['gm', 'espn', 'gw1117', 'khan', 'rsm', 'fx'],
  },
})
