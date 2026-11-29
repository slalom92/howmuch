// 미국여자프로골프(LPGA) 투어 선수 시즌 공식 상금 자료 (계산은 ../klpga/golf.js)
//
// - LPGA 누리집 기록은 옮기지 않았다. 언론이 보도한 공식 상금(official money)만 옮기고, 선수마다 출처를 단다.
// - 시즌은 11월 22일 CME 그룹 투어 챔피언십으로 끝났다(공식 대회 31개). 티띠꾼·코다·유해란·윤이나는 시즌 최종 금액이고
//   (코다·유해란·윤이나는 최종전 직전 보도 금액 + 최종전 상금), 나머지 선수는 10월 5일 기준 보도라 old: true 로 표시한다.
// - 우승 수(wins)는 그 날짜까지 보도로 확인된 선수만 넣고, 모르면 null 로 둔다.
// - 달러는 PGA 와 같은 환율 하나로 원으로 바꾼다 (../pga/fx.js).
import { LPGA, KLPGA } from '../../lib/menu.js'
import { makeTour } from '../klpga/golf.js'
import { USD_KRW, FX_DATE } from '../pga/fx.js'

const SEASON = 2026
// 1월 29일(개막전 1라운드) ~ 11월 22일(CME 그룹 투어 챔피언십 마지막 날). 대회가 없는 날도 넣는다.
const TOUR_DAYS = 298
const EVENTS_HELD = 31
const AS_OF = '11월 22일'
const OLD_AS_OF = '10월 5일'
const FINAL_WIN_USD = 4000000 // CME 그룹 투어 챔피언십 우승 상금 (2024·2025년 400만 달러)

const won = (usd) => Math.round(usd * USD_KRW)

const SOURCES = {
  ncg: { label: 'National Club Golfer, 2026 LPGA 투어 상금 순위와 출전 대회 수 (10월 5일 기준)', url: 'https://www.nationalclubgolfer.com/tour/lpga/lpga-tour-money-leaders/' },
  sedaily: { label: '서울경제, 티띠꾼 최종전 3연패·시즌 상금 692만 달러로 상금왕 보도 (2026.11.23)', url: 'https://www.sedaily.com/article/20117957' },
  yahoo_final: { label: 'Yahoo Sports, 티띠꾼·코다 시즌 상금 692만·686만 달러와 통산 상금 기록 보도', url: 'https://sports.yahoo.com/articles/thitikul-korda-break-sorenstam-25-212055859.html' },
  nbc_cme: { label: 'NBC Sports, 2026 CME 그룹 투어 챔피언십 선수별 상금 (2026.11.22)', url: 'https://www.nbcsports.com/golf/news/2026-cme-group-tour-championship-prize-money-payout' },
  khan1117: { label: '스포츠경향, 최종전 직전 시즌 상금 코다 631만·유해란 489만 달러 보도 (2026.11.17)', url: 'https://sports.khan.co.kr/article/202611171247003/' },
  hk1117: { label: '한국아이닷컴, 최종전 직전 윤이나 시즌 상금 252만 달러 보도', url: 'https://www.hankooki.com/news/articleView.html?idxno=348649' },
  stn: { label: 'STN뉴스, 2026 LPGA 시즌 결산 (공식 대회 31개, 한국 6승)', url: 'https://www.stnsports.co.kr/news/articleView.html?idxno=325938' },
  gm: { label: 'Golf Monthly, 2026 투어별 상금 1위 비교 (코다 공식 상금·출전 대회·우승 수)', url: 'https://www.golfmonthly.com/news/pga-tour-lpga-tour-dp-world-tour-liv-golf-money-leaders-2026' },
  khan0714: { label: '스포츠경향, 유해란·코다 한 시즌 메이저 2승 보도 (2026.7.14)', url: 'https://sports.khan.co.kr/article/202607141010003' },
  heraldk: { label: '헤럴드경제, 유해란 올해 3승 모두 메이저 보도 (2026.10.4)', url: 'https://www.heraldk.com/article/2026100400335486458' },
  kpmg: { label: 'Golf Channel, 2026 KPMG 위민스 PGA 챔피언십 상금 (총상금 1,300만 달러)', url: 'https://www.golfchannel.com/lpga/news/kpmg-pga-womens-championship-2026-full-payout-from-13-million-purse' },
  khan0719: { label: '스포츠경향, 2026 LPGA 투어 전반기 한국 선수 우승 정리 (2026.7.19)', url: 'https://sports.khan.co.kr/article/202607191508003' },
  cme: { label: 'LPGA, CME 그룹 투어 챔피언십 소개 (우승 상금 400만 달러)', url: 'https://www.lpga.com/tournaments/cme-group-tour-championship/overview' },
  fx: { label: '아시아경제, 11월 27일 원·달러 환율 1,337.9원 (오후 3시 30분 주간 종가)', url: 'https://www.asiae.co.kr/article/2026112715394199343' },
}

