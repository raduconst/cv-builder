export function Features() {
  return (
    <section id="features" className="landing-features">
      <div className="landing-inset">
        <p className="landing-eyebrow">FEATURES</p>
        <h2>Everything you need. Nothing you don't.</h2>
        <p className="landing-features-lead">
          Built around the way people actually write a CV: one section at a
          time.
        </p>
        <div className="landing-card-grid">
          <article className="landing-card">
            <svg className="landing-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M2.6 12S6.4 6.6 12 6.6 21.4 12 21.4 12 17.6 17.4 12 17.4 2.6 12 2.6 12Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="12"
                r="2.3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
            <h3>Live preview</h3>
            <p>
              Every keystroke updates your page instantly, so you always see
              exactly what recruiters will see.
            </p>
          </article>
          <article className="landing-card">
            <svg className="landing-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="m12 3.4 8.2 4.3L12 12 3.8 7.7 12 3.4Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="m4.2 12 7.8 4.1L19.8 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m4.2 16 7.8 4.1 7.8-4.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h3>Flexible sections</h3>
            <p>
              Experience, education, skills, links and languages. Add, reorder
              or remove entries in a click.
            </p>
          </article>
          <article className="landing-card">
            <svg className="landing-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 4.2v9.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="m8 10.2 4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.2 16.8v1.1A1.9 1.9 0 0 0 7.1 19.8h9.8a1.9 1.9 0 0 0 1.9-1.9v-1.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <h3>Export to PDF</h3>
            <p>
              Download a crisp, ATS-friendly PDF with clean typography, ready
              to send anywhere.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}
