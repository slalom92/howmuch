// 핫이슈 계산기 아래 안내 (계산 방법, 자주 묻는 질문, 지난 이슈, 출처)
import { ISSUES, AS_OF } from './issues.js'

// ad: 첫 카드 다음에 넣을 광고. 모바일 본문 중간 광고 자리
export default function HotGuide({ issue, ad = null }) {
  const used = [...new Set([...issue.items.map((x) => x.src), ...issue.context.map((c) => c.src), issue.split?.src].filter(Boolean))]
  return (
    <article className="kbo-guide">
      <section className="kbo-card">
        <h2 className="kbo-card__title">이렇게 계산했어요</h2>
        <ul className="kbo-how">
          <li>
            <strong>내 월급</strong> 고른 연봉의 2026년 실수령액 ÷ 12. 4대보험과 소득세를 뺀, 통장에 들어오는 돈이에요.
          </li>
          <li>
            <strong>내 시급</strong> 내 월급 ÷ 209시간. 주 40시간에 유급 주휴시간을 더한 한 달 근로시간이에요.
          </li>
          <li>
            <strong>최저시급</strong> 2026년 최저시급 10,320원(세전)으로 같은 돈을 벌려면 몇 시간 일해야 하는지예요.
          </li>
          <li>
            <strong>이슈 금액</strong> 언론에 보도된 숫자를 그대로 썼어요. 추정치는 추정이라고, 수수료를 빼기 전 금액은 그렇다고 적어 두었어요.
          </li>
        </ul>
      </section>

      {ad}

      <section className="kbo-card">
        <h2 className="kbo-card__title">자주 묻는 질문</h2>
        <div className="kbo-faq">
          {issue.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {ISSUES.length > 1 && (
        <section className="kbo-card kbo-sources">
          <h2 className="kbo-card__title">지난 핫이슈</h2>
          <ul>
            {ISSUES.filter((x) => x.id !== issue.id).map((x) => (
              <li key={x.id}>
                <a href={`/hot/?i=${x.id}`}>{x.title}</a> ({x.date.replace(/-/g, '.')})
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="kbo-card kbo-sources">
        <h2 className="kbo-card__title">출처</h2>
        <ul>
          {used.map((id) => (
            <li key={id}>
              <a href={issue.sources[id].url} target="_blank" rel="noopener noreferrer">
                {issue.sources[id].label}
              </a>
            </li>
          ))}
        </ul>
        <p>{AS_OF}에 정리했어요. 보도 이후 바뀐 내용이 있으면 문의로 알려 주세요.</p>
      </section>
    </article>
  )
}
