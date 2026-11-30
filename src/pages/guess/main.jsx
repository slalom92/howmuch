import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GuessApp from './GuessApp.jsx'
import { loadAdSenseScript } from '../../components/AdSlot.jsx'
import '../../styles.css'
import '../kbo/kbo.css'
import '../apt/apt.css'
import '../car/car.css'
import './guess.css'
import '../../design.css'
import '../../design.js'

loadAdSenseScript()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GuessApp />
  </StrictMode>,
)
