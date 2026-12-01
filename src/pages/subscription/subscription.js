// 월 구독료 계산기: OTT·음악·게임·AI·자동차·개인형 이동수단·쇼핑 멤버십·운동 회원권·생활 렌탈 중 쓰는 것과 요금제를 고르면
// 한 달·1년 구독료와 "월급의 몇 %인지, 치킨 몇 마리인지, 몇 년 모으면 무슨 차인지" 를 보여 준다
//
// - 사용자는 숫자를 직접 쓰지 않고 서비스와 요금제(대표 값), 연봉(대표 값)만 고른다.
// - 요금은 부가세 포함 월 요금(원). 1년권만 있거나 1년권이 더 싼 요금제는 1년 값 ÷ 12 (yearly 에 1년 값).
// - 달러로만 결제하는 서비스(클로드)는 보도된 원화 환산값을 쓰고, 환율에 따라 달라진다고 적는다.
// - 출처를 찾지 못한 요금은 넣지 않는다. 값이 바뀌면 SERVICES 의 price 와 SOURCES 만 고치면 된다.
import { SALARIES, PAY_SOURCES } from '../../lib/salary.js'
import { hourlyOf } from '../../lib/sting.js'
import { CARS, SRC as CAR_SRC, USED_AS_OF } from '../car/cars.js'

export { SALARIES }

export const AS_OF = '2026년 12월 1일'
export const DAYS_PER_MONTH = 365 / 12
export const CHICKEN = 23000 // BBQ 황금올리브 (월급 분당 계산기와 같은 값)
export const RAMEN = 1000 // 신라면 봉지 1개 (존버 계산기와 같은 값)

