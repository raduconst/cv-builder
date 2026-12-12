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

export function Hero() {
  return (
    <section id="overview" className="landing-hero">
      <div className="landing-inset landing-hero-grid">
        <div className="landing-copy">
          <p className="landing-pill">Free to use · No sign-up</p>
          <h1>A calmer way to build your CV.</h1>
          <p className="landing-lead">
            Fill in simple fields on the left, watch a clean, recruiter-ready
            page appear on the right. Nothing more, nothing less.
          </p>
          <div className="landing-actions">
            <a className="landing-button landing-button-solid" href="/builder">
              Start building
              <Arrow />
            </a>
            <a className="landing-button landing-button-light" href="#features">
              See how it works
            </a>
          </div>
          <p className="landing-trust">
            <span className="landing-faces" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            Trusted by 12,000+ job seekers
          </p>
        </div>
        <div className="landing-stage" aria-hidden="true">
          <div className="landing-form">
            <p className="landing-form-name">Amelia Rhodes</p>
            <span className="landing-rule" />
            <span className="landing-role">Senior Product Designer</span>
            <p className="landing-chip">
              <svg className="landing-check" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3.2 8.3 6.4 11.3 12.8 4.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Updated just now
            </p>
          </div>
          <div className="landing-sheet">
            <p className="landing-sheet-name">Amelia Rhodes</p>
            <p className="landing-sheet-role">Senior Product Designer</p>
            <span className="landing-rule" />
            <span className="landing-bar" />
            <span className="landing-bar landing-bar-mid" />
            <span className="landing-bar landing-bar-short" />
          </div>
        </div>
      </div>
    </section>
  )
}
