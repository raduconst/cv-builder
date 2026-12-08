import { describe, expect, it } from '@jest/globals'
import { blankCvDocument } from './document.ts'
import { sampleCvDocument } from './sampleDocument.ts'
import { cvSections } from './sections.ts'

const sectionNames = [
  'header',
  'skills',
  'experience',
  'projects',
  'education',
] as const

function presentSectionNames(
  sections: ReturnType<typeof cvSections>,
): string[] {
  return sectionNames.filter((name) => sections[name] != null)
}

describe('cvSections', () => {
  it('keeps the sample sections in order', () => {
    const sample = cvSections(sampleCvDocument)

    expect(Object.keys(sample)).toEqual([...sectionNames])
    expect(presentSectionNames(sample)).toEqual([...sectionNames])
    expect(sample.header).toEqual({
      name: 'Elena Varga',
      contact: [
        {
          text: 'elena.varga@example.com',
          href: 'mailto:elena.varga@example.com',
        },
        { text: 'example.com', href: 'https://example.com/' },
        { text: 'github.com/elenavarga', href: 'https://github.com/elenavarga' },
      ],
    })
    expect(sample.skills).toEqual([
      `Languages and tools: ${sampleCvDocument.technicalProficiencies[0].skills}`,
    ])
    expect(sample.experience).toEqual([
      {
        headline: 'Software Engineer, Northline \u2013 Remote',
        dates: 'June 2024',
        bullets: sampleCvDocument.experience[0].bullets,
      },
      {
        headline: 'Software Engineer, Harbor Systems \u2013 Lyon',
        dates: 'Jan 2020 \u2013 Sept 2024',
        bullets: sampleCvDocument.experience[1].bullets,
      },
    ])
    expect(sample.projects).toEqual([
      {
        title: 'Job runner',
        url: { text: 'example.com/jobs', href: 'https://example.com/jobs/' },
        bullets: sampleCvDocument.projects[0].bullets,
      },
    ])
    expect(sample.education).toEqual([
      {
        institution: 'University of Lyon',
        credential: 'BSc Computer Science',
        line: 'University of Lyon \u2013 BSc Computer Science',
        graduated: 'July 2019',
      },
    ])
    expect(sampleCvDocument.header.links[0].url).toBe('https://example.com/')
    expect(sampleCvDocument).not.toEqual(blankCvDocument)
  })

  it('builds a headline from the parts that exist and keeps Present', () => {
    const sections = cvSections({
      ...blankCvDocument,
      experience: [
        {
          id: 'both',
          role: 'Designer',
          company: 'Studio',
          location: 'London',
          start: 'Jun 2021',
          end: 'Present',
          bullets: ['Shipped Sep 2021'],
        },
        {
          id: 'role-company',
          role: 'Designer',
          company: 'Studio',
          location: '',
          start: '',
          end: '',
          bullets: [],
        },
        {
          id: 'role-city',
          role: 'Designer',
          company: ' ',
          location: 'London',
          start: 'Mar 2020',
          end: ' ',
          bullets: [],
        },
        {
          id: 'company-city',
          role: '',
          company: 'Studio',
          location: 'London',
          start: '',
          end: 'Jul 2020',
          bullets: [],
        },
        {
          id: 'city',
          role: ' ',
          company: '',
          location: 'London',
          start: '',
          end: '',
          bullets: [],
        },
      ],
    })

    expect(sections.experience).toEqual([
      {
        headline: 'Designer, Studio \u2013 London',
        dates: 'June 2021 \u2013 Present',
        bullets: ['Shipped Sep 2021'],
      },
      {
        headline: 'Designer, Studio',
        dates: null,
        bullets: [],
      },
      {
        headline: 'Designer \u2013 London',
        dates: 'Mar 2020',
        bullets: [],
      },
      {
        headline: 'Studio \u2013 London',
        dates: 'July 2020',
        bullets: [],
      },
      {
        headline: 'London',
        dates: null,
        bullets: [],
      },
    ])
  })

  it('shows a skill line with a missing side omitted', () => {
    const sections = cvSections({
      ...blankCvDocument,
      technicalProficiencies: [
        { id: 'both', label: 'Frontend', skills: 'TypeScript' },
        { id: 'label', label: 'Backend', skills: ' ' },
        { id: 'skills', label: '', skills: 'Go' },
        { id: 'empty', label: ' ', skills: '' },
      ],
    })

    expect(sections.skills).toEqual(['Frontend: TypeScript', 'Backend', 'Go'])
  })

  it('formats header links and project URLs without rewriting the stored URL', () => {
    const document = {
      ...blankCvDocument,
      header: {
        name: 'Ada',
        email: '  ada@example.com  ',
        links: [
          { id: 'https', url: '  https://example.com/a/  ' },
          { id: 'blank', url: '   ' },
          { id: 'http', url: 'http://example.com/path/' },
          { id: 'plain', url: 'github.com/ada/' },
          { id: 'slashes', url: 'https://example.com/a//' },
          { id: 'scheme', url: 'https://' },
        ],
      },
      projects: [
        {
          id: 'kit',
          title: 'Kit',
          url: 'http://example.com/kit/',
          bullets: [],
        },
        {
          id: 'notes',
          title: ' ',
          url: 'notes.example/post/',
          bullets: [' '],
        },
      ],
    }
    const sections = cvSections(document)

    expect(sections.header).toEqual({
      name: 'Ada',
      contact: [
        { text: 'ada@example.com', href: 'mailto:ada@example.com' },
        { text: 'example.com/a', href: 'https://example.com/a/' },
        { text: 'example.com/path', href: 'http://example.com/path/' },
        { text: 'github.com/ada', href: 'https://github.com/ada/' },
        { text: 'example.com/a/', href: 'https://example.com/a//' },
      ],
    })
    expect(sections.projects).toEqual([
      {
        title: 'Kit',
        url: { text: 'example.com/kit', href: 'http://example.com/kit/' },
        bullets: [],
      },
      {
        title: null,
        url: { text: 'notes.example/post', href: 'https://notes.example/post/' },
        bullets: [],
      },
    ])
    expect(document.header.links[0].url).toBe('  https://example.com/a/  ')
    expect(document.projects[0].url).toBe('http://example.com/kit/')
  })

  it('prints education with a missing side omitted and keeps a bare year', () => {
    const sections = cvSections({
      ...blankCvDocument,
      education: [
        {
          id: 'both',
          institution: 'Atelier',
          credential: 'BSc',
          graduated: 'Jun 2019',
        },
        {
          id: 'school',
          institution: 'Atelier',
          credential: ' ',
          graduated: '2019',
        },
        {
          id: 'credential',
          institution: '',
          credential: 'BSc',
          graduated: '  July 2019  ',
        },
        {
          id: 'year',
          institution: ' ',
          credential: '',
          graduated: ' 2018 ',
        },
      ],
    })

    expect(sections.education).toEqual([
      {
        institution: 'Atelier',
        credential: 'BSc',
        line: 'Atelier \u2013 BSc',
        graduated: 'June 2019',
      },
      {
        institution: 'Atelier',
        credential: null,
        line: 'Atelier',
        graduated: '2019',
      },
      {
        institution: null,
        credential: 'BSc',
        line: 'BSc',
        graduated: 'July 2019',
      },
      {
        institution: null,
        credential: null,
        line: null,
        graduated: '2018',
      },
    ])
  })

  it('drops a project when the title, URL, and bullets are empty', () => {
    const sections = cvSections({
      ...blankCvDocument,
      projects: [
        { id: 'empty', title: ' ', url: ' / ', bullets: [' '] },
        { id: 'bullet', title: '', url: '', bullets: ['Shipped it'] },
      ],
    })

    expect(sections.projects).toEqual([
      { title: null, url: null, bullets: ['Shipped it'] },
    ])
  })

  it('drops only projects when that list is empty', () => {
    const sections = cvSections({ ...sampleCvDocument, projects: [] })

    expect(presentSectionNames(sections)).toEqual(
      sectionNames.filter((name) => name !== 'projects'),
    )
  })

  it('drops every section when nothing visible is stored', () => {
    expect(presentSectionNames(cvSections(blankCvDocument))).toEqual([])
    expect(Object.keys(cvSections(blankCvDocument))).toEqual([...sectionNames])
    expect(
      presentSectionNames(
        cvSections({
          header: {
            name: ' ',
            email: '\n',
            links: [{ id: 'a', url: '  ' }],
          },
          technicalProficiencies: [{ id: 'p', label: ' ', skills: ' ' }],
          experience: [
            {
              id: 'e',
              role: ' ',
              company: ' ',
              location: ' ',
              start: ' ',
              end: ' ',
              bullets: [' '],
            },
          ],
          projects: [{ id: 'j', title: ' ', url: 'https://', bullets: [' '] }],
          education: [
            { id: 'd', credential: ' ', institution: ' ', graduated: ' ' },
          ],
        }),
      ),
    ).toEqual([])
  })
})
