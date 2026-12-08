import type { CvDocument } from './document.ts'

// Fixture for the PDF template. The form still opens on the real document,
// while the preview can show this fixture when that document has nothing visible.
// Array order is the rendered order.
export const sampleCvDocument: CvDocument = {
  header: {
    name: 'Elena Varga',
    email: 'elena.varga@example.com',
    links: [
      { id: 'portfolio', url: 'https://example.com/' },
      { id: 'github', url: 'github.com/elenavarga' },
    ],
  },
  technicalProficiencies: [
    {
      id: 'languages',
      label: 'Languages and tools',
      skills:
        'TypeScript, JavaScript, React, Node.js, PostgreSQL, SQL, REST, Git, Docker, testing, CI, HTML, CSS, Linux, debugging, code review, API design',
    },
  ],
  experience: [
    {
      id: 'northline',
      role: 'Software Engineer',
      company: 'Northline',
      location: 'Remote',
      start: 'June 2024',
      end: '',
      bullets: [
        'Shipped a billing API in TypeScript that the web app and the admin tool both call.',
        'Cut a slow report by moving the filter into PostgreSQL and covering it with a test.',
      ],
    },
    {
      id: 'harbor-systems',
      role: 'Software Engineer',
      company: 'Harbor Systems',
      location: 'Lyon',
      start: 'Jan 2020',
      end: 'Sept 2024',
      bullets: [
        'Replaced a nightly script with a job that retries failed payments and records the last error.',
        'Added request logs so the next on-call shift could see which deploy had broken checkout.',
      ],
    },
  ],
  projects: [
    {
      id: 'job-runner',
      title: 'Job runner',
      url: 'https://example.com/jobs/',
      bullets: [
        'A small queue that runs background work and shows the last failure next to the job.',
        'Used for payment retries, with the source in the same repository as the API.',
      ],
    },
  ],
  education: [
    {
      id: 'lyon',
      credential: 'BSc Computer Science',
      institution: 'University of Lyon',
      graduated: 'July 2019',
    },
  ],
}
