// 프로N잡러 계산기 (/njob/): 부업과 일하는 때를 고르면 1일·1주·1개월·1년 부업 수입과 좋은 긁·아픈 긁을 보여 준다
import { useEffect, useMemo, useRef, useState } from 'react'
import AdSlot, { AdRails } from '../../components/AdSlot.jsx'
import ShareBar from '../../components/ShareBar.jsx'
import { BrandMark } from '../../components/Art.jsx'
import { CountUp } from '../../components/Motion.jsx'
import SiteMenu from '../../components/SiteMenu.jsx'
import FooterLinks from '../../components/FooterLinks.jsx'
import FloatingSwitch from '../../components/FloatingSwitch.jsx'
import SocialLinks from '../../components/Social.jsx'
import Sting from '../../components/Sting.jsx'
import StingHero from '../../components/StingHero.jsx'
import ResultNote from '../../components/ResultNote.jsx'
import HeroArt from '../../components/HeroArt.jsx'
import { track } from '../../lib/analytics.js'
import { useMyPay } from '../../lib/sting.js'
import { NJOB } from '../../lib/menu.js'
import { JOBS, CATS, SCHEDULES, HOURS, SHIFTS, DELIVERY_MODES, TUTOR_TYPES, SPORTS, DAERI, MIN_WAGE, DELIVERY_FEE, calculate, fromSearch, toSearch, searchJobs, won } from './njob.js'
import { goodStings, badStings, njobHero } from './sting.js'
import NjobGuide from './NjobGuide.jsx'

const SLOTS = {
  top: import.meta.env.VITE_AD_SLOT_TOP,
  rail: import.meta.env.VITE_AD_SLOT_RAIL || import.meta.env.VITE_AD_SLOT_TOP,
  mid: import.meta.env.VITE_AD_SLOT_MID || import.meta.env.VITE_AD_SLOT_TOP,
  inline: import.meta.env.VITE_AD_SLOT_INLINE,
  anchor: import.meta.env.VITE_AD_SLOT_ANCHOR,
}

// 결과 칸이 좁으니 100만 원이 넘으면 만 원 단위로 줄인다
const short = (v) => (v >= 1000000 ? man(v) : won(v))

const man = (v) => {
  const m = v / 10000
  return m >= 100 ? `${Math.round(m).toLocaleString('ko-KR')}만 원` : `${(Math.round(m * 10) / 10).toLocaleString('ko-KR')}만 원`
}

