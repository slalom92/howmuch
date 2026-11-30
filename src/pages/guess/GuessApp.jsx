// 이거 얼마게? (/guess/): 하루 5문제, 보기 4개 중 진짜 가격 고르기. 연속 기록·칭호는 이 브라우저에만 남는다
import { useEffect, useMemo, useState } from 'react'
import AdSlot, { AdRails } from '../../components/AdSlot.jsx'
import ShareBar from '../../components/ShareBar.jsx'
import { BrandMark } from '../../components/Art.jsx'
import SiteMenu from '../../components/SiteMenu.jsx'
import FooterLinks from '../../components/FooterLinks.jsx'
import SocialLinks from '../../components/Social.jsx'
import FloatingSwitch from '../../components/FloatingSwitch.jsx'
import HeroArt from '../../components/HeroArt.jsx'
import { track } from '../../lib/analytics.js'
import { GUESS } from '../../lib/menu.js'
import { readPay, salaryOf, hourlyOf, workText, wonText } from '../../lib/sting.js'
import { CATS, CAT_BY_ID } from './pool.js'
import { CHICKEN, EMOJI, LEVELS, todayNo, dateText, msToNext, dailySet, grade, levelOf, readStats, recordPick, finishDay, liveStreak, shareText } from './guess.js'
import GuessGuide from './GuessGuide.jsx'

const SLOTS = {
  top: import.meta.env.VITE_AD_SLOT_TOP,
  rail: import.meta.env.VITE_AD_SLOT_RAIL || import.meta.env.VITE_AD_SLOT_TOP,
  mid: import.meta.env.VITE_AD_SLOT_MID || import.meta.env.VITE_AD_SLOT_TOP,
  inline: import.meta.env.VITE_AD_SLOT_INLINE,
  anchor: import.meta.env.VITE_AD_SLOT_ANCHOR,
}

const VERDICT = {
  hit: { head: '정답이에요!', mark: '🟩' },
  near: { head: '아깝다! 30% 안이에요', mark: '🟨' },
  miss: { head: '땡! 많이 빗나갔어요', mark: '🟥' },
}

function Bold({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) => (part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part))
}

const clock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

// 맞히고 나서 한 줄: 빗나간 만큼 치킨, 맞혔으면 내 시급으로 몇 시간
function feedbackLine(q, value, g, salary) {
  if (g === 'hit') {
    const hours = q.answer / hourlyOf(salary)
    return `연봉 ${salary.label} 원 직장인이 한 푼도 안 쓰고 **${workText(hours)}** 일해야 버는 돈이에요.`
  }
  const diff = Math.abs(value - q.answer)
  const chicken = Math.round(diff / CHICKEN)
  // 같은 서비스의 다른 요금제 값을 골랐으면 어느 요금제인지 알려 준다
  const real = q.options.find((o) => o.value === value)?.real
  const which = real ? ` 고른 ${wonText(value)}은 **${real}** 요금이에요.` : ''
  return `정답은 **${wonText(q.answer)}**.${which} ${value > q.answer ? '비싸게' : '싸게'} 봐서 **${wonText(diff)}** 차이${chicken >= 1 ? `, 치킨 **${chicken.toLocaleString('ko-KR')}마리**만큼 빗나갔어요` : '가 났어요'}.`
}

