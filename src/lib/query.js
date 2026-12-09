// 채널 이름 검색어 다듬기 (브라우저 src/lib/youtube.js 와 서버 api/search.js 가 같이 쓴다)
//
// YouTube 이름 검색(search.list)은 한 번에 100단위라 비싸다. "침착맨", "침착맨 수익", "침착맨  유튜브"가
// 모두 다른 검색으로 취급되면 CDN 캐시를 따로 쓰고 YouTube 호출도 따로 나간다.
// 그래서 브라우저가 서버에 보내기 전에 같은 모양으로 맞추고, 서버도 한 번 더 맞춘다.

// 검색어 뒤에 흔히 붙는 말 ("침착맨 수익", "쯔양 유튜브 월수입")
const TAIL_WORDS = /(\s+(유튜브|유튜버|채널|수익|월수입|수입|연봉|월급|한달|한 달|얼마|버는 ?돈))+\s*$/

export function cleanQuery(q) {
  const s = String(q || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
  const t = s.replace(TAIL_WORDS, '').trim()
  return t.length >= 1 ? t : s
}
