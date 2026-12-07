import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import NjobApp from './NjobApp.jsx'
import { loadAdSenseScript } from '../../components/AdSlot.jsx'
import '../../styles.css'
import '../kbo/kbo.css'
import '../apt/apt.css'
import './njob.css'
import '../../design.css'
import '../../design.js'

loadAdSenseScript()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NjobApp />
  </StrictMode>,
)
