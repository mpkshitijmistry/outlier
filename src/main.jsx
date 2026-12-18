import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import Hero from './pages/Hero.jsx'
import Capabilities from './sections/Capabilities.jsx'
import Investigations from './sections/Investigations.jsx'
import Closing from './sections/Closing.jsx'

// Give native scroll restoration the full document height before load.
const root = createRoot(document.getElementById('root'))
flushSync(() => {
  root.render(
    <StrictMode>
      <Hero />
      <Capabilities />
      <Investigations />
      <Closing />
    </StrictMode>,
  )
})
