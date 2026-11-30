// 이거 얼마게? 아래 안내 (규칙, 칭호, 문제 출처, 자주 묻는 질문)
// FAQ 문구는 guess/index.html 의 FAQPage(JSON-LD)와 같게 유지한다
import { CATS, POOL } from './pool.js'
import { APT, CAR, KBO, KLPGA, KPGA, PGA, LPGA, SUBSCRIPTION } from '../../lib/menu.js'

export const FAQ = [
  {
    q: '정답 가격은 어디서 가져왔나요?',
    a: '돈미터 다른 계산기가 이미 출처를 달아 정리한 자료만 써요. 아파트는 국토교통부 실거래가(전용 84㎡ 최근 1년 가중 중간값), 중고차는 엔카 중고차 시세 보도, 야구 연봉은 KBO·구단 발표 보도, 골프 상금은 시즌 결산 보도, 구독료는 서비스 공식 요금표예요. 문제마다 정답 아래에 기준을 적어 두었어요.',
  },
  {
    q: '하루에 몇 문제를 풀 수 있나요?',
    a: '하루 5문제예요. 아파트, 중고차, 야구 연봉, 골프 상금, 구독료에서 한 문제씩 나오고, 한국 시간 0시에 새 문제로 바뀌어요. 같은 날에는 누구나 같은 문제와 같은 보기를 받아서 친구와 점수를 겨룰 수 있어요.',
  },
  {
    q: '🟩🟨🟥는 무슨 뜻인가요?',
    a: '🟩는 정답, 🟨는 정답은 아니지만 고른 값이 정답과 30% 안으로 가까웠다는 뜻, 🟥는 그보다 많이 빗나갔다는 뜻이에요. 공유할 때는 이 칸만 보내고 정답은 보내지 않아요.',
  },
  {
    q: '상품이나 포인트를 주나요?',
    a: '아니요. 돈미터는 상품, 포인트, 현금성 보상을 주지 않아요. 매일 푼 기록으로 연속 기록이 쌓이고, 카테고리마다 맞힌 문제 수로 칭호(새내기, 감별사, 고수, 고인물)가 올라가요.',
  },
  {
    q: '기록은 어디에 저장되나요?',
    a: '지금 쓰는 브라우저 안(localStorage)에만 저장돼요. 로그인이나 개인정보를 받지 않고, 돈미터 서버에도 보내지 않아요. 그래서 다른 기기나 다른 브라우저에서는 기록이 이어지지 않고, 방문 기록을 지우면 기록도 사라져요.',
  },
  {
    q: '하루를 건너뛰면 연속 기록은 어떻게 되나요?',
    a: '어제 문제를 다 풀지 않았다면 오늘부터 다시 1일이 돼요. 최고 연속 기록은 그대로 남아요.',
  },
]

const SOURCES = [
  { cat: 'apt', href: APT, label: '연봉 모아 집 사기', what: '국토교통부 아파트 매매 실거래가' },
  { cat: 'car', href: CAR, label: '자차 계산기', what: '엔카 월간 중고차 시세 보도' },
  { cat: 'kbo', href: KBO, label: '프로야구 선수 연봉', what: 'KBO·구단 연봉 발표 보도' },
  { cat: 'golf', href: KLPGA, label: '골프 선수 상금', what: 'KLPGA·KPGA·PGA·LPGA 시즌 결산 보도', more: [[KPGA, 'KPGA'], [PGA, 'PGA'], [LPGA, 'LPGA']] },
  { cat: 'sub', href: SUBSCRIPTION, label: '월 구독료 계산기', what: '서비스 공식 요금표와 요금 보도' },
]

export default function GuessGuide({ ad = null, levels = [] }) {
  const emoji = Object.fromEntries(CATS.map((c) => [c.id, c.emoji]))
  return (
    <article className="kbo-guide">
      <section className="kbo-card">
        <h2 className="kbo-card__title">이렇게 풀어요</h2>
        <ul className="kbo-how">
          <li>
            <strong>하루 5문제</strong> 아파트, 중고차, 야구 연봉, 골프 상금, 구독료에서 한 문제씩 나와요. 보기 4개 중 진짜 가격을 고르면 바로 정답과 그 돈의 크기를 알려 드려요.
          </li>
          <li>
            <strong>보기는 이렇게 만들어요</strong> 정답 하나와, 정답의 절반쯤부터 두 배쯤 사이에서 고른 오답 셋이에요. 모두 같은 자리에서 반올림해서 정답만 튀어 보이지 않게 했어요. 구독료 문제는 같은 서비스의 다른 요금제 실제 요금을 보기에 먼저 섞어서, 넷플릭스 스탠다드와 프리미엄처럼 헷갈리는 값 사이에서 골라야 해요.
          </li>
          <li>
            <strong>틀려도 배워 가요</strong> 빗나간 만큼을 치킨 마리 수로, 맞힌 가격은 직장인이 몇 시간 일해야 버는 돈인지로 바꿔 보여 드려요. 문제마다 더 자세히 볼 수 있는 계산기로 이어져요.
          </li>
          <li>
            <strong>연속 기록과 칭호</strong> 매일 5문제를 다 풀면 연속 기록이 하루씩 늘어요. 카테고리마다 맞힌 수가 {levels.map((l) => `${l.at}개면 ${l.name}`).join(', ')}이 돼요.
          </li>
        </ul>
      </section>

      {ad}

      <section className="kbo-card kbo-sources">
        <h2 className="kbo-card__title">문제는 어디서 나오나요</h2>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.cat}>
              <span aria-hidden="true">{emoji[s.cat]}</span> {s.what}, {POOL[s.cat].length}문제 · <a href={s.href}>{s.label}</a>
              {s.more?.map(([h, l]) => (
                <span key={h}>
                  {' · '}
                  <a href={h}>{l}</a>
                </span>
              ))}
            </li>
          ))}
        </ul>
        <p>각 계산기 페이지 맨 아래에 원래 출처를 모두 적어 두었어요. 자료가 새로 나오면 문제의 정답도 함께 바뀌어요.</p>
      </section>

      <section className="kbo-card">
        <h2 className="kbo-card__title">자주 묻는 질문</h2>
        <div className="kbo-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </article>
  )
}
