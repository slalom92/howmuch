// 핫이슈 계산기 (/hot/): 요즘 뉴스에 나온 큰돈을 골라 내 월급·시급으로 바꿔 본다. 이슈 자료는 issues.js
import { useEffect, useMemo, useRef, useState } from 'react'
import AdSlot, { AdRails } from '../../components/AdSlot.jsx'
import ShareBar from '../../components/ShareBar.jsx'
import { BrandMark } from '../../components/Art.jsx'
import SiteMenu from '../../components/SiteMenu.jsx'
import FooterLinks from '../../components/FooterLinks.jsx'
import FloatingSwitch from '../../components/FloatingSwitch.jsx'
import SocialLinks from '../../components/Social.jsx'
import Sting from '../../components/Sting.jsx'
import StingHero from '../../components/StingHero.jsx'
import ResultNote from '../../components/ResultNote.jsx'
import HeroArt from '../../components/HeroArt.jsx'
import { track } from '../../lib/analytics.js'
import { useMyPay, workText, bigTime } from '../../lib/sting.js'
import { HOT } from '../../lib/menu.js'
import { ISSUES, MIN_WAGE, calculate, fromSearch, toSearch, wonShort } from './issues.js'
import { hotStings, hotHero } from './sting.js'
import HotGuide from './HotGuide.jsx'

const SLOTS = {
  top: import.meta.env.VITE_AD_SLOT_TOP,
  rail: import.meta.env.VITE_AD_SLOT_RAIL || import.meta.env.VITE_AD_SLOT_TOP,
  mid: import.meta.env.VITE_AD_SLOT_MID || import.meta.env.VITE_AD_SLOT_TOP,
  inline: import.meta.env.VITE_AD_SLOT_INLINE,
  anchor: import.meta.env.VITE_AD_SLOT_ANCHOR,
}

const RENT = 700000 // 서울 원룸 평균 월세 (월급 분당 계산기와 같은 값)
const dateText = (d) => d.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1.$2.$3')
const months = (m) => (m >= 10 ? `${Math.round(m).toLocaleString('ko-KR')}달` : `${(Math.floor(m * 10) / 10).toLocaleString('ko-KR')}달`)

