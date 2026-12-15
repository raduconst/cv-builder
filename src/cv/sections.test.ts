import { describe, expect, it } from '@jest/globals'
import { blankCvDocument, type CvDocument, type ExperienceRole } from './document.ts'
import { sampleCvDocument } from './sampleDocument.ts'
import { cvSections } from './sections.ts'

function role(overrides: Partial<ExperienceRole>): ExperienceRole {
  return {
    id: 'role',
    role: '',
    company: '',
    location: '',
    start: '',
    end: '',
    bullets: [],
    technologies: '',
    ...overrides,
  }
}

describe('cvSections', () => {
  it('builds every sample section in the order of the design', () => {
    const sections = cvSections(sampleCvDocument)
    expect(Object.keys(sections)).toEqual([
      'header',
      'summary',
      'technicalProficiencies',
      'experience',
      'education',
      'links',
      'expertise',
      'languages',
    ])
    expect(sections.header).toEqual({
      name: 'Elena Varga',
      title: 'Software Engineer',
      contact: [
        { kind: 'location', text: 'Lyon, France', href: null },
        {
          kind: 'email',
          text: 'elena.varga@example.com',
          href: 'mailto:elena.varga@example.com',
        },
        { kind: 'phone', text: '+33 1 09 00 00 00', href: null },
      ],
    })
    expect(sections.experience?.[0]).toEqual({
      headline: 'Software Engineer · Northline',
      location: 'Remote',
      dates: 'June 2024 – Present',
      bullets: sampleCvDocument.experience[0].bullets,
      technologies: 'TypeScript, Node.js, PostgreSQL',
    })
    expect(sections.education).toEqual([
      {
        credential: 'BSc Computer Science',
        rest: 'University of Lyon · 2016–2019',
      },
    ])
    expect(sections.expertise).toEqual(sampleCvDocument.expertise)
    expect(sections.languages).toEqual(sampleCvDocument.languages)
  })

  it('builds a headline from the parts that exist and keeps Present', () => {
    const sections = cvSections({
      ...blankCvDocument,
      experience: [
        role({ id: 'a', company: 'Northwind', start: 'Jun 2021', end: 'Present' }),
        role({ id: 'b', role: 'Designer', end: 'Sep 2020' }),
      ],
    })
    expect(sections.experience).toEqual([
      {
        headline: 'Northwind',
        location: null,
        dates: 'June 2021 – Present',
        bullets: [],
        technologies: null,
      },
      {
        headline: 'Designer',
        location: null,
        dates: 'Sept 2020',
        bullets: [],
        technologies: null,
      },
    ])
  })

  it('shows a proficiency line with a missing side omitted', () => {
    const sections = cvSections({
      ...blankCvDocument,
      technicalProficiencies: [
        { id: 'a', label: 'Design', skills: 'Figma' },
        { id: 'b', label: '', skills: 'React' },
        { id: 'c', label: 'Tools', skills: ' ' },
      ],
    })
    expect(sections.technicalProficiencies).toEqual([
      'Design: Figma',
      'React',
      'Tools',
    ])
  })

  it('shows a link by its address and falls back to the label', () => {
    const links: CvDocument['links'] = [
      { id: 'a', label: 'Portfolio', url: 'https://rhodes.design/' },
      { id: 'b', label: '', url: 'github.com/rhodes' },
      { id: 'c', label: 'Notes', url: '' },
      { id: 'd', label: '', url: 'https://' },
    ]
    const sections = cvSections({ ...blankCvDocument, links })
    expect(sections.links).toEqual([
      { text: 'rhodes.design', href: 'https://rhodes.design/' },
      { text: 'github.com/rhodes', href: 'https://github.com/rhodes' },
      { text: 'Notes', href: null },
    ])
    expect(links[0].url).toBe('https://rhodes.design/')
  })

  it('prints education with a missing side omitted', () => {
    const sections = cvSections({
      ...blankCvDocument,
      education: [
        { id: 'a', credential: 'BA Design', institution: '', start: '', end: '2015' },
        { id: 'b', credential: '', institution: 'Porto', start: '2012', end: '' },
      ],
    })
    expect(sections.education).toEqual([
      { credential: 'BA Design', rest: '2015' },
      { credential: null, rest: 'Porto · 2012' },
    ])
  })

  it('drops every section when nothing visible is stored', () => {
    const sections = cvSections({
      ...blankCvDocument,
      summary: ' ',
      experience: [role({ bullets: [' '] })],
      expertise: [''],
    })
    expect(Object.values(sections).every((section) => section === null)).toBe(
      true,
    )
  })
})