export const SOURCES = {
  ...PAY_SOURCES,
  ott: { label: '똑구, OTT 구독료 비교 2026 (넷플릭스 고객센터 멤버십 및 요금 기준)', url: 'https://www.ddokgu.com/ott-price/' },
  tving: { label: '폭스CG, 티빙 요금제 비교 (2026년 10월 20일 티빙 공식 이용권 페이지 기준)', url: 'https://foxcg.com/tving-price-plans/' },
  wavve: { label: '글래스월렛, 웨이브 요금제 4종 가격 (2026년 4월 웨이브 공식 사이트 기준, 2026년 말까지 동결)', url: 'https://glasswallet.com/blog/wavve-pricing-guide' },
  disney: { label: '허프포스트코리아, 디즈니플러스 광고형 7천 원 출시와 11월 10일 요금 인상', url: 'https://www.huffingtonpost.kr/article/261680' },
  youtube: { label: '유튜브 공식 블로그, 유튜브 프리미엄 라이트 한국 출시 (웹·안드로이드 기준 요금)', url: 'https://blog.youtube/intl/ko-kr/news-and-events/yt-premium-lite-kr/' },
  melon: { label: '데일리안, 멜론 모바일 스트리밍 클럽 7,590원·스트리밍 클럽 8,690원 (2026년 8월)', url: 'https://www.dailian.co.kr/news/view/1673895/' },
  spotify: { label: '스포티파이 공식 Premium 요금제 페이지 (부가세 포함)', url: 'https://spotify.com/kr-ko/premium/' },
  apple: { label: '피클플러스, 애플뮤직 요금 (2026년 8월 기준, 미국은 7월 인상)', url: 'https://pickle.plus/blog/apple-music-price-discount' },
  psplus: { label: '루리웹, PS Plus 한국 요금 인상 (에센셜 12,000원·스페셜 18,000원·디럭스 21,000원)', url: 'https://m.ruliweb.com/ps/board/300001/read/2353857' },
  gamepass: { label: '디스이즈게임, Xbox 게임 패스 국내 가격 (에센셜·프리미엄·PC·얼티밋)', url: 'https://www.thisisgame.com/articles/404184' },
  nso: { label: '더위키, Nintendo Switch Online 국내 가격', url: 'https://thewiki.kr/w/NSO' },
  nsoPack: { label: '한국닌텐도, Nintendo Switch Online + 추가 팩 요금 플랜 (12개월 39,900원)', url: 'https://nintendo.co.kr/news/article/Q0tKRlVXa25aZkFlY2RCaENKYWZOZz09' },
  wow: { label: '블리자드 샵, 월드 오브 워크래프트 게임 시간 (365일 176,000원)', url: 'https://kr.shop.battle.net/ko-kr/product/world-of-warcraft-game-time' },
  wow30: { label: '나무위키, 월드 오브 워크래프트 한국 서비스 요금 (게임 시간 30일 19,800원)', url: 'https://namu.wiki/w/%EC%9B%94%EB%93%9C%20%EC%98%A4%EB%B8%8C%20%EC%9B%8C%ED%81%AC%EB%9E%98%ED%94%84%ED%8A%B8' },
  ff14: { label: '엑스포츠뉴스, 파이널판타지14 한국 서비스 정액제 (30일 19,800원·90일 47,500원)', url: 'https://www.xportsnews.com/article/621078' },
  lineage: { label: 'MTN, 리니지 클래식 월정액 2만 9,700원', url: 'https://news.mtn.co.kr/news-detail/2026021522444640621' },
  genshin: { label: '버프겟, 원신 공월 축복 5,900원 (30일)', url: 'https://buffget.com/ko/news/welkin-moon-enough-for-flins-genshin-70-phase-2-guide' },
  genshinIos: { label: '비트탑업, 원신 공월 축복 PC·구글 5,900원, iOS 7,500원', url: 'https://news.bittopup.com/news/weonsin-gongweol-cugbog-1.97weon-1wi-sangsi-7bae-ssage-12-000weonseog-cungjeon-kombo-gaideu' },
  starrail: { label: '앱스토어, 붕괴: 스타레일 인앱 구입 (열차 보급 허가증 ₩5,900)', url: 'https://apps.apple.com/KR/app/id1599719154' },
  chatgpt: { label: '디지털마케터, 챗GPT 요금제 (2026년 10월 21일 한국 결제 설정, 부가세 포함)', url: 'https://www.digitalmarketer.co.kr/class/chatgpt-astra-basics/chatgpt-plans-and-limits' },
  claude: { label: '디언더독스, 클로드 요금제 한국 웹 결제 가격 (달러, 부가세 포함, 원화 환산)', url: 'https://the-underdogs.kr/news/claude-plans-compare' },
  gemini: { label: '아이엔마케팅, Google AI 요금제 한국 가격 (2026년 11월 13일 기준)', url: 'https://inmarketing.kr/goolgenews/google-ai-pricing-plus-pro-ultra-2026/' },
  m365: { label: '마이크로소프트, Microsoft 365 제품 비교 (한국 월간 요금)', url: 'https://www.microsoft.com/ko-kr/microsoft-365/buy/compare-all-microsoft-365-products' },
  adobe: { label: '어도비, Creative Cloud 플랜 (연간 구독·월별 청구, 부가세 포함)', url: 'https://www.adobe.com/kr/creativecloud/creativity-and-design' },
  adobeAll: { label: '어도비, Creative Cloud 모든 앱·포토그래피 플랜 정가', url: 'https://www.adobe.com/kr/creativecloud/plans.html' },
  fsd: { label: '테슬라코리아, 풀 셀프 드라이빙(감독형) 구독 요금', url: 'https://www.tesla.com/ko_KR/support/full-self-driving-subscriptions' },
  fsdNews: { label: 'ZDNet Korea, 테슬라 FSD 일시불 904만 원에서 월 15만 원 구독제로', url: 'https://zdnet.co.kr/view/?no=20260711140059' },
  teslaConn: { label: '테슬라코리아, 커넥티비티 (프리미엄 커넥티비티 월 9,900원)', url: 'https://www.tesla.com/ko_KR/support/connectivity' },
  bluelink: { label: '현대자동차, 블루링크 요금제 (5년 무료 뒤 1년 약정 5,500원·무약정 11,000원)', url: 'https://www.hyundai.com/kr/ko/digital-customer-support/app/myhyundai/bluelink-registration' },
  kia: { label: '기아, Kia Connect 요금제 안내 (기본 9,900원·1년 약정 5,500원, 부가세 포함)', url: 'https://connect.kia.com/kr/03_payment/basics.html' },
  coupang: { label: 'KPI뉴스, 쿠팡 와우 멤버십 7,890원·네이버플러스 멤버십 4,900원', url: 'https://www.kpinews.kr/newsView/1065597975049992' },
  naver: { label: 'CEO스코어데일리, 네이버플러스 멤버십 월 4,900원에 넷플릭스 광고형 포함', url: 'https://www.ceoscoredaily.com/page/view/2025070713511787536' },
  watcha: { label: '글래스월렛, 왓챠 베이직 7,900원·프리미엄 12,900원 (2026년 7월 왓챠 고객센터 기준)', url: 'https://glasswallet.com/blog/watcha-pricing-guide' },
  laftel: { label: '피클플러스, 라프텔 웹 결제 베이직 9,900원·프리미엄 14,900원 (2026년 9월 라프텔 공식 페이지 기준)', url: 'https://pickle.plus/blog/laftel-sharing-premium-pickleplus' },
  millie: { label: 'LG유플러스 유독, 밀리의 서재 1개월 구독권 월 11,900원', url: 'https://www.lguplus.com/pogg/product/밀리의서재-1개월-new' },
  ridi: { label: '피클플러스, 리디셀렉트 정상 구독가 월 4,900원 (2026년 10월)', url: 'https://pickle.plus/blog/ridiselect-subscription-discount' },
  icloud: { label: '애플, iCloud+ 한국 요금 (50GB·200GB·2TB)', url: 'https://www.apple.com/kr/icloud/' },
  icloudBig: { label: '위키독스, iCloud+ 한국 공식 가격표 (6TB 44,000원·12TB 88,000원)', url: 'https://wikidocs.net/blog/@devicepick/36247/' },
  googleOne: { label: '위키독스, Google One 한국 요금 (2026년 11월 8일 공식 페이지 기준, 100GB 월 2,400원)', url: 'https://wikidocs.net/blog/@devicepick/36253/' },
  talkCloud: { label: '뉴시스, 카카오 톡클라우드 요금 (30GB 2,100원·50GB 3,100원·200GB 5,100원·2TB 12,000원)', url: 'https://www.newsis.com/view/NISX20250714_0003251077' },
  kakao: { label: '카카오, 카카오멤버십 월 4,900원 출시 (이모티콘 플러스 3,900원 상당 포함)', url: 'https://www.kakaocorp.com/page/detail/12153' },
  baemin: { label: 'SBS Biz, 배민클럽 에디션 2 출시 (구독료 월 3,990원)', url: 'https://biz.sbs.co.kr/amp/article/20000337807' },
  yogiyo: { label: '머니투데이, 요기패스X 구독료 월 2,900원', url: 'https://www.mt.co.kr/tech/2025/12/27/2025122610135070666' },
  grocery: { label: 'ZDNet Korea, 쓱세븐클럽 2,900원·클럽 오아시스 2,000원·컬리멤버스 1,900원', url: 'https://zdnet.co.kr/view/?no=20260623161913' },
  ssgTving: { label: '비즈워치, 쓱세븐클럽에 1,000원을 더하면 티빙까지 (결합 요금제)', url: 'https://news.bizwatch.co.kr/article/consumer/2026/04/29/0034' },
  gmarket: { label: '바이라인네트워크, G마켓 꼭 멤버십 월 2,900원', url: 'https://byline.network/2026/04/23_1029887/' },
  chicken: { label: 'MTN, BBQ 황금올리브치킨 후라이드 23,000원', url: 'https://news.mtn.co.kr/news-detail/2024052111194813151' },
  ramen: { label: 'SBS Biz, 신라면 봉지 1개 1천 원', url: 'https://biz.sbs.co.kr/amp/article/20000284952' },
  encar: CAR_SRC.encar,
  gym: { label: '소비자교육중앙회, 체육시설업 가격표시 모니터링 (2022년 헬스장 952곳 1·3·12개월 평균 이용료)', url: 'https://www.ncce.or.kr/_rb/_view.html?Ncode=b3&number=13117' },
  golfRange: { label: '효창골프연습장 요금표 (서울 용산, 2026년 8월 26일 시행)', url: 'https://www.hyochanggolfclub.co.kr/' },
  swim: { label: '서울시 체육시설관리사업소, 잠실수영장 강습·자유수영 이용료 (성인)', url: 'https://stadium.seoul.go.kr/lecture/fee' },
  water: { label: '폭선, 코웨이 아이콘 정수기 렌탈 요금 (2026년 9월 3일, 할인 기간이 끝난 뒤 월 요금)', url: 'https://foxun.net/aicon-water-purifier-2-rental/' },
  bidet: { label: '유리지갑, 비데 렌탈 요금 (2026년 8월 19일 코웨이·청호나이스 렌탈몰 기준)', url: 'https://glasswallet.com/blog/bidet-rental-cost-guide/' },
  mattress: { label: '폭선, 매트리스 렌탈 월 요금 (2026년 8월 31일, 쿠쿠 공식 방문관리 요금 포함)', url: 'https://foxun.net/mattress-rental-cost/' },
  ddareungi: { label: '서울시, 공공자전거 따릉이 이용 요금 (정기권 1시간권·2시간권, 2026년 3월 10일 수정)', url: 'https://news.seoul.go.kr/traffic/archives/33719' },
  climateBike: { label: '내 손안에 서울, 기후동행카드에 3,000원 더하면 따릉이 30일 2시간씩 무제한', url: 'https://mediahub.seoul.go.kr/archives/2013755' },
  elecle: { label: '한국경제, 쏘카일레클 무제한 패스 출시 (1개월 7,900원·4개월 19,900원·12개월 49,900원)', url: 'https://www.hankyung.com/article/202509091635i' },
  swing: { label: '앱스토어, 스윙 베이직 멤버십 월 4,900원 (잠금해제 무제한 무료, 10분당 1,000원)', url: 'https://apps.apple.com/kr/app/id1459344011' },
  morning: { label: '뉴스와, 기아 모닝 2021년식 중고 평균 등록가격 1,099만 원 (2026년 10월)', url: 'https://www.news-wa.com/article/automobiles/2026/10/29/20261029500018' },
}