const PLAYERS = [
  {
    name: '넬리 코다',
    aliases: ['코다', '넬리 코르다', '코르다', 'nelly korda', 'korda'],
    team: '미국',
    usd: 6863058,
    wins: 4,
    events: null,
    titles: ['상금 2위', '메이저 2승'],
    note: '셰브론 챔피언십을 포함해 메이저 2승, 시즌 4승을 거뒀어요. 최종전 직전까지 상금 1위였지만 3위 상금 55만 달러를 더하고도 티띠꾼에 약 6만 달러 뒤진 2위로 마쳤어요. 최종전 직전 보도 금액(631만 3,058달러)에 최종전 상금을 더한 값이에요.',
    src: ['khan1117', 'nbc_cme', 'yahoo_final', 'khan0714'],
  },
  {
    name: '유해란',
    aliases: ['haeran ryu', 'ryu hae-ran'],
    team: '대한민국',
    usd: 4981270,
    wins: 2,
    events: null,
    titles: ['한국 선수 1위', '메이저 2승'],
    note: '6월 KPMG 위민스 PGA 챔피언십과 7월 아문디 에비앙 챔피언십을 연달아 우승했어요. KPMG 우승 상금 195만 달러는 여자골프 역대 최대 총상금(1,300만 달러) 대회에서 받은 금액이에요. 최종전 직전 보도 금액(489만 7,520달러)에 최종전 공동 16위 상금 8만 3,750달러를 더한 값이에요.',
    src: ['khan1117', 'nbc_cme', 'heraldk', 'kpmg'],
  },
  {
    name: '지노 티띠꾼',
    aliases: ['티띠꾼', '티티꾼', '지노 티티꾼', 'jeeno thitikul', 'thitikul'],
    team: '태국',
    usd: 6920000,
    rounded: true,
    wins: 5,
    events: null,
    titles: ['상금 1위', '다승 1위'],
    note: '최종전 CME 그룹 투어 챔피언십에서 3년 연속 우승해 400만 달러를 받고 코다를 제쳤어요. 이 대회 세 번 우승으로만 1,200만 달러를 벌었고, 통산 상금 2,429만 달러로 안니카 소렌스탐을 넘어 1위가 됐어요. 시즌 상금은 1만 달러 단위로만 보도돼 원화도 어림값이에요.',
    src: ['sedaily', 'yahoo_final', 'nbc_cme'],
  },
  { name: '야마시타 미유', aliases: ['야마시타', 'miyu yamashita', 'yamashita'], team: '일본', usd: 2753653, wins: null, events: 20, titles: [], old: true, src: ['ncg'] },
  { name: '인뤄닝', aliases: ['루오닝 인', 'ruoning yin', 'yin'], team: '중국', usd: 2553624, wins: null, events: 17, titles: [], old: true, src: ['ncg'] },
  {
    name: '윤이나',
    aliases: ['ina yoon', 'yoon ina'],
    team: '대한민국',
    usd: 2620830,
    wins: null,
    events: null,
    titles: [],
    note: 'KPMG 위민스 PGA 챔피언십에서 유해란에 2타 뒤진 2위로 116만 9,107달러를 받았어요. 최종전 직전 보도 금액(252만 4,230달러)에 최종전 공동 11위 상금 9만 6,600달러를 더한 값이에요.',
    src: ['hk1117', 'nbc_cme', 'kpmg'],
  },
  {
    name: '김효주',
    aliases: ['hyo joo kim', 'kim hyo-joo'],
    team: '대한민국',
    usd: 2208441,
    wins: null,
    events: 16,
    titles: [],
    note: '3월 포티넷 파운더스컵과 포드 챔피언십에서 2주 연속 우승했어요. 두 번 모두 코다를 2위로 밀어냈어요.',
    old: true, src: ['ncg', 'khan0719'],
  },
  { name: '브룩 헨더슨', aliases: ['헨더슨', 'brooke henderson', 'henderson'], team: '캐나다', usd: 2125937, wins: null, events: 16, titles: [], old: true, src: ['ncg'] },
  { name: '김세영', aliases: ['sei young kim', 'kim sei-young'], team: '대한민국', usd: 2011447, wins: null, events: 16, titles: [], old: true, src: ['ncg'] },
  { name: '찰리 헐', aliases: ['헐', 'charley hull', 'hull'], team: '잉글랜드', usd: 1861794, wins: null, events: 15, titles: [], old: true, src: ['ncg'] },
  { name: '임진희', aliases: ['jin hee im', 'im jin-hee'], team: '대한민국', usd: 1812859, wins: null, events: 21, titles: [], old: true, src: ['ncg'] },
].map((p) => ({
  ...p,
  prize: won(p.usd),
  note: p.old
    ? `${OLD_AS_OF} 기준 보도 금액이에요. 그 뒤 아시아 대회와 최종전 상금은 확인한 보도가 없어 빠져 있어요.${p.note ? ' ' + p.note : ''}`
    : p.note || `${AS_OF} 시즌 최종전까지 더한 공식 상금이에요.`,
}))

