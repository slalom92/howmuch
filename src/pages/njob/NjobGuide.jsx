// 프로N잡러 계산기 아래 안내 (계산 방법, 부업별 기준, 자주 묻는 질문, 출처)
import { FAQ, SOURCES, JOBS, MIN_WAGE, NEXT_MIN_WAGE, DELIVERY_FEE, DELIVERY_MODES, TUTOR_TYPES, SPORTS, DAERI, AS_OF } from './njob.js'

const won = (v) => `${v.toLocaleString('ko-KR')}원`

// ad: 첫 카드(이렇게 계산했어요) 다음에 넣을 광고. 모바일 본문 중간 광고 자리
export default function NjobGuide({ ad = null }) {
  const used = [...new Set(JOBS.flatMap((j) => j.src))]
  const job = (id) => JOBS.find((j) => j.id === id)
  return (
    <article className="kbo-guide">
      <section className="kbo-card">
        <h2 className="kbo-card__title">이렇게 계산했어요</h2>
        <ul className="kbo-how">
          <li>
            <strong>하루 수입</strong> 시급 × 하루 일한 시간. 물류센터는 밤 10시~아침 6시에 걸친 시간과 하루 8시간을 넘긴 시간에 시급의 50%를 더했어요.
          </li>
          <li>
            <strong>한 주 수입</strong> 하루 수입 × 한 주에 일하는 날. 근로계약을 맺는 물류센터·편의점·식당은 한 주 15시간 이상이면 주휴수당(주 근로시간 ÷ 40 × 8시간 × 시급)을 더했어요.
          </li>
          <li>
            <strong>한 달·1년</strong> 1년은 365일 ÷ 7 = 약 52.1주, 한 달은 그 12분의 1(약 4.3주)로 바꿨어요. 쉬는 주 없이 꾸준히 했을 때예요.
          </li>
          <li>
            <strong>본업과 비교</strong> 긁는 카드는 고른 본업 연봉의 실수령액을 12로 나눈 월급, 209시간으로 나눈 시급과 맞대 봤어요.
          </li>
        </ul>
      </section>

      {ad}

      <section className="kbo-card">
        <h2 className="kbo-card__title">부업별 기준</h2>
        <ul className="kbo-how">
          <li>
            <strong>물류센터·상하차·편의점·식당</strong> 2026년 최저시급 {won(MIN_WAGE)}. 2027년 1월부터는 {won(NEXT_MIN_WAGE)}이에요. 실제 공고는 센터·공정마다 수당이 붙어 더 높은 경우가 많아요(쿠팡 일급 100,620원, 컬리 일급 124,890원, 택배 허브 야간 기본 일급 134,160원 공고). 상하차는 보통 야간조라 처음부터 야간조로 계산해요.
          </li>
          <li>
            <strong>웨딩홀</strong> 주말 예식 도우미 공고 시급 {won(job('wedding').wage)}(11,000~14,000원)에 주휴수당을 더했어요.
          </li>
          <li>
            <strong>배달</strong> 건당 {won(DELIVERY_FEE)} × 시간당 건수({DELIVERY_MODES.map((m) => `${m.label} ${m.perHour}건`).join(', ')}). 돈미터가 정한 가정값이고, 기름값·보험료·장비값은 빼지 않았어요.
          </li>
          <li>
            <strong>대리운전</strong> 콜 평균 {won(DAERI.fare)} × 시간당 {DAERI.perHour}건에서 수수료 {Math.round(DAERI.fee * 100)}%를 빼 시간당 {won(DAERI.fare * DAERI.perHour * (1 - DAERI.fee))}. 콜 기다리는 시간을 넣은 돈미터 가정값이고, 프로그램비·보험료는 빼지 않았어요.
          </li>
          <li>
            <strong>탁송</strong> 개인 탁송 기사 공고의 하루 15만~17만 원(10시간)을 시간당 {won(job('taksong').wage)}으로 바꿨어요. 복귀 교통비·톨비는 빼지 않았어요.
          </li>
          <li>
            <strong>과외</strong> 실제 모집 공고 시급으로 {TUTOR_TYPES.map((t) => `${t.label} ${won(t.wage)}`).join(', ')}을 썼어요.
          </li>
          <li>
            <strong>스포츠 레슨</strong> {SPORTS.map((sp) => `${sp.label} ${won(sp.wage)}`).join(', ')}. 골프·테니스는 숨고 개인 레슨 평균 수강료, 나머지는 센터·강습팀 모집 공고 시급이에요.
          </li>
        </ul>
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

      <section className="kbo-card kbo-sources">
        <h2 className="kbo-card__title">더 읽어 보기</h2>
        <ul>
          <li>
            <a href="/guide/take-home-pay/">연봉 실수령액은 어떻게 정해질까: 2026년 4대보험과 소득세</a>
          </li>
          <li>
            <a href="/jonber/">월급 분당 계산기: 내 1시간은 얼마일까</a>
          </li>
        </ul>
      </section>

      <section className="kbo-card kbo-sources">
        <h2 className="kbo-card__title">출처</h2>
        <ul>
          {used.map((id) => (
            <li key={id}>
              <a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">
                {SOURCES[id].label}
              </a>
            </li>
          ))}
        </ul>
        <p>{AS_OF}에 정리했어요. 공고와 배달 단가는 지역·시기·플랫폼에 따라 달라요.</p>
      </section>
    </article>
  )
}