export const CATEGORIES = [
  { id: 'ott', label: '영상' },
  { id: 'music', label: '음악' },
  { id: 'book', label: '책' },
  { id: 'game', label: '게임' },
  { id: 'ai', label: 'AI·소프트웨어' },
  { id: 'cloud', label: '저장공간·카톡' },
  { id: 'food', label: '배달·장보기' },
  { id: 'shop', label: '쇼핑 멤버십' },
  { id: 'car', label: '자동차' },
  { id: 'pm', label: '개인형 이동수단' },
  { id: 'fit', label: '운동' },
  { id: 'rental', label: '생활 렌탈' },
]

// tiers: [{ id, label, price(월, 원), yearly?(1년 값), note? }] / def: 처음 고를 때 켜지는 요금제
export const SERVICES = [
  // 영상
  {
    id: 'netflix', cat: 'ott', name: '넷플릭스', def: 'std', src: ['ott'],
    tiers: [
      { id: 'ad', label: '광고형 스탠다드', price: 7000 },
      { id: 'std', label: '스탠다드', price: 13500 },
      { id: 'pre', label: '프리미엄', price: 17000 },
    ],
  },
  {
    id: 'youtube', cat: 'ott', name: '유튜브 프리미엄', def: 'pre', src: ['youtube'], note: '웹·안드로이드 결제 기준이에요. 아이폰 앱에서 결제하면 더 비싸요.',
    tiers: [
      { id: 'lite', label: '라이트', price: 8500, note: '음악 빼고' },
      { id: 'pre', label: '프리미엄', price: 14900, note: '뮤직 포함' },
    ],
  },
  {
    id: 'tving', cat: 'ott', name: '티빙', def: 'std', src: ['tving'],
    tiers: [
      { id: 'ad', label: '광고형 스탠다드', price: 5500 },
      { id: 'basic', label: '베이직', price: 9500 },
      { id: 'std', label: '스탠다드', price: 13500 },
      { id: 'pre', label: '프리미엄', price: 17000 },
    ],
  },
  {
    id: 'wavve', cat: 'ott', name: '웨이브', def: 'std', src: ['wavve'],
    tiers: [
      { id: 'ad', label: '광고형 스탠다드', price: 5500 },
      { id: 'basic', label: '베이직', price: 7900 },
      { id: 'std', label: '스탠다드', price: 10900 },
      { id: 'pre', label: '프리미엄', price: 13900 },
    ],
  },
  {
    id: 'disney', cat: 'ott', name: '디즈니+', def: 'std', src: ['disney'], note: '2026년 11월 10일 이후 새로 가입할 때 요금이에요. 그 전 가입자는 당분간 예전 요금을 내요.',
    tiers: [
      { id: 'ad', label: '광고형 스탠다드', price: 7000 },
      { id: 'std', label: '스탠다드', price: 11500 },
      { id: 'pre', label: '프리미엄', price: 16500 },
    ],
  },
  {
    id: 'watcha', cat: 'ott', name: '왓챠', def: 'basic', src: ['watcha'],
    tiers: [
      { id: 'basic', label: '베이직', price: 7900 },
      { id: 'pre', label: '프리미엄', price: 12900, note: '4대·4K' },
    ],
  },
  {
    id: 'laftel', cat: 'ott', name: '라프텔', def: 'basic', src: ['laftel'], note: '웹 결제 기준이에요. 앱에서 결제하면 더 비싸요.',
    tiers: [
      { id: 'basic', label: '베이직', price: 9900 },
      { id: 'pre', label: '프리미엄', price: 14900, note: '4명' },
    ],
  },
  // 음악
  {
    id: 'ytmusic', cat: 'music', name: '유튜브 뮤직', def: 'pre', src: ['youtube'], note: '유튜브 프리미엄에 이미 들어 있어요. 따로 쓸 때만 고르세요.',
    tiers: [{ id: 'pre', label: '뮤직 프리미엄', price: 11990 }],
  },
  {
    id: 'melon', cat: 'music', name: '멜론', def: 'all', src: ['melon'],
    tiers: [
      { id: 'mob', label: '모바일 스트리밍 클럽', price: 7590, note: '휴대폰만' },
      { id: 'all', label: '스트리밍 클럽', price: 8690 },
    ],
  },
  {
    id: 'spotify', cat: 'music', name: '스포티파이', def: 'ind', src: ['spotify'],
    tiers: [
      { id: 'basic', label: '베이직', price: 8690, note: '다운로드 없음' },
      { id: 'ind', label: '개인', price: 11990 },
      { id: 'duo', label: '듀오', price: 17985, note: '2명' },
    ],
  },
  {
    id: 'apple', cat: 'music', name: '애플 뮤직', def: 'ind', src: ['apple'], note: '미국은 2026년 7월에 올랐어요. 한국 요금도 오를 수 있어요.',
    tiers: [
      { id: 'ind', label: '개인', price: 8900 },
      { id: 'fam', label: '가족', price: 13500, note: '최대 6명' },
    ],
  },
  // 책
  {
    id: 'millie', cat: 'book', name: '밀리의 서재', def: 'm1', src: ['millie'],
    tiers: [{ id: 'm1', label: '전자책 월 구독', price: 11900 }],
  },
  {
    id: 'ridi', cat: 'book', name: '리디셀렉트', def: 'sel', src: ['ridi'],
    tiers: [{ id: 'sel', label: '셀렉트', price: 4900 }],
  },
  // 게임
  {
    id: 'psplus', cat: 'game', name: 'PS Plus', def: 'ess', src: ['psplus'], note: '1년권은 1개월권보다 싸서 1년 값을 12로 나눴어요.',
    tiers: [
      { id: 'ess', label: '에센셜', price: 12000 },
      { id: 'ext', label: '스페셜', price: 18000 },
      { id: 'dlx', label: '디럭스', price: 21000 },
      { id: 'ess12', label: '에센셜 1년권', price: 7200, yearly: 86400 },
      { id: 'dlx12', label: '디럭스 1년권', price: 14250, yearly: 171000 },
    ],
  },
  {
    id: 'gamepass', cat: 'game', name: 'Xbox 게임 패스', def: 'ult', src: ['gamepass'],
    tiers: [
      { id: 'ess', label: '에센셜', price: 10800 },
      { id: 'pre', label: '프리미엄', price: 14900 },
      { id: 'pc', label: 'PC 게임 패스', price: 18000 },
      { id: 'ult', label: '얼티밋', price: 29000 },
    ],
  },
  {
    id: 'nso', cat: 'game', name: '닌텐도 스위치 온라인', def: 'y12', src: ['nso', 'nsoPack'], note: '1년권은 1년 값을 12로 나눴어요. 추가 팩은 1년권만 있어요.',
    tiers: [
      { id: 'm1', label: '1개월권', price: 4900 },
      { id: 'y12', label: '1년권', price: 1658, yearly: 19900 },
      { id: 'pack', label: '+ 추가 팩 1년권', price: 3325, yearly: 39900 },
    ],
  },
  {
    id: 'wow', cat: 'game', name: '월드 오브 워크래프트', def: 'd30', src: ['wow30', 'wow'], note: '정액제 게임이에요. 1년권은 1년 값을 12로 나눴어요.',
    tiers: [
      { id: 'd30', label: '30일', price: 19800 },
      { id: 'd365', label: '365일권', price: 14667, yearly: 176000 },
    ],
  },
  {
    id: 'ff14', cat: 'game', name: '파이널판타지14', def: 'd30', src: ['ff14'], note: '한국 서버 정액제예요. 90일권은 90일 값을 3으로 나눴어요.',
    tiers: [
      { id: 'd30', label: '30일', price: 19800 },
      { id: 'd90', label: '90일권', price: 15833, per: '90일 47,500원 ÷ 3' },
    ],
  },
  {
    id: 'lineage', cat: 'game', name: '리니지 클래식', def: 'm', src: ['lineage'], note: '2026년 2월 정식 서비스를 시작한 정액제 리니지예요.',
    tiers: [{ id: 'm', label: '월정액', price: 29700 }],
  },
  {
    id: 'genshin', cat: 'game', name: '원신', def: 'welkin', src: ['genshin', 'genshinIos'], note: '30일짜리 월정액 상품이에요. 자동 갱신이 아니라 매달 다시 사요. 아이폰에서 사면 7,500원이에요.',
    tiers: [{ id: 'welkin', label: '공월 축복', price: 5900 }],
  },
  {
    id: 'starrail', cat: 'game', name: '붕괴: 스타레일', def: 'pass', src: ['starrail'], note: '30일짜리 월정액 상품이에요. 매달 다시 사요.',
    tiers: [{ id: 'pass', label: '열차 보급 허가증', price: 5900 }],
  },
  // AI·소프트웨어
  {
    id: 'chatgpt', cat: 'ai', name: '챗GPT', def: 'plus', src: ['chatgpt'],
    tiers: [
      { id: 'go', label: 'Go', price: 13000 },
      { id: 'plus', label: 'Plus', price: 29000 },
      { id: 'pro', label: 'Pro', price: 159000 },
      { id: 'pro20', label: 'Pro 20배', price: 299000 },
    ],
  },
  {
    id: 'claude', cat: 'ai', name: '클로드', def: 'pro', src: ['claude'], note: '웹에서 달러로 결제해요(부가세 포함 22·110·220달러). 원화는 보도된 환산값이라 환율에 따라 달라져요.',
    tiers: [
      { id: 'pro', label: 'Pro', price: 29205 },
      { id: 'pro12', label: 'Pro 1년 결제', price: 23895, note: '월 18달러꼴' },
      { id: 'max', label: 'Max', price: 146025 },
      { id: 'ultra', label: 'Ultra', price: 292050 },
    ],
  },
  {
    id: 'gemini', cat: 'ai', name: '구글 AI (제미나이)', def: 'pro', src: ['gemini'],
    tiers: [
      { id: 'plus', label: 'AI 플러스', price: 7500, note: '400GB' },
      { id: 'plus2', label: 'AI 플러스 2TB', price: 11900 },
      { id: 'pro', label: 'AI 프로', price: 29000 },
      { id: 'ultra', label: 'AI 울트라', price: 119000 },
      { id: 'ultra20', label: 'AI 울트라 20배', price: 300000 },
    ],
  },
  {
    id: 'm365', cat: 'ai', name: '마이크로소프트 365', def: 'per', src: ['m365'],
    tiers: [
      { id: 'per', label: 'Personal', price: 12500 },
      { id: 'fam', label: 'Family', price: 15500 },
      { id: 'pre', label: 'Premium', price: 29000 },
    ],
  },
  {
    id: 'adobe', cat: 'ai', name: '어도비', def: 'ps', src: ['adobe', 'adobeAll'], note: '1년 약정에 매달 내는 요금이에요. 첫해 할인은 뺐어요.',
    tiers: [
      { id: 'lr', label: '라이트룸', price: 15200 },
      { id: 'photo', label: '포토그래피', price: 26400 },
      { id: 'ps', label: '포토샵', price: 34900 },
      { id: 'all', label: '모든 앱', price: 78100 },
    ],
  },
  // 저장공간·카톡
  {
    id: 'icloud', cat: 'cloud', name: 'iCloud+', def: 'g200', src: ['icloud', 'icloudBig'],
    tiers: [
      { id: 'g50', label: '50GB', price: 1100 },
      { id: 'g200', label: '200GB', price: 4400 },
      { id: 't2', label: '2TB', price: 14000 },
      { id: 't6', label: '6TB', price: 44000 },
      { id: 't12', label: '12TB', price: 88000 },
    ],
  },
  {
    id: 'googleone', cat: 'cloud', name: '구글 원', def: 'g100', src: ['googleOne'], note: '2TB부터는 구글 AI 요금제에 묶여 있어요. AI·소프트웨어의 구글 AI에서 골라 주세요.',
    tiers: [{ id: 'g100', label: 'Basic 100GB', price: 2400 }],
  },
  {
    id: 'talkcloud', cat: 'cloud', name: '카카오 톡클라우드', def: 'g50', src: ['talkCloud'], note: '예전 톡서랍 플러스예요. 2025년 8월 전에 가입했다면 예전 요금을 그대로 내요.',
    tiers: [
      { id: 'g30', label: '30GB', price: 2100 },
      { id: 'g50', label: '50GB', price: 3100 },
      { id: 'g200', label: '200GB', price: 5100 },
      { id: 't2', label: '2TB', price: 12000 },
    ],
  },
  {
    id: 'emoticon', cat: 'cloud', name: '이모티콘 플러스', def: 'ep', src: ['kakao'],
    tiers: [{ id: 'ep', label: '이모티콘 무제한', price: 3900 }],
  },
  // 배달·장보기
  {
    id: 'baemin', cat: 'food', name: '배민클럽', def: 'club', src: ['baemin'], note: '배달팁 무료와 B마트 10% 할인이 들어 있어요.',
    tiers: [{ id: 'club', label: '배민클럽', price: 3990 }],
  },
  {
    id: 'yogiyo', cat: 'food', name: '요기패스X', def: 'x', src: ['yogiyo'], note: '네이버플러스 멤버십이 있으면 무료로 쓸 수 있어요.',
    tiers: [{ id: 'x', label: '요기패스X', price: 2900 }],
  },
  {
    id: 'ssg', cat: 'food', name: '쓱세븐클럽', def: 'base', src: ['grocery', 'ssgTving'],
    tiers: [
      { id: 'base', label: '기본', price: 2900 },
      { id: 'tving', label: '+ 티빙', price: 3900 },
    ],
  },
  {
    id: 'kurly', cat: 'food', name: '컬리멤버스', def: 'km', src: ['grocery'],
    tiers: [{ id: 'km', label: '컬리멤버스', price: 1900 }],
  },
  {
    id: 'oasis', cat: 'food', name: '클럽 오아시스', def: 'co', src: ['grocery'], note: '7개월째부터는 구독료를 포인트로 돌려줘요.',
    tiers: [{ id: 'co', label: '클럽 오아시스', price: 2000 }],
  },
  // 자동차
  {
    id: 'fsd', cat: 'car', name: '테슬라 FSD(감독형)', def: 'basic', src: ['fsd', 'fsdNews'], note: '2026년 8월부터 일시불(904만 3천 원) 대신 월 구독만 팔아요.',
    tiers: [
      { id: 'basic', label: '기본 오토파일럿 차', price: 150000 },
      { id: 'eap', label: '향상된 오토파일럿 차', price: 75000 },
    ],
  },
  {
    id: 'teslaconn', cat: 'car', name: '테슬라 프리미엄 커넥티비티', def: 'pre', src: ['teslaConn'],
    tiers: [{ id: 'pre', label: '프리미엄 커넥티비티', price: 9900 }],
  },
  {
    id: 'bluelink', cat: 'car', name: '현대 블루링크', def: 'free', src: ['bluelink'], note: '신차는 처음 5년 무료예요. 무료 기간이 끝난 뒤 요금이에요.',
    tiers: [
      { id: 'y1', label: '1년 약정', price: 5500 },
      { id: 'free', label: '무약정', price: 11000 },
    ],
  },
  {
    id: 'kia', cat: 'car', name: '기아 커넥트', def: 'base', src: ['kia'], note: '신차는 1~5년 무료예요. 무료 기간이 끝난 뒤 요금이에요.',
    tiers: [
      { id: 'y1', label: '1년 약정', price: 5500 },
      { id: 'base', label: '기본', price: 9900 },
    ],
  },
  // 개인형 이동수단: 공공자전거·공유 전기자전거·공유 킥보드 정기권
  {
    id: 'ddareungi', cat: 'pm', name: '따릉이', def: 'h1m1', src: ['ddareungi', 'climateBike'], note: '서울 공공자전거예요. 한 번 빌려 1시간(2시간권은 2시간)까지 타고, 넘으면 5분마다 200원이 붙어요. 365일권은 12로 나눴어요.',
    tiers: [
      { id: 'h1m1', label: '1시간권 30일', price: 5000 },
      { id: 'h1y1', label: '1시간권 365일', price: 2500, yearly: 30000 },
      { id: 'h2m1', label: '2시간권 30일', price: 7000 },
      { id: 'h2y1', label: '2시간권 365일', price: 3333, yearly: 40000 },
      { id: 'climate', label: '기후동행카드에 추가', price: 3000, note: '2시간권·카드값 따로' },
    ],
  },
  {
    id: 'elecle', cat: 'pm', name: '쏘카일레클 무제한 패스', def: 'm1', src: ['elecle'], note: '공유 전기자전거를 한 번에 15분까지 무제한으로 타요. 15분을 넘기면 분당 요금이 붙어요. 긴 기간권은 한 달 값으로 나눴어요.',
    tiers: [
      { id: 'm1', label: '1개월권', price: 7900 },
      { id: 'm4', label: '4개월권', price: 4975, per: '4개월 19,900원 ÷ 4' },
      { id: 'm12', label: '12개월권', price: 4158, yearly: 49900 },
    ],
  },
  {
    id: 'swing', cat: 'pm', name: '스윙 베이직 멤버십', def: 'basic', src: ['swing'], note: '공유 킥보드·전기자전거의 잠금해제 요금이 무료가 되는 멤버십이에요. 타는 값은 10분에 1,000원 따로 내요.',
    tiers: [{ id: 'basic', label: '월 멤버십', price: 4900 }],
  },
  // 쇼핑 멤버십
  {
    id: 'coupang', cat: 'shop', name: '쿠팡 와우', def: 'wow', src: ['coupang'], note: '쿠팡플레이와 쿠팡이츠 무료배달이 같이 들어 있어요.',
    tiers: [{ id: 'wow', label: '와우 멤버십', price: 7890 }],
  },
  {
    id: 'naver', cat: 'shop', name: '네이버플러스', def: 'np', src: ['naver', 'coupang'], note: '넷플릭스 광고형을 혜택으로 고를 수 있어요.',
    tiers: [{ id: 'np', label: '멤버십', price: 4900 }],
  },
  {
    id: 'gmarket', cat: 'shop', name: 'G마켓 꼭 멤버십', def: 'ggok', src: ['gmarket'], note: '적립액이 회비보다 적으면 차액을 캐시로 돌려줘요.',
    tiers: [{ id: 'ggok', label: '꼭 멤버십', price: 2900 }],
  },
  {
    id: 'kakaomem', cat: 'shop', name: '카카오멤버십', def: 'km', src: ['kakao'], note: '이모티콘 플러스나 톡클라우드 중 하나가 들어 있어요.',
    tiers: [{ id: 'km', label: '카카오멤버십', price: 4900 }],
  },
  // 운동: 회원권도 매달(또는 몇 달마다) 빠져나가는 돈이라 같이 센다
  {
    id: 'gym', cat: 'fit', name: '헬스장', def: 'm3', src: ['gym'], note: '2022년 전국 헬스장 952곳 가격표의 평균이에요. 동네·브랜드에 따라 2만 원부터 40만 원대까지 차이가 커요.',
    tiers: [
      { id: 'm1', label: '1개월씩 등록', price: 95467 },
      { id: 'm3', label: '3개월 등록', price: 73512, per: '3개월 220,536원 ÷ 3' },
      { id: 'y1', label: '12개월 등록', price: 48222, yearly: 578662 },
    ],
  },
  {
    id: 'golfrange', cat: 'fit', name: '골프연습장', def: 'm1', src: ['golfRange'], note: '서울 용산 효창골프연습장 회원 요금이에요. 연습장마다 차이가 커요. 락커는 한 달 2만 원 따로예요.',
    tiers: [
      { id: 'm1', label: '1개월 회원', price: 250000, note: '하루 90분' },
      { id: 'y1', label: '12개월 회원', price: 233333, yearly: 2800000, note: '하루 70분·락커' },
    ],
  },
  {
    id: 'swim', cat: 'fit', name: '수영장', def: 'w3', src: ['swim'], note: '서울 잠실수영장(공공) 성인 요금이에요. 사설 수영장 강습은 더 비싸요.',
    tiers: [
      { id: 'w2', label: '강습 주 2회', price: 40000 },
      { id: 'w3', label: '강습 주 3회', price: 60000 },
      { id: 'w5', label: '강습 주 5회', price: 85000, note: '상급·연수반' },
      { id: 'free', label: '자유수영 월 회원', price: 80000, note: '평일 매일' },
    ],
  },
  // 생활 렌탈: 할인 기간(첫 몇 달 반값 등)이 끝난 뒤 내는 한 달 렌탈료
  {
    id: 'water', cat: 'rental', name: '정수기', def: 'icon3', src: ['water'], note: '코웨이 아이콘 정수기 렌탈료예요. 처음 12~18개월 반값 할인은 빼고, 할인이 끝난 뒤 요금을 넣었어요.',
    tiers: [
      { id: 'icon2', label: '코웨이 아이콘2', price: 27900 },
      { id: 'icon3', label: '코웨이 아이콘3', price: 28900 },
      { id: 'pro', label: '코웨이 아이콘 프로', price: 29900 },
    ],
  },
  {
    id: 'bidet', cat: 'rental', name: '비데', def: 'style', src: ['bidet'], note: '렌탈몰에 표시된 한 달 렌탈료예요. 할인 행사 값은 뺐어요.',
    tiers: [
      { id: 'b400', label: '청호나이스 트윈노즐 B400', price: 12900 },
      { id: 'style', label: '코웨이 스타일 비데', price: 19900 },
      { id: 'manner', label: '코웨이 더매너 비데 플러스', price: 31400 },
    ],
  },
  {
    id: 'mattress', cat: 'rental', name: '매트리스', def: 'tight', src: ['mattress'], note: '퀸·라지킹 크기 렌탈료예요. 쿠쿠는 공식 방문관리 요금, 코웨이는 렌탈몰 시작가예요.',
    tiers: [
      { id: 'tight', label: '쿠쿠 타이트탑 퀸', price: 25900, note: '방문관리' },
      { id: 'euro', label: '쿠쿠 유로탑 퀸', price: 33900, note: '방문관리' },
      { id: 's8', label: '코웨이 S8+ 라지킹', price: 105900 },
    ],
  },
]