// 질문과 답은 lpga/index.html 의 FAQ 구조화 데이터와 같게 유지한다.
const FAQ = [
  {
    q: '달러를 원으로 어떻게 바꿨나요?',
    a: `${FX_DATE} 서울외환시장 원·달러 종가(1달러 = ${USD_KRW.toLocaleString('ko-KR')}원)로 모든 선수를 똑같이 바꿨어요. 환율이 바뀌면 원화 금액도 달라지고, 선수가 실제로 받은 원화와는 다를 수 있어요.`,
  },
  {
    q: '시즌이 끝난 금액인가요?',
    a: '네, 일부 선수는요. LPGA 투어 2026시즌은 11월 22일 CME 그룹 투어 챔피언십으로 끝났어요. 지노 티띠꾼, 넬리 코다, 유해란, 윤이나는 최종전까지 더한 시즌 최종 금액이고, 나머지 선수는 10월 5일 기준 보도라 그 뒤 대회 상금이 빠져 있어요. 최종 금액이 보도되면 고칠게요.',
  },
  {
    q: '우승 수가 안 보이는 선수가 있어요.',
    a: '기사로 몇 번 우승했는지 확인한 선수만 우승 수를 넣었어요. 나머지 선수는 우승 대신 달러 금액을 보여 드려요.',
  },
  {
    q: '상금은 어디서 가져왔나요?',
    a: 'LPGA 누리집 기록을 옮기지 않고, 미국과 한국 언론이 보도한 공식 상금만 옮겼어요. 선수마다 기사 출처를 달아 두었어요.',
  },
  {
    q: '찾는 선수가 없어요.',
    a: '지금은 시즌 상금 상위권 선수와 한국 선수 중 상금이 보도된 선수만 넣었어요. 시즌 결산 보도가 더 나오면 선수를 더 넣을게요.',
  },
]

export default makeTour({
  id: 'lpga',
  path: LPGA,
  otherPath: KLPGA,
  SEASON,
  TOUR_DAYS,
  EVENTS_HELD, // 시즌 공식 대회 31개 (STN뉴스 결산 보도)
  FINAL_WIN: won(FINAL_WIN_USD),
  FINAL_WIN_USD,
  USD_KRW,
  FX_DATE,
  SOURCES,
  PLAYERS,
  FAQ,
  text: {
    org: 'LPGA',
    who: '미국 LPGA',
    tab: '미국 LPGA',
    title: 'LPGA 투어 선수, 상금 얼마 벌었을까?',
    lede: `선수 이름만 넣으면 ${SEASON} LPGA 투어 시즌 공식 상금을 원화로 바꿔 하루, 1초, 대회 하나 단위로 쪼개 직장인 연봉과 비교해 드려요.`,
    example: '유해란',
    days: `개막전부터 시즌 최종전(${AS_OF})까지`,
    rankLede: `시즌 상금 상위권과 한국 선수예요. 1달러 = ${USD_KRW.toLocaleString('ko-KR')}원(${FX_DATE} 종가)으로 바꿨어요. 이름을 누르면 자세히 볼 수 있어요.`,
    rankNote: '티띠꾼, 코다, 유해란, 윤이나는 시즌 최종 금액이고, 나머지 선수는 10월 5일 기준이에요. 최종 금액이 보도되면 고치고 선수도 더할게요.',
    footer: '상금은 언론이 보도한 LPGA 투어 공식 상금을 돈미터가 옮겨 원화로 바꾼 참고 자료예요. 후원 계약금, 광고 수입, 시즌 보너스는 들어 있지 않아요. 돈미터는 LPGA나 선수와 관계없는 개인 사이트예요.',
    card: `언론 보도 공식 상금, 1달러 ${USD_KRW.toLocaleString('ko-KR')}원`,
  },
  guide: {
    facts: [
      { dt: '상금 1위', dd: '692만 달러', p: `지노 티띠꾼. 원화로 약 ${Math.round(won(6920000) / 1e8).toLocaleString('ko-KR')}억 원이에요. 최종전 우승 상금 400만 달러로 넬리 코다(686만 달러)를 제치고 3년 연속 상금 1위에 올랐어요.` },
      { dt: '한국 선수 최고', dd: '498만 달러', p: '유해란. 메이저 2승으로 시즌 상금 3위에 올랐어요.' },
      { dt: '메이저 최대 우승 상금', dd: '195만 달러', p: 'KPMG 위민스 PGA 챔피언십(총상금 1,300만 달러). 여자골프 역대 최대 총상금 대회로, 유해란이 우승했어요.' },
      { dt: '최종전 우승 상금', dd: '400만 달러', p: 'CME 그룹 투어 챔피언십(총상금 1,100만 달러). 티띠꾼이 3년 연속 우승해 이 대회에서만 1,200만 달러를 받았어요.' },
    ],
    daysHow: `시즌 상금 ÷ ${TOUR_DAYS}일. 1월 29일 개막전부터 ${AS_OF} 시즌 최종전까지, 대회가 없는 날도 넣었어요. 10월 5일 기준 선수도 같은 날수로 나눠 실제보다 조금 작게 나와요.`,
    sources: ['sedaily', 'yahoo_final', 'khan1117', 'nbc_cme', 'kpmg', 'stn', 'fx'],
  },
})
