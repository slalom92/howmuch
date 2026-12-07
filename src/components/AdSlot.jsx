import { useEffect, useRef, useState } from 'react'

// 광고 영역.
// VITE_ADSENSE_CLIENT(ca-pub-…)가 설정되면 애드센스 광고 단위를 넣고,
// 없으면 크기를 확인할 수 있는 자리표시만 보여준다.
//
// - 넓은 PC 화면(WIDE_QUERY): 본문 좌우에 세로 배너(rail, 160×600)를 고정해 둔다.
// - 그보다 좁은 화면(모바일·태블릿·작은 PC): 좌우 배너 대신 본문 중간 광고(mid, 300×250)를 넣는다.
// - 하단 고정 광고(anchor)와 결과 아래 광고(inline)는 화면 크기와 상관없이 그대로.
// - 고정 크기 위치는 고정 크기 광고 단위로 넣는다.
//   반응형(auto)으로 넣으면 모바일에서 300px 넘게 커져 본문을 가린다.
// - 광고가 채워지기 전(pending)에는 높이 0으로 접어 두고("광고" 글자·빈 상자가 보이지 않게), 채워지면 펼친다.
//   채워지지 않으면(unfilled) 영역 전체를 없앤다.
// - 하단 고정 광고의 실제 높이만큼 본문 아래 여백(--anchor-h)을 잡아 내용을 가리지 않게 한다.
//
// 정책 메모: 광고 클릭을 유도하는 문구나, 버튼·입력창 바로 옆 배치는 애드센스 정책 위반이 될 수 있다.
//
// 쿠팡 파트너스: public/partners.js 에 배너 id가 있으면(window.__partners) 애드센스 대신 쿠팡 다이나믹 배너를 넣는다.
// - 좌우 배너(rail), 본문 중간(mid), 결과 아래(inline)만. 하단 고정 광고(anchor)는 쿠팡일 때 넣지 않는다.
// - 헤더 바로 아래(AdRails 자리)에 대가성 문구를 한 줄 둔다 (공정위 지침: 게시물 첫 부분).
// - 배너마다 "광고 · 쿠팡 파트너스" 표시를 붙인다.

const RAW_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT || '').trim()
// 'ca-pub-' 없이 숫자만 넣어도 동작하도록 보정
const CLIENT = RAW_CLIENT ? `ca-pub-${RAW_CLIENT.replace(/^(ca-)?pub-/, '')}` : ''

const DESKTOP_QUERY = '(min-width: 760px)'
// 좌우 배너를 놓을 수 있는 화면: 본문(760) + 양쪽 배너(160+24)가 들어가고, 높이는 배너(약 620) + 하단 고정 광고(약 100)가 겹치지 않을 만큼.
// 1444px보다 좁으면 오른쪽 배너가 오른쪽 아래 바로가기 버튼(.float-switch)과 같은 세로줄에 놓이므로 높이를 더 요구한다.
// (styles.css 의 .ad--rail top 계산과 짝)
export const WIDE_QUERY = '(min-width: 1444px) and (min-height: 760px), (min-width: 1300px) and (min-height: 820px)'
const FIXED_SIZES = {
  top: { mobile: [320, 100], desktop: [728, 90] },
  mid: { mobile: [300, 250], desktop: [300, 250] },
  rail: { mobile: [160, 600], desktop: [160, 600] },
  anchor: { mobile: [320, 50], desktop: [728, 90] },
}
const PLACEHOLDER = { top: '상단 배너', mid: '본문 중간 광고', rail: '좌우 배너', anchor: '하단 고정 광고' }

function useMedia(query) {
  // 서버에서 미리 그릴 때는 window 가 없으니 좁은 화면으로 친다 (화면이 뜬 뒤 effect 가 바로 맞춘다)
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const change = () => setOn(mq.matches)
    change()
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [query])
  return on
}

const useIsDesktop = () => useMedia(DESKTOP_QUERY)

// 쿠팡 파트너스 설정 (public/partners.js). 없으면 null
function partners() {
  return (typeof window !== 'undefined' && window.__partners) || null
}

// 서버에서 미리 그릴 때(홈 화면 HTML 미리 채우기)는 광고 자리를 만들지 않는다
export default function AdSlot(props) {
  if (typeof window === 'undefined') return null
  return <AdGate {...props} />
}

// 좌우 배너는 넓은 화면에서만, 본문 중간 광고는 그 밖의 화면에서만 요청한다 (안 보이는 광고는 아예 만들지 않음)
function AdGate(props) {
  const wide = useMedia(WIDE_QUERY)
  if (props.variant === 'rail' && !wide) return null
  if (props.variant === 'mid' && wide) return null
  const cp = partners()
  if (cp) {
    if (props.variant === 'anchor' || props.variant === 'top') return null
    // 심사 기간(partners.js RAILS_ONLY): 좌우 세로 배너만 남기고 본문 안 배너는 넣지 않는다
    if (cp.railsOnly && props.variant !== 'rail') return null
    return <PartnersSlot cp={cp} {...props} />
  }
  return <AdSlotInner {...props} />
}

// PC 좌우 세로 배너 한 쌍. 페이지마다 한 번, 헤더 아래에 둔다.
// 쿠팡 파트너스일 때는 이 자리(헤더 바로 아래)에 대가성 문구도 함께 둔다.
export function AdRails({ slot }) {
  const cp = typeof window === 'undefined' ? null : partners()
  const wide = useMedia(WIDE_QUERY)
  // 좌우 배너만 쓰는 동안(railsOnly)은 배너가 보이는 넓은 화면에서만 대가성 문구를 둔다
  const showNote = cp && (!cp.railsOnly || wide)
  return (
    <>
      {showNote && <p className="partners-note">{cp.note}</p>}
      <AdSlot variant="rail" side="left" slot={slot} />
      <AdSlot variant="rail" side="right" slot={slot} />
    </>
  )
}