const SERVICE_MAP = Object.fromEntries(SERVICES.map((s) => [s.id, s]))
export const serviceOf = (id) => SERVICE_MAP[id]
export const tierOf = (svc, id) => svc.tiers.find((t) => t.id === id) || svc.tiers.find((t) => t.id === svc.def) || svc.tiers[0]

// 처음 들어오면 많이 쓰는 셋을 켜 둔다
export const DEFAULT_PICKS = { netflix: 'std', youtube: 'pre', coupang: 'wow' }
export const DEFAULTS = { pay: '4500', s: DEFAULT_PICKS }

export const salaryOf = (id) => SALARIES.find((s) => s.id === id) || SALARIES.find((s) => s.id === DEFAULTS.pay)

// 고른 것만 남기고 요금제가 없으면 기본 요금제로
export function normalize(st) {
  const pay = SALARIES.some((s) => s.id === st.pay) ? st.pay : DEFAULTS.pay
  const s = {}
  for (const [id, t] of Object.entries(st.s || {})) {
    const svc = serviceOf(id)
    if (svc) s[id] = tierOf(svc, t).id
  }
  return { pay, s }
}

// 주소: ?s=netflix.std-youtube.pre&pay=6000 (아무것도 안 고르면 s=none, s 가 없으면 처음 셋)
export function picksFrom(v) {
  if (v == null) return { ...DEFAULT_PICKS }
  if (v === 'none' || v === '') return {}
  const out = {}
  for (const part of v.split('-')) {
    const [id, t] = part.split('.')
    if (id) out[id] = t || ''
  }
  return out
}

