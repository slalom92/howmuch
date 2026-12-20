import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics.js'
import { YOUTUBER, WEDDING_GIFT, KBO, KLPGA, APT, JONBER, SURVIVE, COMMUTE, CAR, SUBSCRIPTION, GUESS, MONEY_TEST, NJOB, HOT } from '../lib/menu.js'
import { CreatorIncomeIcon, GiftEnvelopeIcon, BaseballIcon, GolfIcon, HouseIcon, ClockIcon, CalendarIcon, SubwayIcon, CarIcon, SubscriptionIcon, GuessIcon, MoneyTestIcon, NjobIcon, HotIcon } from './FloatingLink.jsx'

// 돈미터 콘텐츠(이거 얼마게?, 돈 성향 테스트, 유튜버 수익, 축의금, 야구선수 연봉, 골프선수 상금, 연봉 모아 집 사기, 월급 분당 계산기, 존버 계산기, 직주근접 계산기, 자차 계산기, 월 구독료 계산기, 프로N잡러 계산기)를 오가는 떠 있는 버튼 (오른쪽 아래, 하단 고정 광고 위)
// 누르면 위로 목록이 펼쳐진다. 모양은 FloatingLink(.float-link)를 그대로 쓰고, 목록만 .float-switch__menu 로 더한다.
// 아래로 스크롤하는 동안은 아이콘만 남기고 접어 본문을 덜 가린다.
//
// 정책 메모: 광고 위에 겹치거나 광고처럼 보이면 안 되므로 --anchor-h 만큼 띄우고 "광고" 표시를 하지 않는다.

// badge: 'HOT' 은 직접 적는다. since(공개일, 한국 날짜)가 있으면 공개일 포함 7일 동안 NEW 를 붙인다 (홈 화면 아이콘과 같은 기준)
export const APPS = [
  // 애드센스 심사 기간에는 핫이슈 계산기를 뺀다
  // { href: HOT, title: '핫이슈 계산기', short: '핫이슈', sub: '뉴스 속 큰돈, 내 월급으로 몇 달', Icon: HotIcon, since: '2026-12-07' },
  { href: NJOB, title: '프로N잡러 계산기', short: 'N잡', sub: '부업으로 한 달·1년에 얼마', Icon: NjobIcon, since: '2026-12-07' },
  { href: GUESS, title: '이거 얼마게?', short: '얼마게', sub: '오늘의 가격 맞히기 퀴즈', Icon: GuessIcon, since: '2026-11-30' },
  { href: MONEY_TEST, title: '돈 성향 테스트', short: '돈 성향', sub: '나는 어떤 돈 유형일까', Icon: MoneyTestIcon, since: '2026-11-30' },
  { href: YOUTUBER, title: '유튜버 수익 보기', short: '유튜버', sub: '한 달 광고 수익 계산', Icon: CreatorIncomeIcon, badge: 'HOT' },
  { href: WEDDING_GIFT, title: '축의금 얼마?', short: '축의금', sub: '관계별 적정 금액 계산', Icon: GiftEnvelopeIcon, badge: 'HOT' },
  { href: KBO, title: '야구선수 연봉 보기', short: '야구 연봉', sub: '1경기, 안타 하나에 얼마', Icon: BaseballIcon },
  { href: KLPGA, title: '골프선수 상금 보기', short: '골프 상금', sub: '시즌 상금, 하루에 얼마', Icon: GolfIcon },
  { href: APT, title: '연봉 모아 집 사기', short: '집 사기', sub: '몇 년 모으면 이 아파트', Icon: HouseIcon, badge: 'HOT' },
  { href: JONBER, title: '월급 분당 계산기', short: '분당', sub: '이거 사려면 몇 시간 일할까', Icon: ClockIcon, since: '2026-11-10' },
  { href: SURVIVE, title: '존버 계산기', short: '존버', sub: '내 월급은 며칠 버틸까', Icon: CalendarIcon, since: '2026-11-10' },
  { href: COMMUTE, title: '직주근접 계산기', short: '직주근접', sub: '회사 역 근처 전월세와 출퇴근', Icon: SubwayIcon, since: '2026-11-11' },
  { href: CAR, title: '자차 계산기', short: '자차', sub: '내 연봉에 맞는 차일까', Icon: CarIcon, since: '2026-11-12' },
  { href: SUBSCRIPTION, title: '월 구독료 계산기', short: '구독료', sub: '구독료는 월급의 몇 %일까', Icon: SubscriptionIcon, since: '2026-11-25' },
]

