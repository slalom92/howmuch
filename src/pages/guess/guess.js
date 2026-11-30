// "이거 얼마게?" 하루 문제 고르기, 보기 만들기, 채점, 기록 (계산만, 화면은 GuessApp.jsx)
//
// - 하루는 한국 시간 0시에 바뀐다. 같은 날에는 누구나 같은 문제·같은 보기를 받는다(날짜로 굴리는 주사위).
// - 카테고리마다 문제 목록을 한 번 섞어 두고 하루에 하나씩 차례로 낸다. 목록을 다 돌면 처음부터.
// - 보기는 정답 1개 + 오답 3개. 구독료는 같은 서비스의 다른 요금제 실제 값을 먼저 쓰고, 모자라면 정답의 0.5~2배 사이에서 만든다. 모두 같은 반올림(wonText)으로 보여 줘서 정답만 튀지 않게 한다.
// - 기록은 이 브라우저(localStorage)에만 둔다. 로그인·서버 저장 없음.
import { POOL, CATS } from './pool.js'
import { wonText } from '../../lib/sting.js'

export const CHICKEN = 23000 // BBQ 황금올리브 (다른 계산기와 같은 값)
const DAY_MS = 86400000
const KST = 9 * 3600000
// 제1회 = 2026년 11월 30일 (한국 시간)
const EPOCH = Date.UTC(2026, 10, 30) / DAY_MS

