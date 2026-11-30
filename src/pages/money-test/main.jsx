import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import MoneyTestApp from './MoneyTestApp.jsx'
import { loadAdSenseScript } from '../../components/AdSlot.jsx'
import '../../styles.css'
import '../kbo/kbo.css'
import '../guess/guess.css'
import './money-test.css'
import '../../design.css'
import '../../design.js'

loadAdSenseScript()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MoneyTestApp />
  </StrictMode>,
)
