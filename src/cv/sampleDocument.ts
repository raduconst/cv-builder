import type { CvDocument } from './document.ts'

// Fixture for the PDF template. The published app still opens on blankCvDocument.
// Array order is the rendered order.
export const sampleCvDocument: CvDocument = {
  header: {
    name: 'Mara Ellison',
    email: 'mara.ellison@example.com',
    links: [
      { id: 'portfolio', url: 'https://example.com/' },
      { id: 'github', url: 'github.com/mara' },
    ],
  },
  technicalProficiencies: [
    {
      id: 'frontend',
      label: 'Frontend',
      skills:
        'TypeScript, React, HTML, CSS, accessibility, design systems, component libraries, responsive layout, form validation, client state, browser testing, documentation, prototyping, interaction design, content hierarchy, release notes',
    },
  ],
  experience: [
    {
      id: 'northwind-studio',
      role: 'Product Engineer',
      company: 'Northwind Studio',
      location: 'Remote',
      start: 'June 2024',
      end: '',
      bullets: [
        'Built a component kit that design and engineering edit in the same repository.',
        'Shortened layout trials by keeping the prototype next to the shipping UI.',
      ],
    },
    {
      id: 'harbor-tools',
      role: 'Support Engineer',
      company: 'Harbor Tools',
      location: 'Lyon',
      start: 'Jan 2020',
      end: 'Sept 2024',
      bullets: [
        'Rewrote repeated support answers into short guidance inside the product.',
        'Left incident notes so the next shift could see which checks had already failed.',
      ],
    },
  ],
  projects: [
    {
      id: 'layout-trials',
      title: 'Layout trials',
      url: 'https://example.com/layout/',
      bullets: [
        'Kept the prototype next to the shipping UI so a trial could be compared in one place.',
        'Left the trial notes in the same repository as the component kit.',
      ],
    },
  ],
  education: [
    {
      id: 'atelier-lumiere',
      credential: 'BSc Interaction Design',
      institution: 'Atelier Lumière',
      graduated: 'July 2019',
    },
  ],
}