export function picksTo(s) {
  const keys = SERVICES.map((x) => x.id).filter((id) => s[id])
  if (!keys.length) return 'none'
  return keys.map((id) => `${id}.${s[id]}`).join('-')
}

const samePicks = (a, b) => picksTo(a) === picksTo(b)

export function fromSearch(search) {
  const p = new URLSearchParams(search || '')
  return normalize({ pay: p.get('pay'), s: picksFrom(p.get('s')) })
}

export function toSearch(st) {
  const p = new URLSearchParams()
  if (!samePicks(st.s, DEFAULT_PICKS)) p.set('s', picksTo(st.s))
  if (st.pay !== DEFAULTS.pay) p.set('pay', st.pay)
  const q = p.toString()
  return q ? `?${q}` : ''
}

// 차: 2023년식 중고 시세(만 원) — 자차 계산기와 같은 표
const WON = 10000
const carName = (c) => (c.model.includes(c.maker) ? c.model.replace(/^더 뉴 /, '') : `${c.maker} ${c.model}`)
// 5년 된(2021년식) 기아 모닝: 자차 계산기 목록에 없는 차라 따로 둔다 (own: 자차 계산기로 넘기지 않음)
export const MORNING = { id: 'morning', name: '5년 된 기아 모닝', price: 1099 * WON, own: true, year: 2021 }

