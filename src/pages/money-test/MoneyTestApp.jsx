// 돈 성향 테스트 (/money-test/): 12문항 양자택일 → 16가지 유형. 결과는 ?t=코드 링크로 공유한다
import { useEffect, useMemo, useRef, useState } from 'react'
import AdSlot, { AdRails } from '../../components/AdSlot.jsx'
import ShareBar from '../../components/ShareBar.jsx'
import { BrandMark } from '../../components/Art.jsx'
import SiteMenu from '../../components/SiteMenu.jsx'
import FooterLinks from '../../components/FooterLinks.jsx'
import SocialLinks from '../../components/Social.jsx'
import FloatingSwitch from '../../components/FloatingSwitch.jsx'
import HeroArt from '../../components/HeroArt.jsx'
import { track } from '../../lib/analytics.js'
import { MONEY_TEST } from '../../lib/menu.js'
import { AXES, QUESTIONS, TYPES, CODES, scoreOf, axesOfCode, bestOf, worstOf, linksOf, isCode } from './types.js'
import MoneyTestGuide from './MoneyTestGuide.jsx'

const SLOTS = {
  rail: import.meta.env.VITE_AD_SLOT_RAIL || import.meta.env.VITE_AD_SLOT_TOP,
  mid: import.meta.env.VITE_AD_SLOT_MID || import.meta.env.VITE_AD_SLOT_TOP,
  inline: import.meta.env.VITE_AD_SLOT_INLINE,
  anchor: import.meta.env.VITE_AD_SLOT_ANCHOR,
}
const KEY = 'donmeter:money-test'

const remember = (code) => {
  try {
    localStorage.setItem(KEY, code)
  } catch {
    /* 저장이 막힌 브라우저면 기억하지 않는다 */
  }
}
const recall = () => {
  try {
    const c = localStorage.getItem(KEY)
    return isCode(c) ? c : null
  } catch {
    return null
  }
}

function Intro({ onStart, mine }) {
  return (
    <section className="kbo-card mt-card mt-intro">
      <p className="mt-kicker">12문항 · 1분</p>
      <h2 className="mt-intro__title">나는 돈을 어떻게 다루는 사람일까?</h2>
      <p className="mt-intro__lede">월급날, 할인, 여윳돈, 모임 회비 앞에서 나는 어느 쪽인지 골라 보세요. 4가지 축으로 16가지 유형 중 하나가 나와요.</p>
      <ul className="mt-axes-mini">
        {AXES.map((x) => (
          <li key={x.id}>
            {x.a.label} <span aria-hidden="true">↔</span> {x.b.label}
          </li>
        ))}
      </ul>
      <div className="mt-row">
        <button type="button" className="gs-next mt-start" onClick={onStart}>
          테스트 시작
        </button>
        {mine && (
          <a className="gs-link" href={`?t=${mine}`}>
            지난번 내 결과: <Animal t={TYPES[mine]} /> {TYPES[mine].name}
          </a>
        )}
      </div>
    </section>
  )
}

function Question({ i, answers, onAnswer, onBack }) {
  const q = QUESTIONS[i]
  const cur = answers[i]
  return (
    <section className="kbo-card mt-card mt-q" aria-labelledby="mt-q-title">
      <div className="mt-q__top">
        <p className="mt-kicker">
          {i + 1} / {QUESTIONS.length}
        </p>
        {i > 0 && (
          <button type="button" className="mt-back" onClick={onBack}>
            ← 이전
          </button>
        )}
      </div>
      <div className="mt-bar" aria-hidden="true">
        <span style={{ width: `${(i / QUESTIONS.length) * 100}%` }} />
      </div>
      <h2 className="mt-q__title" id="mt-q-title">
        {q.q}
      </h2>
      <div className="mt-choices">
        {['a', 'b'].map((k) => (
          <button key={k} type="button" className={`mt-choice${cur === k ? ' is-on' : ''}`} onClick={() => onAnswer(k)}>
            <span className="mt-choice__k" aria-hidden="true">
              {k.toUpperCase()}
            </span>
            {q[k]}
          </button>
        ))}
      </div>
    </section>
  )
}

// 유형 동물 그림: 이모지 글꼴은 기기마다 달라서(🦫 비버는 Windows 10·옛 휴대폰에 없어 빈 네모로 보인다)
// 공유 이미지와 같은 Noto 그림 파일(public/art/animals/<유니코드>.svg)을 쓴다
const animalSrc = (emoji) => `/art/animals/${[...emoji].map((c) => c.codePointAt(0)).find((c) => c !== 0xfe0f).toString(16)}.svg`

