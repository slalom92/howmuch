// 자동차 값 데이터: 2023년식 인기 차종의 지금 중고 시세 + 2023년 당시 신차 가격
//
// - 중고 시세: 엔카 '2026년 12월 자동차 시세' 보도자료 (2023년식, 주행거리 6만km, 무사고 기준, 단위 만 원)
//   엔카 사이트를 긁지 않고, 보도된 표의 숫자만 옮겼다. 매달 새 보도가 나오면 used·change 만 바꾸면 된다.
// - 신차 가격: 2023년 당시(또는 그 연식 출시 때) 제조사 발표 가격을 보도한 기사·자료 (단위 만 원)
//   옵션 미포함 기본 트림 가격이다. 출처를 찾지 못한 차는 newPrice: null 로 두고 지어내지 않는다.
//   approx: true 는 트림이나 시점이 엔카 표와 정확히 같지 않아 참고용인 값이다 (newNote 에 이유).
// - 감가(사라진 돈) = newPrice - used. 옵션·할인·세금은 빠져 있어 실제 손해와는 다를 수 있다.

export const USED_AS_OF = '2026-12'

export const SRC = {
  encar: { label: '오토레이싱, 엔카 2026년 12월 중고차 시세 보도 (국산·수입 시세표)', url: 'https://www.autoracing.co.kr/news/articleView.html?idxno=50812' },
  grandeur: { label: '이어카, 2023 그랜저 출시 가격', url: 'https://eacar.co.kr/article/222928416586' },
  grandeurHev: { label: '이어카, 2023 그랜저 하이브리드 가격', url: 'https://eacar.co.kr/article/222950951699' },
  sonata: { label: '뉴데일리, 2023 쏘나타 센슈어스 출시', url: 'https://biz.newdaily.co.kr/site/data/html/2022/07/19/2022071900007.amp.html' },
  avante: { label: 'SBS Biz, 더 뉴 아반떼 출시 가격', url: 'https://biz.sbs.co.kr/amp/article/20000107368' },
  casper: { label: '현대자동차그룹 뉴스룸, 2023 캐스퍼 출시', url: 'https://www.hyundaimotorgroup.com/ko/amp/CONT0000000000089782' },
  santafe: { label: 'SBS Biz, 디 올 뉴 싼타페 출시 가격', url: 'https://biz.sbs.co.kr/amp/article/20000131318' },
  palisade: { label: 'MTN, 더 뉴 팰리세이드 출시 가격', url: 'https://news.mtn.co.kr/news-detail/2022051717090838185' },
  ioniq5: { label: '스마트투데이, 2023 아이오닉 5 출시', url: 'https://www.smarttoday.co.kr/ko-kr/articles/23864' },
  g80: { label: '이어카, 2023 G80 가격', url: 'https://eacar.co.kr/article/222925136417' },
  gv70: { label: '이어카, 2023년형 GV70 신차 가격', url: 'https://www.eacar.co.kr/specific.php?model=GV70&year=2023' },
  gv80: { label: '이어카, 2023 GV80 가격', url: 'https://eacar.co.kr/article/222937221015' },
  ray: { label: '이어카, 2023 레이 가격', url: 'https://eacar.co.kr/article/222864917652' },
  k5: { label: '뉴데일리, The 2023 K5 출시', url: 'https://biz.newdaily.co.kr/site/data/html/2022/07/18/2022071800008.amp.html' },
  k8: { label: '뉴데일리, The 2023 K8 출시', url: 'https://biz.newdaily.co.kr/site/data/html/2022/05/02/2022050200014.amp.html' },
  sorento: { label: '현대자동차그룹 뉴스룸, 더 뉴 쏘렌토 출시', url: 'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000105082' },
  sportage: { label: '딜사이트, 2023 스포티지 출시', url: 'https://dealsite.co.kr/articles/89798' },
  ev6: { label: '뉴데일리, The 2023 EV6 출시', url: 'https://biz.newdaily.co.kr/site/data/html/2022/09/16/2022091600050.amp.html' },
  qm6: { label: '아시아경제, 2023 QM6 사전계약 가격', url: 'https://www.asiae.co.kr/en/article/2022031809152596856' },
  torres: { label: '오토뷰, 토레스 출시 가격', url: 'https://www.autoview.co.kr/ko-kr/articles/77192' },
  trax: { label: '다키포스트(네이트), 트랙스 크로스오버 플러스 가격', url: 'https://view.nate.com/auto/view/96783/' },
  gle: { label: '카위키, 2023 벤츠 GLE 가격', url: 'https://www.carwiki.co.kr/model/10358_2023/%EB%B2%A4%EC%B8%A0_GLE-%ED%81%B4%EB%9E%98%EC%8A%A4_W167' },
  bmw5: { label: '카이즈유, 2023 BMW 5시리즈 가격', url: 'https://m.carisyou.com/media/gallery/N/65402' },
  bmw3: { label: '카이즈유, 2023 BMW 3시리즈 가격', url: 'https://m.carisyou.com/media/gallery/N/65549' },
  x5: { label: '뉴데일리, BMW 뉴 X5 출시 (2023년 7월)', url: 'https://biz.newdaily.co.kr/site/data/html/2023/07/06/2023070600236.amp.html' },
  a6: { label: '카이즈유, 2023 아우디 A6 가격', url: 'https://m.carisyou.com/media/gallery/N/65513' },
  xc90: { label: '이어카, 2023 볼보 XC90 가격', url: 'https://eacar.co.kr/article/222888085553' },
  cayenne: { label: '뉴데일리, 포르쉐 카이엔 부분변경 출시 (2023년 8월)', url: 'https://biz.newdaily.co.kr/site/data/html/2023/08/17/2023081700105.amp.html' },
  es: { label: '보배드림, 렉서스 뉴 ES300h 출시 가격', url: 'https://m.bobaedream.co.kr/board/bbs_view/bbstory/619/2/1' },
  modelY: { label: 'YTN, 테슬라 국내 가격 인하 (2023년 1월)', url: 'https://www.ytn.co.kr/_ln/0104_202301070846343540' },
}