function Choices({ legend, name, options, value, onChange, hint }) {
  return (
    <fieldset className="apt-q">
      <legend className="apt-q__legend">{legend}</legend>
      {hint && <p className="nj-hint">{hint}</p>}
      <div className="apt-q__opts">
        {options.map((o) => {
          const on = String(value) === String(o.id)
          return (
            <label key={o.id} className={`apt-opt${on ? ' is-on' : ''}`}>
              <input type="radio" className="sr-only" name={name} value={o.id} checked={on} onChange={() => onChange(o.id)} />
              {o.label}
              {o.note && <small>{o.note}</small>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

// 부업 고르기: 글자로 찾고, 묶음별 칩으로 고른다
function JobPicker({ value, onChange }) {
  const [q, setQ] = useState('')
  const found = searchJobs(q)
  const ids = new Set(found.map((j) => j.id))
  return (
    <fieldset className="apt-q nj-jobs">
      <legend className="apt-q__legend">어떤 부업인가요?</legend>
      <label className="nj-search">
        <span className="sr-only">부업 찾기</span>
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="M13 13l4.5 4.5" />
        </svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="찾기: 배달, 야간, 과외, 쿠팡…" autoComplete="off" />
      </label>
      {CATS.map((c) => {
        const jobs = JOBS.filter((j) => j.cat === c.id && ids.has(j.id))
        if (!jobs.length) return null
        return (
          <div key={c.id} className="nj-cat">
            <p className="nj-cat__name">{c.label}</p>
            <div className="apt-q__opts">
              {jobs.map((j) => {
                const on = value === j.id
                return (
                  <label key={j.id} className={`apt-opt${on ? ' is-on' : ''}`}>
                    <input type="radio" className="sr-only" name="job" value={j.id} checked={on} onChange={() => onChange(j.id)} />
                    {j.name}
                  </label>
                )
              })}
            </div>
          </div>
        )
      })}
      {!found.length && <p className="nj-hint">찾는 부업이 아직 없어요. 다른 말로 찾아보세요.</p>}
    </fieldset>
  )
}

// 결과: 한 달 수입을 크게, 1일·1주·1개월·1년을 나란히
function IncomeCard({ r }) {
  const d = r.day
  return (
    <section className="nj-income" aria-labelledby="nj-income-title">
      <p className="nj-income__kicker" id="nj-income-title">
        {r.job.name}
        {d.label ? ` · ${d.label}` : ''} · {r.schedule.label} 하루 {r.hours}시간
      </p>
      <p className="nj-income__main">
        한 달 <strong><CountUp value={r.monthly} format={won} /></strong>
      </p>
      <dl className="nj-income__grid">
        <div>
          <dt>1일</dt>
          <dd>{short(r.daily)}</dd>
        </div>
        <div>
          <dt>1주</dt>
          <dd>{short(r.weekly)}</dd>
        </div>
        <div>
          <dt>1개월</dt>
          <dd>{short(r.monthly)}</dd>
        </div>
        <div>
          <dt>1년</dt>
          <dd>{short(r.yearly)}</dd>
        </div>
      </dl>
      <ul className="nj-income__parts">
        {r.job.kind === 'delivery' ? (
          <li>
            배달 {won(DELIVERY_FEE)} × 시간당 {d.perHour}건 × {r.hours}시간 = 하루 약 {Math.round(d.trips)}건
          </li>
        ) : r.job.kind === 'daeri' ? (
          <li>
            콜 평균 {won(DAERI.fare)} × 시간당 {DAERI.perHour}건 − 수수료 {Math.round(DAERI.fee * 100)}% = 1시간 {won(d.hourly)}
          </li>
        ) : (
          <li>
            기본 {won(d.base)} ({won(d.hourly)} × {r.hours}시간)
          </li>
        )}
        {d.nightAdd > 0 && <li>야간 가산 +{won(d.nightAdd)}</li>}
        {d.overAdd > 0 && <li>8시간 넘긴 연장 가산 +{won(d.overAdd)}</li>}
        {r.holiday > 0 && <li>주휴수당 +{won(r.holiday)} (한 주에 한 번)</li>}
      </ul>
      <p className="nj-income__note">
        {r.holiday > 0 ? '주휴수당까지 넣으면 ' : ''}1시간에 <strong>{won(r.perHour)}</strong>, 2026년 최저시급({MIN_WAGE.toLocaleString('ko-KR')}원)의 <strong>{r.vsMin.toFixed(2)}배</strong>예요. 세금·보험 빼기 전이에요.
      </p>
    </section>
  )
}

// 같은 일정으로 다른 부업을 하면
function Compare({ r, onPick }) {
  const max = r.compare[0].monthly
  return (
    <section className="kbo-card" aria-labelledby="nj-compare-title">
      <h2 className="kbo-card__title" id="nj-compare-title">
        같은 시간, 다른 부업이면
      </h2>
      <p className="nj-compare__lede">
        {r.schedule.label} 하루 {r.hours}시간 일할 때 한 달 수입이에요. 지금 고른 부업은 {JOBS.length}개 중 <strong>{r.rank}위</strong>예요.
      </p>
      <ol className="nj-compare">
        {r.compare.map((c) => {
          const here = c.job.id === r.job.id
          return (
            <li key={c.job.id} className={here ? 'is-here' : ''}>
              <button type="button" onClick={() => onPick(c.job.id)} aria-current={here ? 'true' : undefined}>
                <span className="nj-compare__name">
                  {c.job.name}
                  {c.day.label && <small>{c.day.label}</small>}
                </span>
                <span className="nj-compare__bar" aria-hidden="true">
                  <span style={{ width: `${Math.max(4, (c.monthly / max) * 100)}%` }} />
                </span>
                <span className="nj-compare__num">
                  <strong>{man(c.monthly)}</strong>
                  <small>시간당 {won(c.perHour)}</small>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="nj-compare__note">배달은 고른 수단, 물류센터는 고른 근무조, 과외는 고른 형태로 계산했어요. 줄을 누르면 그 부업으로 바뀌어요.</p>
    </section>
  )
}

export default function NjobApp({ initialSearch = '' }) {
  const [state, setState] = useState(() => fromSearch(typeof window === 'undefined' ? initialSearch : window.location.search))
  const r = useMemo(() => calculate(state), [state])
  const [myPay, setMyPay] = useMyPay()
  const set = (k) => (v) => {
    setState((s) => {
      const next = { ...s, [k]: String(v) }
      // 일하는 때를 바꾸면 그 일정의 보통 하루 시간으로 맞춘다
      if (k === 'sch') next.h = String(SCHEDULES.find((x) => x.id === v).hours)
      // 상하차처럼 보통 근무조가 정해진 부업은 그 근무조로 맞춘다
      if (k === 'job') {
        const j = JOBS.find((x) => x.id === v)
        if (j?.shift) next.shift = j.shift
      }
      return next
    })
    track('njob_pick', { [k]: String(v) })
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
    const url = new URL(NJOB, window.location.origin)
    url.search = toSearch(r.state)
    return {
      url: url.toString(),
      text: `${r.job.name} ${r.schedule.label} 하루 ${r.hours}시간이면 한 달 ${man(r.monthly)}, 1년 ${man(r.yearly)} | 돈미터 프로N잡러 계산기`,
    }
  }, [r])

  // 결과 카드를 지나 아래로 내려간 뒤에만 다른 계산기 바로가기를 띄운다
  const resultRef = useRef(null)
  const [pastResult, setPastResult] = useState(false)
  useEffect(() => {
    const el = resultRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setPastResult(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const sch = r.schedule
  const kind = r.job.kind

  return (
    <div className="page">
      <header className="masthead">
        <a className="brand" href="/">
          <BrandMark />
          돈미터
        </a>
        <nav className="topnav" aria-label="주요 메뉴">
          <SiteMenu current={NJOB} />
          <button type="button" className="theme-pick__toggle" data-theme-toggle aria-expanded="false" aria-controls="theme-menu" aria-label="화면 색 바꾸기">
            <span className="theme-pick__dot" aria-hidden="true" />
            테마
          </button>
        </nav>
      </header>

      <AdRails slot={SLOTS.rail} />

      <main className="main main--split">
        <section className="hero nj-hero">
          <div className="hero__text">
            <p className="hero__kicker">본업 말고 하나 더</p>
            <h1 className="hero__title">프로N잡러 계산기</h1>
            <p className="hero__lede">물류센터·상하차, 배달, 대리운전·탁송, 편의점, 과외, 골프·테니스 레슨까지. 부업과 일하는 때만 고르면 하루·한 주·한 달·1년에 얼마 버는지 보여 드려요.</p>
          </div>
          <HeroArt kind="jonber" />
        </section>
        <StingHero options={njobHero(r)} />

        <div className="split-in">
          <form className="apt-form nj-form" onSubmit={(e) => e.preventDefault()} aria-label="부업 조건">
            <h2 className="panel__title">조건 고르기</h2>
            <JobPicker value={r.job.id} onChange={set('job')} />
            {kind === 'logistics' && <Choices legend="근무조" name="shift" options={SHIFTS} value={r.state.shift} onChange={set('shift')} hint="밤 10시~아침 6시에 일한 시간은 시급의 50%를 더 받아요." />}
            {kind === 'delivery' && <Choices legend="배달 수단" name="mode" options={DELIVERY_MODES} value={r.state.mode} onChange={set('mode')} hint={`건당 ${DELIVERY_FEE.toLocaleString('ko-KR')}원 × 시간당 건수로 어림해요.`} />}
            {kind === 'tutor' && <Choices legend="과외 형태" name="tutor" options={TUTOR_TYPES} value={r.state.tutor} onChange={set('tutor')} />}
            {kind === 'lesson' && (
              <Choices legend="종목" name="sport" options={SPORTS} value={r.state.sport} onChange={set('sport')} hint="골프·테니스는 직접 받는 개인 레슨비, 나머지는 센터 강사 시급이에요." />
            )}
            {kind === 'daeri' && <p className="nj-hint">콜은 밤 9시~새벽 2시에 몰려요. 평일 저녁이나 주말 밤을 골라 보세요.</p>}
            <Choices
              legend="언제 일하나요?"
              name="sch"
              options={SCHEDULES}
              value={sch.id}
              onChange={set('sch')}
              hint={(kind === 'tutor' || kind === 'lesson') && r.hours > 4 && r.state.sport !== 'ski' ? '과외·레슨은 보통 하루 2~4시간이에요. 하루 시간을 줄여 보세요.' : undefined}
            />
            {!sch.fixed && (
              <Choices
                legend={kind === 'delivery' ? '하루 배달 시간' : kind === 'daeri' ? '하루 운행 시간' : '하루 몇 시간'}
                name="h"
                options={HOURS}
                value={r.state.h}
                onChange={set('h')}
              />
            )}
          </form>
        </div>

        <div className="nj-result split-out" aria-live="polite">
          <div ref={resultRef}>
            <IncomeCard r={r} />
          </div>
          <Sting page="njob-good" label="기분 좋은 긁" tone="good" lines={goodStings(r, myPay)} pay={{ salary: myPay, onChange: setMyPay, basis: 'net' }} />
          <Sting page="njob-bad" label="아픈 긁" tone="bad" lines={badStings(r, myPay)} basis={`본업 연봉 ${myPay.label} 원 실수령 기준`} />
        </div>
        <ResultNote>
          2026년 최저시급, 근로기준법의 주휴·야간·연장 가산, 실제 모집 공고의 시급으로 어림한 세전 금액이에요. 센터·매장·플랫폼마다 수당과 프로모션이 달라 실제 수입은 다를 수 있어요.
        </ResultNote>

        {share && <ShareBar url={share.url} text={share.text} sub="링크를 받은 사람도 같은 부업 조건을 보고, 자기 일정으로 바꿔 계산해 볼 수 있어요." />}

        <AdSlot variant="inline" slot={SLOTS.inline} />

        <Compare r={r} onPick={set('job')} />

        <NjobGuide ad={<AdSlot variant="mid" slot={SLOTS.mid} />} />
      </main>

      <footer className="footer">
        <ul className="footer__links">
          <FooterLinks />
        </ul>
        <SocialLinks />
        <p>부업 수입은 최저임금과 근로기준법, 실제 모집 공고, 배달 단가 보도를 바탕으로 돈미터가 어림한 참고 숫자예요. 세금·4대보험·비용은 빼지 않았어요.</p>
      </footer>

      <FloatingSwitch current={NJOB} hidden={!pastResult} />
      <AdSlot variant="anchor" slot={SLOTS.anchor} />
    </div>
  )
}