function Choices({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="apt-q">
      <legend className="apt-q__legend">{legend}</legend>
      <div className="apt-q__opts">
        {options.map((o) => {
          const on = value === o.id
          return (
            <label key={o.id} className={`apt-opt${on ? ' is-on' : ''}`}>
              <input type="radio" className="sr-only" name={name} value={o.id} checked={on} onChange={() => onChange(o.id)} />
              {o.label}
              {o.small && <small>{o.small}</small>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

// 결과: 고른 돈 = 내 월급 몇 달, 내 시급·최저시급으로 몇 시간
function Result({ r }) {
  const big = r.months >= 1
  return (
    <section className="ht-result" aria-labelledby="ht-result-title">
      <p className="ht-result__kicker" id="ht-result-title">
        {r.item.label}
      </p>
      <p className="ht-result__amount">{wonShort(r.amount)}</p>
      <p className="ht-result__eq">
        {big ? (
          <>
            = 내 실수령 월급 <strong>{months(r.months)}</strong>
          </>
        ) : (
          <>
            = 내 시급으로 <strong>{workText(r.myHours)}</strong>
          </>
        )}
      </p>
      <dl className="ht-result__grid">
        <div>
          <dt>내 시급으로</dt>
          <dd>{workText(r.myHours)}</dd>
        </div>
        <div>
          <dt>최저시급으로</dt>
          <dd>{bigTime(r.minHours)}</dd>
        </div>
        {r.amount >= RENT ? (
          <div>
            <dt>서울 원룸 월세로</dt>
            <dd>{months(r.amount / RENT)}</dd>
          </div>
        ) : (
          <div>
            <dt>1만 개 모이면</dt>
            <dd>{wonShort(r.amount * 10000)}</dd>
          </div>
        )}
      </dl>
      <p className="ht-result__note">{r.item.note}. 출처는 아래에 있어요.</p>
    </section>
  )
}

// 돈이 어디로 나뉘는지 (선택)
function Split({ split }) {
  return (
    <section className="kbo-card" aria-labelledby="ht-split-title">
      <h2 className="kbo-card__title" id="ht-split-title">
        {split.title}
      </h2>
      <p className="ht-split__lede">{split.lede}</p>
      <ul className="ht-split">
        {split.rows.map((row) => (
          <li key={row.label}>
            <span className="ht-split__name">{row.label}</span>
            <span className="ht-split__bar" aria-hidden="true">
              <span className="is-bj" style={{ width: `${(row.bj / split.price) * 100}%` }} />
              <span className="is-platform" style={{ width: `${((split.price - row.bj) / split.price) * 100}%` }} />
            </span>
            <span className="ht-split__num">
              BJ <strong>{row.bj}원</strong> · 플랫폼 {split.price - row.bj}원
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function HotApp({ initialSearch = '' }) {
  const [state, setState] = useState(() => fromSearch(typeof window === 'undefined' ? initialSearch : window.location.search))
  const [myPay, setMyPay] = useMyPay()
  const r = useMemo(() => calculate(state, myPay), [state, myPay])
  const issue = r.issue

  const pickIssue = (id) => {
    setState({ i: id, m: ISSUES.find((x) => x.id === id).items[0].id })
    track('hot_issue', { issue: id })
  }
  const pickItem = (id) => {
    setState((s) => ({ ...s, m: id }))
    track('hot_item', { issue: r.state.i, item: id })
  }

  useEffect(() => {
    const url = new URL(window.location.href)
    url.search = toSearch(r.state)
    if (url.href !== window.location.href) window.history.replaceState(null, '', url)
  }, [r.state])

  useEffect(() => {
    const onPop = () => setState(fromSearch(window.location.search))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const share = useMemo(() => {
    if (typeof window === 'undefined') return null
    const url = new URL(HOT, window.location.origin)
    url.search = toSearch(r.state)
    const tail = r.months >= 1 ? `내 월급 ${months(r.months)} 치` : `내 시급으로 ${workText(r.myHours)}`
    return { url: url.toString(), text: `${r.item.label} ${wonShort(r.amount)} = ${tail} | 돈미터 핫이슈 계산기` }
  }, [r])

  const resultRef = useRef(null)
  const [pastResult, setPastResult] = useState(false)
  useEffect(() => {
    const el = resultRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setPastResult(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div className="page">
      <header className="masthead">
        <a className="brand" href="/">
          <BrandMark />
          돈미터
        </a>
        <nav className="topnav" aria-label="주요 메뉴">
          <SiteMenu current={HOT} />
          <button type="button" className="theme-pick__toggle" data-theme-toggle aria-expanded="false" aria-controls="theme-menu" aria-label="화면 색 바꾸기">
            <span className="theme-pick__dot" aria-hidden="true" />
            테마
          </button>
        </nav>
      </header>

      <AdRails slot={SLOTS.rail} />

      <main className="main main--split">
        <section className="hero ht-hero">
          <div className="hero__text">
            <p className="hero__kicker">
              핫이슈 계산기 · {issue.tag} · {dateText(issue.date)}
            </p>
            <h1 className="hero__title">{issue.title}</h1>
            <p className="hero__lede">{issue.lede}</p>
          </div>
          <HeroArt kind="youtuber" />
        </section>
        <StingHero options={hotHero(r)} />

        <div className="split-in">
          <form className="apt-form ht-form" onSubmit={(e) => e.preventDefault()} aria-label="비교할 돈 고르기">
            <h2 className="panel__title">무엇과 비교할까요?</h2>
            {ISSUES.length > 1 && (
              <Choices
                legend="이슈"
                name="i"
                options={ISSUES.map((x) => ({ id: x.id, label: x.hero || x.title, small: dateText(x.date).slice(5) }))}
                value={r.state.i}
                onChange={pickIssue}
              />
            )}
            <Choices legend={`${issue.hero || '이슈'}의 돈`} name="m" options={issue.items.map((x) => ({ id: x.id, label: x.label }))} value={r.state.m} onChange={pickItem} />
            <p className="ht-hint">내 연봉은 오른쪽(모바일은 아래) 긁는 카드에서 바꿀 수 있어요. 실수령액 기준으로 비교해요.</p>
          </form>
        </div>

        <div className="ht-out split-out" aria-live="polite">
          <div ref={resultRef}>
            <Result r={r} />
          </div>
          <Sting page="hot" lines={hotStings(r)} pay={{ salary: myPay, onChange: setMyPay, basis: 'net' }} />
        </div>
        <ResultNote>
          모두 언론에 보도된 금액이고, 출연자 분배·세금·플랫폼 수수료를 빼기 전인 숫자가 섞여 있어요. 내 월급은 고른 연봉의 2026년 실수령액, 최저시급은 {MIN_WAGE.toLocaleString('ko-KR')}원(세전) 기준이에요.
        </ResultNote>

        {share && <ShareBar url={share.url} text={share.text} sub="링크를 받은 사람도 같은 금액을 보고, 자기 연봉으로 바꿔 계산해 볼 수 있어요." />}

        <AdSlot variant="inline" slot={SLOTS.inline} />

        <section className="kbo-card" aria-labelledby="ht-context-title">
          <h2 className="kbo-card__title" id="ht-context-title">
            이 이슈, 짧게 정리하면
          </h2>
          <ul className="ht-context">
            {issue.context.map((c) => (
              <li key={c.text}>{c.text}</li>
            ))}
          </ul>
        </section>

        {issue.split && <Split split={issue.split} />}

        <HotGuide issue={issue} ad={<AdSlot variant="mid" slot={SLOTS.mid} />} />
      </main>

      <footer className="footer">
        <ul className="footer__links">
          <FooterLinks />
        </ul>
        <SocialLinks />
        <p>핫이슈 계산기의 금액은 모두 언론 보도를 바탕으로 했고, 내 월급 비교는 돈미터가 계산한 참고 숫자예요.</p>
      </footer>

      <FloatingSwitch current={HOT} hidden={!pastResult} />
      <AdSlot variant="anchor" slot={SLOTS.anchor} />
    </div>
  )
}