// kind: 'kr' 국산, 'im' 수입 / used: 중고 시세(만 원) / change: 전월 대비(%) / newPrice: 2023년 당시 신차 가격(만 원)
export const CARS = [
  // ---------- 국산 ----------
  { id: 'grandeur', kind: 'kr', maker: '현대', model: '그랜저', gen: 'GN7', trim: '2.5 가솔린 2WD 캘리그래피', fuel: '가솔린', used: 3178, change: 0.19, newPrice: 4604, newSrc: 'grandeur' },
  { id: 'grandeur-hev', kind: 'kr', maker: '현대', model: '그랜저 하이브리드', gen: 'GN7', trim: '캘리그래피', fuel: '하이브리드', used: 3515, change: -0.98, newPrice: 5121, newSrc: 'grandeurHev', newNote: '세제혜택 후' },
  { id: 'sonata', kind: 'kr', maker: '현대', model: '쏘나타', gen: 'DN8', trim: '2.0 인스퍼레이션', fuel: '가솔린', used: 2154, change: -1.13, newPrice: 3357, newSrc: 'sonata', approx: true, newNote: '2023 쏘나타 센슈어스 기준 (디 엣지는 3,530만 원)' },
  { id: 'avante', kind: 'kr', maker: '현대', model: '아반떼', gen: 'CN7', trim: '1.6 인스퍼레이션', fuel: '가솔린', used: 1880, change: -0.61, newPrice: 2671, newSrc: 'avante', approx: true, newNote: '2023년 3월 더 뉴 아반떼 출시가' },
  { id: 'casper', kind: 'kr', maker: '현대', model: '캐스퍼', gen: '', trim: '인스퍼레이션', fuel: '가솔린', used: 1355, change: 1.04, newPrice: 1870, newSrc: 'casper' },
  { id: 'santafe-hev', kind: 'kr', maker: '현대', model: '싼타페 하이브리드', gen: 'MX5', trim: 'HEV 1.6 2WD 캘리그래피', fuel: '하이브리드', used: 3365, change: -0.42, newPrice: 4764, newSrc: 'santafe' },
  { id: 'palisade', kind: 'kr', maker: '현대', model: '더 뉴 팰리세이드', gen: '', trim: '2.2 디젤 2WD 캘리그래피', fuel: '디젤', used: 3699, change: -1.32, newPrice: 5216, newSrc: 'palisade', approx: true, newNote: '2022년 5월 출시가 (2023년형 기준가)' },
  { id: 'ioniq5', kind: 'kr', maker: '현대', model: '아이오닉 5', gen: '', trim: '롱레인지 프레스티지', fuel: '전기', used: 3269, change: -0.89, newPrice: 5885, newSrc: 'ioniq5', newNote: '세제혜택 후, 보조금 전' },
  { id: 'g80', kind: 'kr', maker: '제네시스', model: 'G80', gen: 'RG3', trim: '2.5 터보 AWD', fuel: '가솔린', used: 3839, change: -0.78, newPrice: 5787, newSrc: 'g80', newNote: '기본 5,507만 원 + AWD 280만 원' },
  { id: 'gv70', kind: 'kr', maker: '제네시스', model: 'GV70', gen: '', trim: '2.5T AWD', fuel: '가솔린', used: 3730, change: 0.1, newPrice: 5204, newSrc: 'gv70' },
  { id: 'gv80', kind: 'kr', maker: '제네시스', model: 'GV80', gen: '', trim: '2.5T AWD', fuel: '가솔린', used: 4529, change: -0.62, newPrice: 6780, newSrc: 'gv80', newNote: '기본 6,430만 원 + AWD 350만 원' },
  { id: 'ray', kind: 'kr', maker: '기아', model: '더 뉴 기아 레이', gen: '', trim: '시그니처', fuel: '가솔린', used: 1527, change: -0.39, newPrice: 1720, newSrc: 'ray' },
  { id: 'k5', kind: 'kr', maker: '기아', model: 'K5', gen: '3세대', trim: '2.0 노블레스', fuel: '가솔린', used: 2127, change: -0.62, newPrice: 2862, newSrc: 'k5' },
  { id: 'k8', kind: 'kr', maker: '기아', model: 'K8', gen: '', trim: '2.5 2WD 노블레스', fuel: '가솔린', used: 2325, change: 0.28, newPrice: 3573, newSrc: 'k8' },
  { id: 'sorento-hev', kind: 'kr', maker: '기아', model: '더 뉴 쏘렌토 하이브리드', gen: '4세대', trim: 'HEV 1.6 2WD 그래비티', fuel: '하이브리드', used: 3481, change: -1.78, newPrice: 4455, newSrc: 'sorento', newNote: '세제혜택 후, 2WD 최상위 가격' },
  { id: 'sportage', kind: 'kr', maker: '기아', model: '스포티지', gen: '5세대', trim: '2.0 디젤 2WD 노블레스', fuel: '디젤', used: 2304, change: 0.02, newPrice: 3151, newSrc: 'sportage' },
  { id: 'carnival', kind: 'kr', maker: '기아', model: '카니발', gen: '4세대', trim: '디젤 9인승 프레스티지', fuel: '디젤', used: 2244, change: -1.16, newPrice: null },
  { id: 'ev6', kind: 'kr', maker: '기아', model: 'EV6', gen: '', trim: '롱레인지 어스', fuel: '전기', used: 3284, change: -0.47, newPrice: 5935, newSrc: 'ev6', newNote: '세제혜택 후, 보조금 전' },
  { id: 'qm6', kind: 'kr', maker: '르노', model: '더 뉴 QM6', gen: '', trim: '2.0 LPe RE 시그니처 2WD', fuel: 'LPG', used: 1808, change: -0.14, newPrice: 3157, newSrc: 'qm6' },
  { id: 'torres', kind: 'kr', maker: 'KG모빌리티', model: '토레스', gen: '', trim: '1.5 2WD T7', fuel: '가솔린', used: 1884, change: 0, newPrice: 3020, newSrc: 'torres', approx: true, newNote: '2022년 7월 출시가' },
  { id: 'trax', kind: 'kr', maker: '쉐보레', model: '트랙스 크로스오버', gen: '', trim: '1.2 LT 플러스', fuel: '가솔린', used: 1585, change: 1.2, newPrice: 2504, newSrc: 'trax' },
  // ---------- 수입 ----------
  { id: 'e-class', kind: 'im', maker: '벤츠', model: 'E-클래스', gen: 'W213', trim: 'E350 4MATIC 익스클루시브', fuel: '가솔린', used: 4158, change: -1.58, newPrice: null },
  { id: 'c-class', kind: 'im', maker: '벤츠', model: 'C-클래스', gen: 'W206', trim: 'C300 4MATIC AMG Line', fuel: '가솔린', used: 3877, change: -3.62, newPrice: null },
  // GLE 450 은 가솔린 모델이라 엔카 표의 '디젤' 표기 대신 가솔린으로 적었다
  { id: 'gle', kind: 'im', maker: '벤츠', model: 'GLE-클래스', gen: 'W167', trim: 'GLE450 4MATIC', fuel: '가솔린', used: 6739, change: -1.93, newPrice: 12940, newSrc: 'gle' },
  { id: 'bmw5', kind: 'im', maker: 'BMW', model: '5시리즈', gen: 'G30', trim: '520i M 스포츠', fuel: '가솔린', used: 3706, change: -0.44, newPrice: 7010, newSrc: 'bmw5' },
  { id: 'bmw3', kind: 'im', maker: 'BMW', model: '3시리즈', gen: 'G20', trim: '320i M 스포츠', fuel: '가솔린', used: 3460, change: -1.55, newPrice: 6010, newSrc: 'bmw3' },
  { id: 'x5', kind: 'im', maker: 'BMW', model: 'X5', gen: 'G05', trim: 'xDrive 30d xLine', fuel: '디젤', used: 6726, change: 1.73, newPrice: 11700, newSrc: 'x5', approx: true, newNote: '2023년 7월 부분변경 xDrive30d 시작가' },
  { id: 'a6', kind: 'im', maker: '아우디', model: 'A6', gen: 'C8', trim: '45 TFSI 프리미엄', fuel: '가솔린', used: 3347, change: -1.48, newPrice: 7827, newSrc: 'a6' },
  { id: 'q5', kind: 'im', maker: '아우디', model: 'Q5', gen: 'FY', trim: '45 TFSI 콰트로 프리미엄', fuel: '가솔린', used: 3844, change: -7.56, newPrice: null },
  { id: 'xc60', kind: 'im', maker: '볼보', model: 'XC60', gen: '2세대', trim: 'B5 얼티메이트 브라이트', fuel: '가솔린', used: 4129, change: 1.2, newPrice: null },
  { id: 'xc90', kind: 'im', maker: '볼보', model: 'XC90', gen: '2세대', trim: 'B6 얼티메이트 브라이트', fuel: '가솔린', used: 5335, change: -2.22, newPrice: 9510, newSrc: 'xc90' },
  { id: 'countryman', kind: 'im', maker: '미니', model: '쿠퍼 컨트리맨', gen: '2세대', trim: '클래식', fuel: '가솔린', used: 2614, change: -3.61, newPrice: null },
  { id: 'cayenne-coupe', kind: 'im', maker: '포르쉐', model: '카이엔 쿠페', gen: 'PO536', trim: '3.0 쿠페', fuel: '가솔린', used: 9734, change: -1.28, newPrice: 13780, newSrc: 'cayenne', approx: true, newNote: '2023년 8월 부분변경 출시가' },
  { id: 'es300h', kind: 'im', maker: '렉서스', model: 'ES300h', gen: '7세대', trim: '이그제큐티브', fuel: '하이브리드', used: 4972, change: -1.14, newPrice: 6860, newSrc: 'es', approx: true, newNote: '뉴 ES300h 출시가 (2023년식도 같은 가격으로 판매)' },
  { id: 'model3', kind: 'im', maker: '테슬라', model: '모델 3', gen: '', trim: '롱레인지 AWD', fuel: '전기', used: 4152, change: -1.54, newPrice: null },
  { id: 'modely', kind: 'im', maker: '테슬라', model: '모델 Y', gen: '', trim: '롱레인지 AWD', fuel: '전기', used: 5099, change: 0.09, newPrice: 8500, newSrc: 'modelY', approx: true, newNote: '2023년 1월 인하 후 가격 (8,499만 9천 원), 이후 여러 번 바뀜' },
]

// 3년 동안 사라진 돈(만 원)과 남은 비율. 신차 가격이 없으면 null
export function depreciation(car) {
  if (!car.newPrice) return null
  return { lost: car.newPrice - car.used, keep: car.used / car.newPrice }
}

export const carOf = (id) => CARS.find((c) => c.id === id)
