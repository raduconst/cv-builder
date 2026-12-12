export function TopBar() {
  return (
    <header className="landing-header">
      <div className="landing-inset landing-header-bar">
        <a className="landing-brand" href="#overview">
          <span className="landing-mark" aria-hidden="true">
            B
          </span>
          CV Builder
        </a>
        <nav className="landing-nav" aria-label="On this page">
          <ul className="landing-nav-list">
            <li>
              <a href="#overview">Overview</a>
            </li>
            <li>
              <a href="#features">Features</a>
            </li>
            <li>
              <a href="#get-started">Get started</a>
            </li>
          </ul>
        </nav>
        <a className="landing-button landing-button-solid" href="/builder">
          Open builder
        </a>
      </div>
    </header>
  )
}
