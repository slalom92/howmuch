// 자차 계산기의 "지금 새 차" 목록: 2026/2027년형 신차의 중간 트림 가격
//
// - 가격: 제조사 가격표(기아 홈페이지, 현대·BMW 가격표 PDF)와 출시 보도에 나온 판매 가격 (단위 만 원)
//   옵션, 할인, 취등록세는 뺀 값이다. 지어낸 숫자는 쓰지 않는다.
// - 트림 고르는 법: 가장 싼 파워트레인에서, 주력 트림 가운데 가운데 것을 골랐다.
//   X-Line, 블랙 에디션, 베스트 셀렉션처럼 따로 붙은 스페셜 트림은 뺐다.
//   제네시스처럼 트림 없이 옵션으로만 나뉘는 차는 기본 가격을 썼다.
// - approx: true 는 발표 시점이 오래돼 지금 가격과 조금 다를 수 있는 값이다 (note 에 이유).
//   2026년 7월 개별소비세 인하(3.5%)가 끝나 5%로 돌아가면서 그 전에 발표된 승용차 가격은 1~2% 올랐을 수 있다.
// - 전기차는 친환경차 세제혜택 뒤, 보조금 받기 전 가격이다.
// - 이 목록은 자차 계산기에서만 쓴다. 2023년식 목록(cars.js)은 다른 계산기도 함께 쓰므로 그대로 둔다.

export const NEW_AS_OF = '2026-12'

export const NEW_SRC = {
  morning: { label: '기아, 모닝 가격표', url: 'https://www.kia.com/kr/vehicles/morning/price.html' },
  ray: { label: '기아, 레이 가격표', url: 'https://www.kia.com/kr/vehicles/ray/price#localnav' },
  k5: { label: '기아, K5 가격표', url: 'https://www.kia.com/kr/vehicles/k5/price/private' },
  seltos: { label: '기아, 셀토스 가격표', url: 'https://www.kia.com/kr/vehicles/seltos/price.html' },
  sportage: { label: '기아, 스포티지 가격표', url: 'https://www.kia.com/kr/vehicles/sportage/price.html' },
  sorento: { label: '기아, 쏘렌토 가격표', url: 'https://www.kia.com/kr/vehicles/sorento/price' },
  carnival: { label: '기아, 카니발 가격표', url: 'https://www.kia.com/kr/vehicles/carnival/price' },
  ev3: { label: '기아, EV3 가격표', url: 'https://www.kia.com/kr/vehicles/ev3/price.html' },
  tasman: { label: '뉴데일리, 2027 타스만 출시 가격 (2026년 7월)', url: 'https://biz.newdaily.co.kr/site/data/html/2026/07/01/2026070100042.amp.html' },
  casper: { label: '현대자동차그룹 뉴스룸, 2027 캐스퍼·캐스퍼 일렉트릭 출시 (2026년 7월)', url: 'https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-company-casper-electric-2027' },
  avante: { label: '겟차, 아반떼 CN8 트림별 가격 (현대 가격표 2026년 12월)', url: 'https://web.getcha.kr/articles/tip-avante-cn8-trim-comparison' },
  sonata: { label: '현대자동차그룹 뉴스룸, 2026 쏘나타 디 엣지 출시 (2025년 9월)', url: 'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000188025' },
  grandeur: { label: '네이트 자동차, 더 뉴 그랜저 트림별 가격 (2026년 11월 가격표)', url: 'https://m.view.nate.com/auto/view/421537/' },
  tucson: { label: '오토뷰, 디 올 뉴 투싼 출시 가격 (2026년 10월)', url: 'https://www.autoview.co.kr/ko-kr/articles/102161' },
  santafe: { label: '카눈, 2026 싼타페 2.5 터보 가격표 (실효세율 조정)', url: 'https://www.carnoon.co.kr/newcar/vehicle/11575-117230' },
  palisade: { label: '현대자동차, 2027 팰리세이드 가격표', url: 'https://www.hyundai.com/contents/repn-car/catalog/palisade-2027-price.pdf' },
  porter: { label: '현대자동차그룹 뉴스룸, 2026 포터 II 출시', url: 'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000196277' },
  g80: { label: '현대자동차그룹 뉴스룸, 2026 G80 출시 (2026년 1월)', url: 'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000198453' },
  gv70: { label: '현대자동차그룹 뉴스룸, 2027 GV70 출시 (2026년 7월)', url: 'https://www.hyundaimotorgroup.com/ko/news/genesis-2027-gv70-graphite-package' },
  gv80: { label: '경향신문, GV80 하이브리드·2027 GV80 출시 (2026년 10월)', url: 'https://khan.co.kr/article/202610061048001' },
  tesla: { label: 'SBS Biz, 테슬라 모델 3·Y 가격 인상 (2026년 7월)', url: 'https://biz.sbs.co.kr/amp/article/20000319985' },
  atto3: { label: '뉴데일리, BYD 아토 3 국내 출시 가격 (2025년 1월)', url: 'https://biz.newdaily.co.kr/site/data/html/2025/01/16/2025011600204.amp.html' },
  e200: { label: '겟차, E-클래스 E 200 익스클루시브 출고가 (2026년 9월)', url: 'https://web.getcha.kr/blog/lease-compare-18491-vs-19358' },
  bmw5: { label: 'BMW 코리아, 2026년 11월 가격표', url: 'https://www.bmw.co.kr/content/dam/bmw/marketKR/bmw_co_kr/Pricelist/pricelist_nov2026.pdf.asset.1794909399595.pdf' },
  xc60: { label: '위키트리, 볼보 신형 XC60 국내 판매 가격', url: 'https://www.wikitree.co.kr/articles/1069747' },
  es: { label: '더구루, 렉서스 올 뉴 ES 출시 가격 (2026년 10월)', url: 'https://theguru.co.kr/mobile/article.html?no=108184' },
}

