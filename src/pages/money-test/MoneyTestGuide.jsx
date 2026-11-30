// 돈 성향 테스트 아래 안내. FAQ 문구는 money-test/index.html 의 FAQPage(JSON-LD)와 같게 유지한다
import { AXES } from './types.js'

export const FAQ = [
  {
    q: '결과는 어떻게 정해지나요?',
    a: '12문항이 4가지 축(모으기·쓰기, 계획·즉흥, 안전·모험, 나·우리)에 3문항씩 나뉘어 있어요. 축마다 3문항 중 2개 이상 고른 쪽이 그 축의 성향이 되고, 4가지 축의 조합으로 16가지 유형 중 하나가 나와요.',
  },
  {
    q: '심리 검사나 재무 진단인가요?',
    a: '아니요. 돈을 대하는 습관을 가볍게 돌아보는 재미용 테스트예요. 결과에 나오는 돈 팁도 일반적인 습관 제안이고, 투자나 재무 결정은 본인 상황에 맞게 따로 판단해 주세요.',
  },
  {
    q: '궁합은 어떻게 정했나요?',
    a: '서로 채워 주는 짝은 모으기·쓰기와 계획·즉흥이 반대이고 나머지는 같은 유형이에요. 한 사람이 아끼고 계획하면 다른 사람이 즐기고 움직여 균형이 맞아요. 부딪히는 짝은 안전·모험과 나·우리가 모두 다른 유형으로, 돈을 굴리는 태도와 쓰는 대상이 달라 돈 얘기에서 의견이 갈리기 쉬워요.',
  },
  {
    q: '답한 내용은 어디에 저장되나요?',
    a: '답은 저장하지 않아요. 마지막 결과 유형 이름만 지금 쓰는 브라우저 안(localStorage)에 남겨서 다음에 들어왔을 때 보여 드려요. 공유 링크에는 유형 코드만 들어가요.',
  },
]

export default function MoneyTestGuide({ ad = null }) {
  return (
    <article className="kbo-guide">
      <section className="kbo-card">
        <h2 className="kbo-card__title">4가지 축은 이런 뜻이에요</h2>
        <ul className="kbo-how">
          <li>
            <strong>{AXES[0].a.label} ↔ {AXES[0].b.label}</strong> 들어온 돈을 먼저 쌓아 두는지, 지금의 만족에 먼저 쓰는지예요. 월급날, 할인, 보너스 앞에서의 선택으로 봐요.
          </li>
          <li>
            <strong>{AXES[1].a.label} ↔ {AXES[1].b.label}</strong> 돈의 흐름을 미리 그려 두는지, 그때그때 정하는지예요. 가계부, 카드값, 여행 예산으로 봐요.
          </li>
          <li>
            <strong>{AXES[2].a.label} ↔ {AXES[2].b.label}</strong> 원금을 지키는 쪽을 고르는지, 더 벌 기회를 위해 흔들림을 감수하는지예요. 여윳돈, 지인 추천, 월급 방식으로 봐요.
          </li>
          <li>
            <strong>{AXES[3].a.label} ↔ {AXES[3].b.label}</strong> 돈을 쓸 때 기쁨이 나에게서 오는지, 함께하는 사람에게서 오는지예요. 행복한 지출, 회비 정산, 공돈으로 봐요.
          </li>
        </ul>
      </section>

      {ad}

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

      <section className="kbo-card kbo-sources">
        <h2 className="kbo-card__title">유형을 알았다면, 숫자로 확인해 보기</h2>
        <ul>
          <li>
            <a href="/jonber/">월급 분당 계산기: 그 커피, 그 택배는 내 시급으로 몇 분일까</a>
          </li>
          <li>
            <a href="/survive/">존버 계산기: 월급 한 번으로 며칠 버틸 수 있을까</a>
          </li>
          <li>
            <a href="/subscription/">월 구독료 계산기: 매달 빠져나가는 돈은 월급의 몇 %</a>
          </li>
          <li>
            <a href="/guess/">이거 얼마게?: 오늘의 가격 5문제로 내 돈 감각 점검</a>
          </li>
        </ul>
      </section>
    </article>
  )
}
