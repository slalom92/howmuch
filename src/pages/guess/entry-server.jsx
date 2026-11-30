// 이거 얼마게? 첫 화면을 HTML로 미리 그리기 위한 진입점 (scripts/prerender-home.mjs 가 빌드 뒤에 쓴다)
// 문제는 화면이 뜬 뒤 한국 날짜로 고르므로, 미리 그린 HTML에는 설명과 안내만 들어간다
import { renderToStaticMarkup } from 'react-dom/server'
import GuessApp from './GuessApp.jsx'

export function render() {
  return renderToStaticMarkup(<GuessApp />)
}
