function Arrow() {
  return (
    <svg className="landing-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2.5 8h11M9 3.5 13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Closing() {
  return (
    <section id="get-started" className="landing-close">
      <div className="landing-inset">
        <div className="landing-panel">
          <h2>Your next role starts with a better CV.</h2>
          <p className="landing-panel-lead">
            It takes about ten minutes. Start now; your progress is saved
            automatically.
          </p>
          <a className="landing-button landing-button-light" href="/builder">
            Build my CV
            <Arrow />
          </a>
        </div>
        <footer className="landing-footer">
          <a className="landing-brand" href="#overview">
            <span className="landing-mark" aria-hidden="true">
              B
            </span>
            CV Builder
          </a>
          <p className="landing-legal">© 2025 CV Builder. All rights reserved.</p>
        </footer>
      </div>
    </section>
  )
}
