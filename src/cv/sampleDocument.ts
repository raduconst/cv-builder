import type { CvDocument } from './document.ts'

// Fixture for the PDF template. The form still opens on the real document,
// while the preview can show this fixture when that document has nothing visible.
// Array order is the rendered order.
export const sampleCvDocument: CvDocument = {
  header: {
    name: 'Elena Varga',
    title: 'Software Engineer',
    location: 'Lyon, France',
    email: 'elena.varga@example.com',
    phone: '+33 1 09 00 00 00',
  },
  summary:
    'Software engineer who builds billing and payment systems that stay easy to debug. I like small services, clear logs, and tests that explain the bug they caught.',
  technicalProficiencies: [
    {
      id: 'languages',
      label: 'Languages and tools',
      skills:
        'TypeScript, JavaScript, React, Node.js, PostgreSQL, SQL, REST, Git, Docker, testing, CI, HTML, CSS, Linux',
    },
  ],
  experience: [
    {
      id: 'northline',
      role: 'Software Engineer',
      company: 'Northline',
      location: 'Remote',
      start: 'June 2024',
      end: 'Present',
      bullets: [
        'Shipped a billing API in TypeScript that the web app and the admin tool both call.',
        'Cut a slow report by moving the filter into PostgreSQL and covering it with a test.',
      ],
      technologies: 'TypeScript, Node.js, PostgreSQL',
    },
    {
      id: 'harbor-systems',
      role: 'Software Engineer',
      company: 'Harbor Systems',
      location: 'Lyon',
      start: 'Jan 2020',
      end: 'May 2024',
      bullets: [
        'Replaced a nightly script with a job that retries failed payments and records the last error.',
        'Added request logs so the next on-call shift could see which deploy had broken checkout.',
      ],
      technologies: '',
    },
  ],
  education: [
    {
      id: 'lyon',
      credential: 'BSc Computer Science',
      institution: 'University of Lyon',
      start: '2016',
      end: '2019',
    },
  ],
  links: [
    { id: 'portfolio', label: 'Portfolio', url: 'https://example.com/' },
    { id: 'github', label: 'GitHub', url: 'github.com/elenavarga' },
  ],
  expertise: ['API design', 'Payments', 'Debugging'],
  languages: ['English', 'French'],
}
