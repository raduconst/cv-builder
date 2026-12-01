import type { CvDocument } from './document.ts'

// Fixture for the PDF template. The published app still opens on blankCvDocument.
// Array order is the rendered order.
export const sampleCvDocument: CvDocument = {
  header: {
    name: 'Mara Ellison',
    title: 'Product Engineer',
    location: 'Lyon, France',
    email: 'mara.ellison@example.com',
    phone: '+33 1 09 00 00 00',
  },
  summary:
    'Mara Ellison builds product interfaces that stay understandable when the workflow behind them is dense. She works with engineering on the shape of a feature before it is committed to code. The goal is a release that matches what people actually came to do.',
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
      start: 'Mar 2024',
      end: '',
      bullets: [
        'Built a component kit that design and engineering edit in the same repository.',
        'Shortened layout trials by keeping the prototype next to the shipping UI.',
      ],
      technologies: 'TypeScript, React',
    },
    {
      id: 'harbor-tools',
      role: 'Support Engineer',
      company: 'Harbor Tools',
      location: 'Lyon',
      start: 'Jan 2020',
      end: 'Feb 2024',
      bullets: [
        'Rewrote repeated support answers into short guidance inside the product.',
        'Left incident notes so the next shift could see which checks had already failed.',
      ],
      technologies: '',
    },
  ],
  education: [
    {
      id: 'atelier-lumiere',
      credential: 'BSc Interaction Design',
      institution: 'Atelier Lumière',
      start: '2016',
      end: '2019',
    },
  ],
  links: [
    {
      id: 'portfolio',
      label: 'Portfolio',
      url: 'https://example.com',
    },
  ],
  expertise: [
    'Interaction design',
    'Design systems',
    'Prototyping',
    'Release scope',
  ],
  languages: ['French', 'English'],
}