// 한국 시간 기준 오늘이 몇 회인지
export const todayNo = (now = Date.now()) => Math.floor((now + KST) / DAY_MS) - EPOCH + 1
export const dateOfNo = (no) => new Date((EPOCH + no - 1) * DAY_MS) // UTC 자정 = 그날 한국 날짜
export const dateText = (no) => {
  const d = dateOfNo(no)
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`
}
// 다음 한국 시간 0시까지 남은 밀리초
export const msToNext = (now = Date.now()) => DAY_MS - ((now + KST) % DAY_MS)

// ---------- 날짜로 굴리는 주사위 ----------
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffled(list, seed) {
  const r = rng(seed)
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 카테고리별 섞인 순서 (문제 id 로 정렬한 뒤 섞어서, 자료 순서가 바뀌어도 결과가 같다)
const ORDER = Object.fromEntries(
  Object.entries(POOL).map(([cat, list]) => [cat, shuffled([...list].sort((a, b) => (a.id < b.id ? -1 : 1)), hash(`order:${cat}`))]),
)

// ---------- 보기 ----------
// 원래 값처럼 보이게 다듬기: 정답과 같은 자리에서 반올림한다 (정답이 5억 6,000만 원이면 오답도 1,000만 원 단위).
// 9,900원처럼 끝나는 요금이면 오답도 같은 꼴로 만든다
function unitOf(answer) {
  let u = 1
  while (answer % (u * 10) === 0 && u * 10 <= answer / 10) u *= 10
  return Math.max(u, answer < 100000 ? 100 : 10000)
}
function tidy(v, answer) {
  if (answer < 100000 && answer % 1000 === 900) return Math.max(900, Math.round(v / 1000) * 1000 - 100)
  if (answer < 100000 && answer % 100 === 90) return Math.max(90, Math.round(v / 100) * 100 - 10)
  const u = unitOf(answer)
  return Math.max(u, Math.round(v / u) * u)
}

const LOW = [0.5, 0.6, 0.7, 0.8, 0.87]
const HIGH = [1.15, 1.25, 1.4, 1.6, 1.8, 2.0]

export function optionsFor(q, no) {
  const r = rng(hash(`opts:${no}:${q.id}`))
  // 정답보다 싼 보기를 0~3개 (정답 자리가 매번 달라지게)
  const below = Math.floor(r() * 4)
  const pickFrom = (arr, n) => shuffled(arr, Math.floor(r() * 2 ** 31)).slice(0, n)
  const ratios = [...pickFrom(LOW, below), ...pickFrom(HIGH, 3 - below)]
  const seen = new Set([wonText(q.answer)])
  const opts = [{ value: q.answer, text: wonText(q.answer), correct: true }]
  // 같은 서비스의 다른 요금제처럼 실제로 있는 값이 있으면 먼저 쓴다 (정답의 0.3~3배 안만)
  for (const sib of shuffled(q.siblings || [], hash(`sib:${no}:${q.id}`))) {
    if (opts.length >= 4) break
    const v = sib.value
    const text = wonText(v)
    if (seen.has(text) || v < q.answer * 0.3 || v > q.answer * 3) continue
    seen.add(text)
    opts.push({ value: v, text, correct: false, real: sib.label })
  }
  const spare = [...LOW, ...HIGH].filter((x) => !ratios.includes(x))
  for (const ratio of [...ratios, ...spare]) {
    if (opts.length >= 4) break
    // 딱 절반·딱 두 배처럼 보이지 않게 ±4% 흔든다
    const v = tidy(q.answer * ratio * (0.96 + r() * 0.08), q.answer)
    const text = wonText(v)
    if (seen.has(text)) continue
    seen.add(text)
    opts.push({ value: v, text, correct: false })
  }
  return opts.sort((a, b) => a.value - b.value)
}

// 오늘(no회)의 문제 5개
export function dailySet(no) {
  return CATS.map((c) => {
    const list = ORDER[c.id]
    if (!list?.length) return null
    const q = list[(((no - 1) % list.length) + list.length) % list.length]
    return { ...q, options: optionsFor(q, no) }
  }).filter(Boolean)
}

// ---------- 채점 ----------
// 정답 🟩, 30% 안으로 빗나감 🟨, 그보다 멀면 🟥
export function grade(q, value) {
  if (value === q.answer) return 'hit'
  return Math.abs(value / q.answer - 1) <= 0.3 ? 'near' : 'miss'
}
export const EMOJI = { hit: '🟩', near: '🟨', miss: '🟥' }

// ---------- 칭호 ----------
// 카테고리마다 맞힌 수로 단계가 오른다
export const LEVELS = [
  { at: 1, name: '새내기' },
  { at: 5, name: '감별사' },
  { at: 15, name: '고수' },
  { at: 40, name: '고인물' },
]
export function levelOf(hits) {
  let cur = null
  for (const l of LEVELS) if (hits >= l.at) cur = l
  const next = LEVELS.find((l) => hits < l.at) || null
  return { cur, next, toNext: next ? next.at - hits : 0 }
}

// ---------- 기록 (localStorage) ----------
const KEY = 'donmeter:guess'
const EMPTY = { v: 1, today: null, history: {}, streak: 0, maxStreak: 0, lastNo: 0, played: 0, wins: 0, cats: {} }

export function readStats() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null')
    return s && s.v === 1 ? { ...EMPTY, ...s } : { ...EMPTY }
  } catch {
    return { ...EMPTY }
  }
}
function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* 저장이 막힌 브라우저면 이번 화면에서만 기억한다 */
  }
}

// 문제 하나 답하기: today.picks 에 [문제 id, 고른 값, 채점] 을 더한다
export function recordPick(stats, no, q, value) {
  const s = { ...stats, cats: { ...stats.cats } }
  const today = s.today && s.today.no === no ? { ...s.today, picks: [...s.today.picks] } : { no, picks: [] }
  if (today.picks.some((p) => p[0] === q.id)) return stats
  const g = grade(q, value)
  today.picks.push([q.id, value, g])
  s.today = today
  const c = s.cats[q.cat] || { n: 0, hits: 0 }
  s.cats[q.cat] = { n: c.n + 1, hits: c.hits + (g === 'hit' ? 1 : 0) }
  save(s)
  return s
}

// 오늘 문제를 다 풀었을 때 한 번: 연속 기록과 회차 기록
export function finishDay(stats, no, total) {
  if (stats.history[no] || !stats.today || stats.today.no !== no || stats.today.picks.length < total) return stats
  const grid = stats.today.picks.map((p) => p[2])
  const score = grid.filter((g) => g === 'hit').length
  const streak = stats.lastNo === no - 1 ? stats.streak + 1 : 1
  const history = { ...stats.history, [no]: { score, grid: grid.map((g) => EMOJI[g]).join('') } }
  // 오래된 회차는 60개까지만
  const keys = Object.keys(history).map(Number).sort((a, b) => b - a)
  for (const k of keys.slice(60)) delete history[k]
  const s = {
    ...stats,
    history,
    streak,
    maxStreak: Math.max(stats.maxStreak, streak),
    lastNo: no,
    played: stats.played + 1,
    wins: stats.wins + (score === total ? 1 : 0),
  }
  save(s)
  return s
}

// 오늘 연속 기록이 끊겼는지 (어제 안 풀었으면 0으로 보인다)
export const liveStreak = (stats, no) => (stats.lastNo === no || stats.lastNo === no - 1 ? stats.streak : 0)

// 공유 글: "이거 얼마게? 제3회 🟩🟨🟩🟥🟩 4/5 🔥3일 연속"
export function shareText(stats, no, total) {
  const h = stats.history[no]
  if (!h) return ''
  const streak = liveStreak(stats, no)
  return `이거 얼마게? 제${no}회 ${h.grid} ${h.score}/${total}${streak > 1 ? ` 🔥${streak}일 연속` : ''}`
}