const EV = '세제혜택 후, 보조금 전'
const TAX = '개별소비세 인하가 끝나기 전 발표된 값이라 지금은 조금 더 비쌀 수 있어요'

// price: 지금 새 차 가격(만 원) / src: NEW_SRC 의 키
export const NEW_CARS = [
  // ---------- 국산 ----------
  { id: 'n-morning', kind: 'kr', maker: '기아', model: '모닝', trim: '1.0 프레스티지', fuel: '가솔린', price: 1601, src: 'morning' },
  { id: 'n-casper', kind: 'kr', maker: '현대', model: '캐스퍼', trim: '1.0 디 에센셜', fuel: '가솔린', price: 1792, src: 'casper' },
  { id: 'n-ray', kind: 'kr', maker: '기아', model: '레이', trim: '1.0 프레스티지', fuel: '가솔린', price: 1815, src: 'ray' },
  { id: 'n-porter', kind: 'kr', maker: '현대', model: '포터 II', trim: 'LPG 슈퍼캡 초장축 모던', fuel: 'LPG', price: 2257, src: 'porter' },
  { id: 'n-avante', kind: 'kr', maker: '현대', model: '아반떼', trim: '2.0 프리미엄', fuel: '가솔린', price: 2771, src: 'avante' },
  { id: 'n-seltos', kind: 'kr', maker: '기아', model: '셀토스', trim: '1.6 터보 프레스티지', fuel: '가솔린', price: 2938, src: 'seltos' },
  { id: 'n-casper-ev', kind: 'kr', maker: '현대', model: '캐스퍼 일렉트릭', trim: '인스퍼레이션', fuel: '전기', price: 3212, src: 'casper', note: EV },
  { id: 'n-k5', kind: 'kr', maker: '기아', model: 'K5', trim: '2.0 노블레스', fuel: '가솔린', price: 3244, src: 'k5' },
  { id: 'n-sonata', kind: 'kr', maker: '현대', model: '쏘나타 디 엣지', trim: '2.0 익스클루시브', fuel: '가솔린', price: 3260, src: 'sonata', approx: true, note: `2025년 9월 발표 가격. ${TAX}` },
  { id: 'n-sportage', kind: 'kr', maker: '기아', model: '스포티지', trim: '1.6 터보 노블레스', fuel: '가솔린', price: 3322, src: 'sportage' },
  { id: 'n-tucson', kind: 'kr', maker: '현대', model: '투싼', trim: '1.6 터보 익스클루시브', fuel: '가솔린', price: 3530, src: 'tucson' },
  { id: 'n-sorento', kind: 'kr', maker: '기아', model: '쏘렌토', trim: '2.5 터보 노블레스', fuel: '가솔린', price: 3966, src: 'sorento' },
  { id: 'n-tasman', kind: 'kr', maker: '기아', model: '타스만', trim: '2.5 터보 어드벤처', fuel: '가솔린', price: 4120, src: 'tasman' },
  { id: 'n-carnival', kind: 'kr', maker: '기아', model: '카니발', trim: '3.5 가솔린 9인승 노블레스', fuel: '가솔린', price: 4121, src: 'carnival' },
  { id: 'n-santafe', kind: 'kr', maker: '현대', model: '싼타페', trim: '2.5 터보 2WD H-Pick', fuel: '가솔린', price: 4209, src: 'santafe' },
  { id: 'n-ev3', kind: 'kr', maker: '기아', model: 'EV3', trim: '스탠다드 어스', fuel: '전기', price: 4390, src: 'ev3', note: EV },
  { id: 'n-grandeur', kind: 'kr', maker: '현대', model: '그랜저', trim: '2.5 가솔린 익스클루시브', fuel: '가솔린', price: 4694, src: 'grandeur' },
  { id: 'n-palisade', kind: 'kr', maker: '현대', model: '팰리세이드', trim: '2.5 터보 9인승 H-Pick', fuel: '가솔린', price: 5040, src: 'palisade' },
  { id: 'n-gv70', kind: 'kr', maker: '제네시스', model: 'GV70', trim: '2.5 터보 2WD 기본', fuel: '가솔린', price: 5473, src: 'gv70', note: '옵션 없는 기본 가격' },
  { id: 'n-g80', kind: 'kr', maker: '제네시스', model: 'G80', trim: '2.5 터보 2WD 기본', fuel: '가솔린', price: 5978, src: 'g80', approx: true, note: `옵션 없는 기본 가격, 2026년 1월 발표. ${TAX}` },
  { id: 'n-gv80', kind: 'kr', maker: '제네시스', model: 'GV80', trim: '2.5 터보 2WD 기본', fuel: '가솔린', price: 6985, src: 'gv80', note: '옵션 없는 기본 가격' },
  // ---------- 수입 ----------
  { id: 'n-atto3', kind: 'im', maker: 'BYD', model: '아토 3', trim: '기본', fuel: '전기', price: 3150, src: 'atto3', approx: true, note: `${EV}. 2025년 1월 출시가로, 2026년식은 조금 올랐다는 보도가 있어요` },
  { id: 'n-model3', kind: 'im', maker: '테슬라', model: '모델 3', trim: 'RWD', fuel: '전기', price: 4699, src: 'tesla', note: '보조금 전' },
  { id: 'n-modely', kind: 'im', maker: '테슬라', model: '모델 Y', trim: '프리미엄 RWD', fuel: '전기', price: 4999, src: 'tesla', note: '보조금 전' },
  { id: 'n-xc60', kind: 'im', maker: '볼보', model: 'XC60', trim: 'B5 AWD 플러스', fuel: '가솔린', price: 6570, src: 'xc60', approx: true, note: `부분변경 출시가. ${TAX}` },
  { id: 'n-es', kind: 'im', maker: '렉서스', model: 'ES 350h', trim: '프리미엄', fuel: '하이브리드', price: 7290, src: 'es' },
  { id: 'n-520i', kind: 'im', maker: 'BMW', model: '5시리즈', trim: '520i M 스포츠', fuel: '가솔린', price: 7610, src: 'bmw5' },
  { id: 'n-e200', kind: 'im', maker: '벤츠', model: 'E-클래스', trim: 'E 200 익스클루시브', fuel: '가솔린', price: 7750, src: 'e200' },
]