const DAY = 864e5
const KST = 9 * 36e5
const kstDay = (ms) => Math.floor((ms + KST) / DAY)
const NEW_DAYS = 7
function isNew(since, today) {
  if (!since || today == null) return false
  const d = today - kstDay(Date.parse(`${since}T00:00:00+09:00`))
  return d >= 0 && d < NEW_DAYS
}

function Chevron({ open }) {
  return (
    <svg className={`float-switch__chev${open ? ' is-open' : ''}`} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3.5 10L8 5.5l4.5 4.5" />
    </svg>
  )
}

// current: 지금 보고 있는 콘텐츠의 주소, hidden: 잠시 숨길 때 (예: 결과 요약 바가 떠 있는 동안)
export default function FloatingSwitch({ current, hidden = false }) {
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const btnRef = useRef(null)
  const others = APPS.filter((a) => a.href !== current)
  // NEW 는 오늘 날짜로 정하므로, 미리 만든 HTML 과 어긋나지 않게 화면에 붙은 뒤에 계산한다
  const [today, setToday] = useState(null)
  useEffect(() => setToday(kstDay(Date.now())), [])

  // 아래로 내리면 접고, 위로 올리거나 맨 위 근처면 펼친다 (목록이 열려 있으면 그대로 둔다)
  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        if (y < 120 || y < last - 4) setCompact(false)
        else if (y > last + 4) setCompact(true)
        last = y
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // 바깥을 누르거나 Esc 를 누르면 닫는다
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // 목록이 화면보다 길어 안에서 스크롤될 때, 열면 "지금 보는 중" 항목이 보이게 맞춘다
  const menuRef = useRef(null)
  useEffect(() => {
    if (!open || !menuRef.current) return
    const here = menuRef.current.querySelector('.float-switch__item.is-here')
    if (here) here.scrollIntoView({ block: 'nearest' })
  }, [open])

  // 숨겨질 때는 목록도 닫는다
  useEffect(() => {
    if (hidden) setOpen(false)
  }, [hidden])

  const toggle = () => {
    setOpen((v) => {
      if (!v) track('floating_switch_open', { from: current })
      return !v
    })
  }

  const cls = ['float-switch', compact && !open ? 'is-compact' : '', hidden ? 'is-hidden' : '', open ? 'is-open' : ''].filter(Boolean).join(' ')

  return (
    <div className={cls} ref={rootRef} aria-hidden={hidden || undefined}>
      <nav id="float-switch-menu" ref={menuRef} className="float-switch__menu" aria-label="돈미터 계산기" hidden={!open}>
        <p className="float-switch__head">돈미터의 다른 계산기</p>
        <ul>
          {APPS.map(({ href, title, sub, Icon, badge: hot, since }) => {
            const here = href === current
            const badge = hot || (isNew(since, today) ? 'NEW' : null)
            return (
              <li key={href}>
                <a
                  href={href}
                  className={`float-switch__item${here ? ' is-here' : ''}`}
                  aria-current={here ? 'page' : undefined}
                  tabIndex={open ? undefined : -1}
                  onClick={(e) => {
                    if (here) {
                      e.preventDefault()
                      setOpen(false)
                      return
                    }
                    track('floating_link', { link_url: href, from: current })
                  }}
                >
                  <span className="float-link__icon">
                    <Icon />
                  </span>
                  <span className="float-switch__text">
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </span>
                  {here ? (
                    <span className="float-switch__tag">지금 보는 중</span>
                  ) : (
                    badge && <span className={`float-switch__tag float-switch__tag--${badge === 'HOT' ? 'hot' : 'new'}`}>{badge}</span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <button
        type="button"
        ref={btnRef}
        className="float-link float-switch__btn"
        aria-expanded={open}
        aria-controls="float-switch-menu"
        aria-label={`다른 계산기 보기: ${others.map((a) => a.title).join(', ')}`}
        tabIndex={hidden ? -1 : undefined}
        onClick={toggle}
      >
        <span className="float-switch__icons" aria-hidden="true" style={{ '--n': Math.max(others.length, 2) }}>
          {others.map(({ href, Icon }) => (
            <span key={href} className="float-link__icon">
              <Icon />
            </span>
          ))}
        </span>
        <span className="float-link__text" aria-hidden="true">
          <strong>다른 계산기</strong>
          <span>{others.map((a) => a.short).join(', ')}</span>
        </span>
        <Chevron open={open} />
      </button>
    </div>
  )
}