export const CAR_LADDER = [
  MORNING,
  ...['ray', 'casper', 'avante', 'k5', 'grandeur', 'g80', 'bmw5', 'gv80', 'cayenne-coupe']
    .map((id) => CARS.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => ({ id: c.id, name: carName(c), price: c.used * WON, year: 2023 })),
].sort((a, b) => a.price - b.price)

// 모은 돈으로 살 수 있는 가장 비싼 차 (2023년식 중고). 레이도 못 사면 null
export function carFor(total) {
  const list = [MORNING, ...CARS.map((c) => ({ id: c.id, name: carName(c), price: c.used * WON }))].filter((c) => c.price <= total)
  if (!list.length) return null
  return list.reduce((a, b) => (b.price > a.price ? b : a))
}

export function calculate(state) {
  const st = normalize(state)
  const salary = salaryOf(st.pay)
  const pay = salary.net / 12
  const hourly = hourlyOf(salary, 'net')
  const items = SERVICES.filter((x) => st.s[x.id]).map((svc) => {
    const tier = tierOf(svc, st.s[svc.id])
    return { id: svc.id, cat: svc.cat, name: svc.name, tier, price: tier.price }
  })
  const monthly = items.reduce((a, b) => a + b.price, 0)
  const yearly = monthly * 12
  const sorted = [...items].sort((a, b) => b.price - a.price)
  const byCat = CATEGORIES.map((c) => ({ ...c, amount: items.filter((i) => i.cat === c.id).reduce((a, b) => a + b.price, 0) })).filter((c) => c.amount > 0)
  const ten = yearly * 10
  return {
    state: st,
    salary,
    pay,
    hourly,
    items,
    sorted,
    byCat,
    count: items.length,
    monthly,
    yearly,
    daily: monthly / DAYS_PER_MONTH,
    share: pay > 0 ? monthly / pay : 0,
    hours: monthly / hourly, // 한 달 구독료를 벌려고 일하는 시간
    yearHours: yearly / hourly,
    chicken: yearly / CHICKEN,
    ramen: yearly / RAMEN,
    ten,
    tenCar: carFor(ten),
    cars: CAR_LADDER.map((c) => ({ ...c, years: monthly > 0 ? c.price / yearly : null })),
    top: sorted[0] || null,
  }
}