// 쿠팡 다이나믹 배너. 좌우 배너는 160×600, 본문 중간은 300×250, 결과 아래는 자리 폭에 맞춘 가로형.
function PartnersSlot({ cp, variant, side }) {
  const boxRef = useRef(null)
  const [width, setWidth] = useState(0)
  const flexible = variant !== 'rail' && variant !== 'mid'

  useEffect(() => {
    if (!flexible || !boxRef.current) return
    const el = boxRef.current
    const apply = () => setWidth(Math.floor(el.clientWidth / 10) * 10)
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => ro.disconnect()
  }, [flexible])

  let size = null
  if (variant === 'rail') size = [160, 600]
  else if (variant === 'mid') size = [300, 250]
  else if (width) size = cp.wideSize(width)

  return (
    <aside ref={boxRef} className={`ad ad--${variant} ad--cp${side ? ` ad--${side}` : ''}`} data-state="partners" aria-label="광고">
      <span className="ad__label">광고 · 쿠팡 파트너스</span>
      {size && (
        <iframe
          key={size.join('x')}
          className="ad__frame"
          src={cp.src(size[0], size[1], variant === 'rail' ? `rail-${side}` : variant)}
          width={size[0]}
          height={size[1]}
          title="쿠팡 추천 상품"
          frameBorder="0"
          scrolling="no"
          referrerPolicy="unsafe-url"
          loading={variant === 'rail' ? undefined : 'lazy'}
        />
      )}
    </aside>
  )
}

function AdSlotInner({ slot, variant, side, label = '광고' }) {
  const asideRef = useRef(null)
  const insRef = useRef(null)
  const [state, setState] = useState('pending') // pending | filled | unfilled
  const desktop = useIsDesktop()
  const live = Boolean(CLIENT && slot)

  const fixed = FIXED_SIZES[variant]
  const [w, h] = fixed ? fixed[desktop ? 'desktop' : 'mobile'] : [0, 0]
  // 화면 크기가 바뀌면 광고 단위를 새로 만든다 (고정 크기 단위는 한 번 그려지면 크기가 안 바뀜)
  const unitKey = fixed ? `${variant}-${side || ''}-${w}x${h}` : variant

  // 광고 요청 + 채움 여부 감시
  useEffect(() => {
    if (!live || !insRef.current) return
    const ins = insRef.current
    setState('pending')
    // 같은 ins에 두 번 push하면 애드센스 오류가 난다 (개발 모드 StrictMode 이중 실행 대비)
    if (!ins.dataset.pushed) {
      ins.dataset.pushed = '1'
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch {
        /* 광고 차단기 등 */
      }
    }
    // 처리가 끝났는데(data-adsbygoogle-status="done") 채움 여부 표시가 없고 광고 iframe도 없으면 빈 자리로 본다.
    // 승인 전이거나 광고가 없을 때 빈 상자나 "광고" 글자만 남지 않게 하려는 것.
    let timer = 0
    const read = () => {
      const s = ins.getAttribute('data-ad-status')
      if (s === 'filled' || s === 'unfilled') {
        clearTimeout(timer)
        setState(s)
        return
      }
      if (ins.getAttribute('data-adsbygoogle-status') === 'done' && !timer) {
        timer = setTimeout(() => {
          if (!ins.getAttribute('data-ad-status') && !ins.querySelector('iframe')) setState('unfilled')
        }, 3000)
      }
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(ins, { attributes: true, attributeFilter: ['data-ad-status', 'data-adsbygoogle-status'] })
    return () => {
      mo.disconnect()
      clearTimeout(timer)
    }
  }, [live, unitKey])

  const hidden = live && state === 'unfilled'

  // 하단 고정 광고: 실제 높이만큼 본문 아래 여백 확보
  useEffect(() => {
    if (variant !== 'anchor') return
    const root = document.documentElement
    const el = asideRef.current
    if (!el || hidden) {
      root.style.setProperty('--anchor-h', '0px')
      return
    }
    const apply = () => root.style.setProperty('--anchor-h', `${Math.ceil(el.getBoundingClientRect().height)}px`)
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.setProperty('--anchor-h', '0px')
    }
  }, [variant, hidden])

  if (hidden) return null

  return (
    <aside ref={asideRef} className={`ad ad--${variant}${side ? ` ad--${side}` : ''}`} data-state={live ? state : 'placeholder'} aria-label={label}>
      <span className="ad__label">{label}</span>
      {live ? (
        fixed ? (
          <ins
            key={unitKey}
            ref={insRef}
            className="adsbygoogle ad__unit"
            style={{ display: 'inline-block', width: w, height: h }}
            data-ad-client={CLIENT}
            data-ad-slot={slot}
          />
        ) : (
          <ins
            ref={insRef}
            className="adsbygoogle ad__unit"
            style={{ display: 'block' }}
            data-ad-client={CLIENT}
            data-ad-slot={slot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        )
      ) : (
        <div className="ad__placeholder" style={fixed ? { width: w, height: h } : undefined}>
          {fixed ? `${PLACEHOLDER[variant]} ${w}×${h}` : '본문 광고 반응형'}
        </div>
      )}
    </aside>
  )
}

export function loadAdSenseScript() {
  // index.html에 직접 넣은 스크립트가 있으면 다시 넣지 않는다
  if (!CLIENT || document.querySelector('script[src*="adsbygoogle.js"]')) return
  const s = document.createElement('script')
  s.async = true
  s.crossOrigin = 'anonymous'
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`
  document.head.appendChild(s)
}
