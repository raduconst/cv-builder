import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { LandingPage } from './landing/LandingPage.tsx'

const root = createRoot(document.getElementById('root')!)
const pathname = window.location.pathname

// The editor imports the PDF libraries, so load that module only on this screen.
if (pathname === '/builder' || pathname === '/builder/') {
  void import('./App.tsx')
    .then(({ default: App }) => {
      root.render(
        <StrictMode>
          <App />
        </StrictMode>,
      )
    })
    .catch((error: unknown) => {
      console.error('Editor failed to load', { error })
    })
} else {
  root.render(
    <StrictMode>
      <LandingPage />
    </StrictMode>,
  )
}