// 진행 칸: 푼 문제는 채점 색, 지금 문제는 테두리
function Progress({ set, picks, step }) {
  return (
    <ol className="gs-progress" aria-label="오늘 문제 진행">
      {set.map((q, i) => {
        const p = picks[q.id]
        const c = CAT_BY_ID[q.cat]
        return (
          <li key={q.id} className={`gs-progress__dot${p ? ` is-${p[2]}` : ''}${i === step && !p ? ' is-now' : ''}`} title={c.label}>
            <span aria-hidden="true">{c.emoji}</span>
            <span className="sr-only">
              {i + 1}번 {c.label} {p ? (p[2] === 'hit' ? '정답' : p[2] === 'near' ? '근접' : '오답') : '아직'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Question({ q, index, total, pick, salary, onPick, onNext, isLast }) {
  const c = CAT_BY_ID[q.cat]
  const g = pick ? pick[2] : null
  return (
    <section className="kbo-card gs-q" aria-labelledby="gs-q-title">
      <p className="gs-q__cat">
        <span aria-hidden="true">{c.emoji}</span> {c.label} · {index + 1}/{total}
      </p>
      <h2 className="gs-q__title" id="gs-q-title">
        {q.title}
      </h2>
      <p className="gs-q__detail">{q.detail}</p>
      <p className="gs-q__ask">{q.ask}</p>
      <ul className="gs-opts">
        {q.options.map((o) => {
          const chosen = pick && pick[1] === o.value
          const cls = ['gs-opt']
          if (pick && o.correct) cls.push('is-answer')
          if (chosen && !o.correct) cls.push('is-wrong')
          return (
            <li key={o.text}>
              <button type="button" className={cls.join(' ')} disabled={!!pick} aria-pressed={chosen || undefined} onClick={() => onPick(q, o.value)}>
                {o.text}
                {pick && o.correct && <span className="gs-opt__tag">정답</span>}
                {chosen && !o.correct && <span className="gs-opt__tag">내 답</span>}
              </button>
            </li>
          )
        })}
      </ul>
      {pick && (
        <div className={`gs-verdict is-${g}`} role="status">
          <p className="gs-verdict__head">
            <span aria-hidden="true">{VERDICT[g].mark}</span> {VERDICT[g].head}
          </p>
          <p className="gs-verdict__line">
            <Bold text={feedbackLine(q, pick[1], g, salary)} />
          </p>
          <p className="gs-verdict__basis">{q.basis}</p>
          <div className="gs-verdict__row">
            <a className="gs-link" href={q.link}>
              {q.linkLabel} →
            </a>
            <button type="button" className="gs-next" onClick={onNext}>
              {isLast ? '결과 보기' : '다음 문제'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function Result({ no, set, picks, stats, onCopy, copied, left }) {
  const h = stats.history[no]
  const streak = liveStreak(stats, no)
  return (
    <section className="kbo-card gs-result" aria-labelledby="gs-result-title">
      <p className="gs-q__cat">
        제{no}회 · {dateText(no)}
      </p>
      <h2 className="gs-result__title" id="gs-result-title">
        {h ? `${set.length}문제 중 ${h.score}개 맞혔어요` : '오늘 결과'}
      </h2>
      {h && (
        <p className="gs-result__grid" aria-label={`채점 ${h.grid}`}>
          {h.grid}
        </p>
      )}
      <dl className="gs-stats">
        <div>
          <dt>연속</dt>
          <dd>🔥 {streak}일</dd>
        </div>
        <div>
          <dt>최고 연속</dt>
          <dd>{stats.maxStreak}일</dd>
        </div>
        <div>
          <dt>푼 날</dt>
          <dd>{stats.played}일</dd>
        </div>
        <div>
          <dt>만점</dt>
          <dd>{stats.wins}번</dd>
        </div>
      </dl>
      <div className="gs-result__row">
        <button type="button" className="gs-next" onClick={onCopy}>
          {copied ? '복사했어요' : '결과 복사하기'}
        </button>
        <p className="gs-countdown">
          다음 문제까지 <strong>{clock(left)}</strong>
        </p>
      </div>

      <h3 className="gs-sub">오늘의 정답</h3>
      <ul className="gs-review">
        {set.map((q) => {
          const p = picks[q.id]
          const c = CAT_BY_ID[q.cat]
          return (
            <li key={q.id}>
              <span aria-hidden="true">{p ? EMOJI[p[2]] : '⬜'}</span>
              <span className="gs-review__q">
                <b>{q.title}</b> <small>{c.label} · {q.ask.replace(/[은는]?\?$/, '')}</small>
              </span>
              <a href={q.link}>{wonText(q.answer)}</a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Titles({ stats }) {
  return (
    <section className="kbo-card gs-titles" aria-labelledby="gs-titles-title">
      <h2 className="kbo-card__title" id="gs-titles-title">
        내 칭호
      </h2>
      <p className="cr-note">카테고리마다 맞힌 문제 수로 칭호가 올라가요. 기록은 이 브라우저에만 남아요.</p>
      <ul className="gs-titles__list">
        {CATS.map((c) => {
          const s = stats.cats[c.id] || { n: 0, hits: 0 }
          const lv = levelOf(s.hits)
          return (
            <li key={c.id} className={lv.cur ? 'is-on' : ''}>
              <span className="gs-titles__emoji" aria-hidden="true">
                {c.emoji}
              </span>
              <span className="gs-titles__name">{lv.cur ? `${c.title} ${lv.cur.name}` : `${c.title} 칭호 없음`}</span>
              <span className="gs-titles__meta">
                {s.hits}/{s.n} 정답{lv.next ? ` · ${lv.next.name}까지 ${lv.toNext}개` : ' · 최고 단계'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function GuessApp() {
  // 미리 그린 HTML(서버)에는 날짜를 넣지 않는다: 화면이 뜬 뒤 한국 날짜로 오늘 문제를 고른다
  const [no, setNo] = useState(null)
  const [stats, setStats] = useState(null)
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState(false)
  const [left, setLeft] = useState(0)
  const salary = useMemo(() => (stats ? salaryOf(readPay()) : salaryOf()), [stats])

  useEffect(() => {
    setNo(todayNo())
    setStats(readStats())
  }, [])

  const set = useMemo(() => (no ? dailySet(no) : []), [no])
  const picks = useMemo(() => {
    const out = {}
    if (stats?.today?.no === no) for (const p of stats.today.picks) out[p[0]] = p
    return out
  }, [stats, no])
  const answered = set.filter((q) => picks[q.id]).length
  const done = set.length > 0 && answered === set.length

  // 다시 들어오면 안 푼 첫 문제부터
  useEffect(() => {
    if (!set.length) return
    const first = set.findIndex((q) => !picks[q.id])
    setStep(first === -1 ? set.length : first)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set])

  // 다 풀면 연속 기록 저장
  useEffect(() => {
    if (done && stats && !stats.history[no]) {
      const s = finishDay(stats, no, set.length)
      setStats(s)
      track('guess_done', { no, score: s.history[no]?.score })
    }
  }, [done, stats, no, set.length])

  // 다음 문제까지 남은 시간. 0시가 지나면 새 문제로
  useEffect(() => {
    if (!no) return
    const tick = () => {
      setLeft(msToNext())
      if (todayNo() !== no) {
        setNo(todayNo())
        setStats(readStats())
      }
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [no])

  const onPick = (q, value) => {
    setStats((s) => recordPick(s, no, q, value))
    track('guess_answer', { cat: q.cat, grade: grade(q, value) })
  }
  const onNext = () => {
    setStep((i) => i + 1)
    document.getElementById('gs-play')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const url = typeof window === 'undefined' ? 'https://donmeter.com/guess/' : new URL(GUESS, window.location.origin).toString()
  const text = stats && no ? shareText(stats, no, set.length) : ''
  const onCopy = async () => {
    const body = `${text}\n${url}`
    try {
      await navigator.clipboard.writeText(body)
    } catch {
      window.prompt('아래 글을 복사하세요.', body)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    track('share', { method: 'copy_grid', content_type: 'guess' })
  }

  const q = set[step]
  return (
    <div className="page">
      <header className="masthead">
        <a className="brand" href="/">
          <BrandMark />
          돈미터
        </a>
        <nav className="topnav" aria-label="주요 메뉴">
          <SiteMenu current={GUESS} />
          <button type="button" className="theme-pick__toggle" data-theme-toggle aria-expanded="false" aria-controls="theme-menu" aria-label="화면 색 바꾸기">
            <span className="theme-pick__dot" aria-hidden="true" />
            테마
          </button>
        </nav>
      </header>

      <AdRails slot={SLOTS.rail} />

      <main className="main gs-main">
        <section className="hero gs-hero">
          <div className="hero__text">
            <p className="hero__kicker">매일 0시에 새 문제</p>
            <h1 className="hero__title">이거 얼마게?</h1>
            <p className="hero__lede">아파트, 중고차, 야구 연봉, 골프 상금, 구독료. 하루 5문제, 보기 4개 중 진짜 가격을 골라 보세요. 매일 풀면 연속 기록과 칭호가 쌓여요.</p>
          </div>
          <HeroArt kind="home" />
        </section>

        <div className="gs-play" id="gs-play" aria-live="polite">
          {!no || !stats ? (
            <section className="kbo-card gs-q">
              <p className="gs-q__cat">오늘의 문제</p>
              <h2 className="gs-q__title">문제를 불러오고 있어요</h2>
              <p className="gs-q__detail">{CATS.map((c) => `${c.emoji} ${c.label}`).join(' · ')}</p>
            </section>
          ) : (
            <>
              <div className="gs-bar">
                <p className="gs-bar__no">
                  제{no}회 <span>{dateText(no)}</span>
                </p>
                <Progress set={set} picks={picks} step={step} />
                <p className="gs-bar__streak">{liveStreak(stats, no) ? `🔥 ${liveStreak(stats, no)}일 연속` : '🔥 오늘 다 풀면 1일째'}</p>
              </div>
              {step < set.length && q ? (
                <Question q={q} index={step} total={set.length} pick={picks[q.id]} salary={salary} onPick={onPick} onNext={onNext} isLast={step === set.length - 1} />
              ) : (
                <Result no={no} set={set} picks={picks} stats={stats} onCopy={onCopy} copied={copied} left={left} />
              )}
              {done && <Titles stats={stats} />}
            </>
          )}
        </div>

        {done && <ShareBar url={url} text={text || '이거 얼마게? 오늘의 가격 맞히기 | 돈미터'} sub="링크를 받은 사람도 오늘 같은 문제를 풀 수 있어요. 정답은 공유되지 않아요." />}

        <AdSlot variant="inline" slot={SLOTS.inline} />

        <GuessGuide ad={<AdSlot variant="mid" slot={SLOTS.mid} />} levels={LEVELS} />
      </main>

      <footer className="footer">
        <ul className="footer__links">
          <FooterLinks />
        </ul>
        <SocialLinks />
        <p>문제의 가격은 돈미터 계산기가 공공데이터와 언론 보도에서 옮겨 정리한 자료예요. 정답은 그 자료 기준이고, 실제 거래가와 요금은 시점과 조건에 따라 달라요. 상품이나 보상은 없어요.</p>
      </footer>
      <FloatingSwitch current={GUESS} hidden={!done} />
      <AdSlot variant="anchor" slot={SLOTS.anchor} />
    </div>
  )
}