function Animal({ t, className = 'mt-animal' }) {
  return <img className={className} src={animalSrc(t.emoji)} alt="" aria-hidden="true" width="64" height="64" decoding="async" />
}

function TypeChip({ code, onPick }) {
  const t = TYPES[code]
  return (
    <button type="button" className="mt-chip" onClick={() => onPick(code)}>
      <Animal t={t} /> {t.name}
    </button>
  )
}

function Result({ code, axes, mode, onRetry, onPick }) {
  const t = TYPES[code]
  const best = bestOf(code)
  const worst = worstOf(code)
  return (
    <section className="kbo-card mt-card mt-result" aria-labelledby="mt-result-title">
      <p className="mt-kicker">{mode === 'mine' ? '나의 돈 성향은' : mode === 'shared' ? '친구가 공유한 결과예요' : '16가지 유형 중'}</p>
      <p className="mt-result__emoji" aria-hidden="true">
        <Animal t={t} className="mt-animal mt-animal--big" />
      </p>
      <h2 className="mt-result__name" id="mt-result-title">
        {t.name}
      </h2>
      <p className="mt-result__line">{t.line}</p>
      <ul className="mt-tags">
        {axes.map((x) => (
          <li key={x.id}>{x.pick.label}</li>
        ))}
      </ul>

      <ul className="mt-axes">
        {axes.map((x) => {
          const aPct = x.pct == null ? (x.side === 'a' ? 100 : 0) : x.side === 'a' ? x.pct : 100 - x.pct
          return (
            <li key={x.id}>
              <span className={x.side === 'a' ? 'is-on' : ''}>{x.a.label}</span>
              <span className="mt-axes__track" aria-hidden="true">
                <span className="mt-axes__fill" style={{ width: `${aPct}%` }} />
              </span>
              <span className={x.side === 'b' ? 'is-on' : ''}>{x.b.label}</span>
              {x.pct != null && <small>{x.pick.label} {x.pct}%</small>}
            </li>
          )
        })}
      </ul>

      <p className="mt-result__desc">{t.desc}</p>

      <div className="mt-cols">
        <div>
          <h3 className="mt-sub">이런 게 강점이에요</h3>
          <ul className="mt-list">
            {t.good.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mt-sub">이건 조심해요</h3>
          <ul className="mt-list is-watch">
            {t.watch.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-tip">
        <strong>돈 팁</strong> {t.tip}
      </div>

      <div className="mt-match">
        <div>
          <h3 className="mt-sub">서로 채워 주는 짝</h3>
          <TypeChip code={best} onPick={onPick} />
        </div>
        <div>
          <h3 className="mt-sub">돈 얘기하면 부딪히는 짝</h3>
          <TypeChip code={worst} onPick={onPick} />
        </div>
      </div>

      <h3 className="mt-sub">이 유형에게 맞는 계산기</h3>
      <ul className="mt-links">
        {linksOf(code).map((l) => (
          <li key={l.href}>
            <a href={l.href}>
              <strong>{l.label}</strong>
              <span>{l.why}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-row">
        <button type="button" className="gs-next" onClick={onRetry}>
          {mode === 'mine' ? '다시 하기' : '나도 테스트하기'}
        </button>
      </div>
    </section>
  )
}

function AllTypes({ current, onPick }) {
  return (
    <section className="kbo-card mt-card" aria-labelledby="mt-all-title">
      <h2 className="kbo-card__title" id="mt-all-title">
        16가지 돈 성향
      </h2>
      <ul className="mt-all">
        {CODES.map((c) => (
          <li key={c}>
            <button type="button" className={`mt-all__item${c === current ? ' is-on' : ''}`} onClick={() => onPick(c)}>
              <span className="mt-all__emoji" aria-hidden="true">
                <Animal t={TYPES[c]} className="mt-animal mt-animal--mid" />
              </span>
              <span className="mt-all__name">{TYPES[c].name}</span>
              <span className="mt-all__tags">{axesOfCode(c).map((x) => x.pick.label).join(' · ')}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function MoneyTestApp() {
  // stage: intro | q | result
  const [stage, setStage] = useState('intro')
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState([])
  const [view, setView] = useState(null) // { code, axes, mode: mine | shared | browse }
  const [mine, setMine] = useState(null)
  const topRef = useRef(null)

  // 공유 링크(?t=코드)로 들어오면 그 결과부터
  useEffect(() => {
    setMine(recall())
    const c = new URLSearchParams(window.location.search).get('t')
    if (isCode(c)) {
      setView({ code: c, axes: axesOfCode(c), mode: c === recall() ? 'mine' : 'shared' })
      setStage('result')
    }
  }, [])

  const toTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const setUrl = (code) => {
    const url = new URL(window.location.href)
    if (code) url.searchParams.set('t', code)
    else url.searchParams.delete('t')
    window.history.replaceState(null, '', url)
  }

  const start = () => {
    setAnswers([])
    setI(0)
    setView(null)
    setStage('q')
    setUrl(null)
    track('money_test_start')
    toTop()
  }

  const answer = (k) => {
    const next = [...answers]
    next[i] = k
    setAnswers(next)
    if (i + 1 < QUESTIONS.length) {
      setI(i + 1)
      return
    }
    const r = scoreOf(next)
    setView({ ...r, mode: 'mine' })
    setStage('result')
    setMine(r.code)
    remember(r.code)
    setUrl(r.code)
    track('money_test_result', { type: r.code })
    toTop()
  }

  const pickType = (code) => {
    setView({ code, axes: axesOfCode(code), mode: code === mine ? 'mine' : 'browse' })
    setStage('result')
    setUrl(code)
    track('money_test_view', { type: code })
    toTop()
  }

  const share = useMemo(() => {
    if (!view || typeof window === 'undefined') return null
    // 유형마다 미리보기 이미지가 다른 공유 페이지(/money-test/siaw/, scripts/build-money-test.mjs)로 보낸다
    const url = new URL(`${MONEY_TEST}${view.code.toLowerCase()}/`, window.location.origin)
    const t = TYPES[view.code]
    return { url: url.toString(), text: `나의 돈 성향은 ${t.emoji} ${t.name}! "${t.line}" 너는 어떤 유형이야? | 돈미터 돈 성향 테스트` }
  }, [view])

  return (
    <div className="page">
      <header className="masthead">
        <a className="brand" href="/">
          <BrandMark />
          돈미터
        </a>
        <nav className="topnav" aria-label="주요 메뉴">
          <SiteMenu current={MONEY_TEST} />
          <button type="button" className="theme-pick__toggle" data-theme-toggle aria-expanded="false" aria-controls="theme-menu" aria-label="화면 색 바꾸기">
            <span className="theme-pick__dot" aria-hidden="true" />
            테마
          </button>
        </nav>
      </header>

      <AdRails slot={SLOTS.rail} />

      <main className="main mt-main">
        <section className="hero">
          <div className="hero__text">
            <p className="hero__kicker">재미로 보는 16가지 유형</p>
            <h1 className="hero__title">돈 성향 테스트</h1>
            <p className="hero__lede">12개 질문에 답하면 모으기·쓰기, 계획·즉흥, 안전·모험, 나·우리 네 가지 축으로 나의 돈 성향을 알려 드려요. 친구와 궁합도 확인해 보세요.</p>
          </div>
          <HeroArt kind="home" />
        </section>

        <div className="mt-play" ref={topRef} aria-live="polite">
          {stage === 'intro' && <Intro onStart={start} mine={mine} />}
          {stage === 'q' && <Question i={i} answers={answers} onAnswer={answer} onBack={() => setI((v) => Math.max(0, v - 1))} />}
          {stage === 'result' && view && <Result code={view.code} axes={view.axes} mode={view.mode} onRetry={start} onPick={pickType} />}
        </div>

        {stage === 'result' && share && <ShareBar url={share.url} text={share.text} sub="링크를 받은 사람은 이 결과를 먼저 보고, 바로 자기 유형을 테스트할 수 있어요." />}

        <AdSlot variant="inline" slot={SLOTS.inline} />

        {stage !== 'q' && <AllTypes current={view?.code} onPick={pickType} />}

        <MoneyTestGuide ad={<AdSlot variant="mid" slot={SLOTS.mid} />} />
      </main>

      <footer className="footer">
        <ul className="footer__links">
          <FooterLinks />
        </ul>
        <SocialLinks />
        <p>돈 성향 테스트는 재미로 보는 콘텐츠예요. 심리 검사나 재무 상담이 아니고, 답과 결과는 돈미터 서버에 저장하지 않아요.</p>
      </footer>
      <FloatingSwitch current={MONEY_TEST} hidden={stage !== 'result'} />
      <AdSlot variant="anchor" slot={SLOTS.anchor} />
    </div>
  )
}
