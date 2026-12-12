import './landing.css'
import { Closing } from './Closing.tsx'
import { Features } from './Features.tsx'
import { Hero } from './Hero.tsx'
import { TopBar } from './TopBar.tsx'

export function LandingPage() {
  return (
    <div className="landing">
      <TopBar />
      <main>
        <Hero />
        <Features />
        <Closing />
      </main>
    </div>
  )
}