export const won = (v) => `${Math.round(v).toLocaleString('ko-KR')}원`
export const pct = (v) => `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`

export const tierPriceText = (t) => (t.yearly ? `월 ${t.price.toLocaleString('ko-KR')}원 (1년 ${t.yearly.toLocaleString('ko-KR')}원)` : t.per ? `월 ${t.price.toLocaleString('ko-KR')}원 (${t.per})` : `월 ${t.price.toLocaleString('ko-KR')}원`)

export { USED_AS_OF }

// 다른 계산기로: 같은 연봉으로 연다
export const carLink = (st, id) => `/car/?pay=${st.pay}${id ? `&car=${id}` : ''}`

// 질문과 답은 subscription/index.html 의 FAQ 구조화 데이터와 같게 유지한다
export const FAQ = [
  {
    q: '구독료는 어디서 가져왔나요?',
    a: '서비스마다 공식 요금 페이지나 요금을 보도한 기사에서 2026년 12월 1일 기준 한국 요금을 옮겼어요. 모두 부가세가 포함된 한 달 요금이고, 첫 달 무료나 첫해 할인 같은 이벤트 가격은 뺐어요. 출처는 페이지 맨 아래에 모아 뒀어요.',
  },
  {
    q: '1년권은 어떻게 계산했나요?',
    a: 'PS Plus 1년권, 닌텐도 스위치 온라인 1년권과 추가 팩, 월드 오브 워크래프트 365일권처럼 1년에 한 번 내는 요금제는 1년 값을 12로 나눠 한 달 요금으로 셌어요. 파이널판타지14 90일권은 3으로 나눴어요. 실제로는 한 번에 목돈이 나가요.',
  },
  {
    q: '월급의 몇 %는 어떻게 구했나요?',
    a: '고른 연봉의 2026년 실수령액을 12로 나눈 한 달 월급으로 한 달 구독료를 나눴어요. 일하는 시간은 실수령 월급을 한 달 209시간(주 40시간과 주휴)으로 나눈 시급으로 셌어요.',
  },
  {
    q: '치킨과 라면은 얼마로 쳤나요?',
    a: '치킨은 BBQ 황금올리브치킨 후라이드 23,000원, 라면은 신라면 봉지 1개 1,000원이에요. 1년 구독료를 이 값으로 나눴어요.',
  },
  {
    q: '몇 년 모으면 살 수 있는 차는 무슨 값인가요?',
    a: '5년 된 기아 모닝은 2021년식 모닝의 중고 평균 등록가격 1,099만 원(2026년 10월 보도)이에요. 나머지 차는 자차 계산기와 같은 엔카 2026년 10월 중고차 시세(2023년식, 주행 6만 km, 무사고)예요. 한 달 구독료를 한 푼도 쓰지 않고 그대로 모은다고 치고, 이자는 넣지 않았어요.',
  },
  {
    q: '헬스장·골프연습장·수영장은 어떤 값인가요?',
    a: '헬스장은 소비자교육중앙회가 2022년 전국 헬스장 952곳의 가격표를 조사한 평균이에요(1개월 95,467원, 3개월 220,536원, 12개월 578,662원). 3개월·12개월 등록은 한 달 값으로 나눴어요. 골프연습장은 서울 용산 효창골프연습장, 수영장은 서울 잠실수영장(공공)의 성인 요금이라 동네와 시설에 따라 차이가 커요.',
  },
  {
    q: '따릉이·전기자전거·킥보드 정기권은 어떤 값인가요?',
    a: '따릉이는 서울시가 안내하는 정기권 요금이에요(1시간권 30일 5,000원·365일 30,000원, 2시간권 30일 7,000원·365일 40,000원). 365일권은 12로 나눴어요. 기후동행카드를 쓰면 3,000원을 더 내고 30일 동안 따릉이를 한 번에 2시간씩 탈 수 있어요(카드값은 따로). 쏘카일레클 무제한 패스는 2025년 9월 출시 때 발표된 값이고, 한 번에 15분까지라 넘으면 분당 요금이 붙어요. 스윙 베이직 멤버십은 잠금해제만 무료가 되고 타는 값은 따로 내요.',
  },
  {
    q: '정수기·비데·매트리스 렌탈료는 어떤 값인가요?',
    a: '렌탈몰에 표시된 한 달 렌탈료예요. 처음 몇 달 반값이나 월 1만 원 같은 행사 값은 빼고, 할인이 끝난 뒤 내는 요금을 넣었어요. 렌탈은 대부분 5~9년 약정이라 중간에 해지하면 위약금이 있고, 약정이 끝나기 전까지는 렌탈 회사 물건이에요.',
  },
  {
    q: '클로드는 왜 원화 값이 딱 떨어지지 않나요?',
    a: '클로드는 웹에서 달러로 결제해요. 한국에서는 부가세 10%가 붙은 22달러(Pro), 110달러(Max), 220달러(Ultra)가 나가는데, 이를 보도에서 쓴 환율로 바꾼 값이라 실제 카드 청구액은 환율과 해외 결제 수수료에 따라 달라요. 아이폰 앱에서 결제하면 더 비싸요.',
  },
]
