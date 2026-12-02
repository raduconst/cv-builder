import { describe, expect, it } from '@jest/globals'
import { blankCvDocument } from './document.ts'
import { sampleCvDocument } from './sampleDocument.ts'
import { cvSections } from './sections.ts'

const sectionNames = [
  'header',
  'summary',
  'technicalProficiencies',
  'experience',
  'education',
  'links',
  'expertise',
  'languages',
] as const

function presentSectionNames(
  sections: ReturnType<typeof cvSections>,
): string[] {
  return sectionNames.filter((name) => sections[name] != null)
}

describe('cvSections', () => {
  it('keeps every section of the sample document', () => {
    const sample = cvSections(sampleCvDocument)

    expect(presentSectionNames(sample)).toEqual([...sectionNames])
    expect(sample.experience).toEqual([
      expect.objectContaining({
        role: 'Product Engineer',
        company: 'Northwind Studio',
        location: 'Remote',
        dates: 'Mar 2024',
        technologies: 'TypeScript, React',
      }),
      expect.objectContaining({
        role: 'Support Engineer',
        company: 'Harbor Tools',
        location: 'Lyon',
        dates: 'Jan 2020 – Feb 2024',
        technologies: null,
      }),
    ])
    expect(sample.education).toEqual([
      expect.objectContaining({ years: '2016–2019' }),
    ])
  })

  it('joins Present with a dash and omits an empty location', () => {
    const sections = cvSections({
      ...blankCvDocument,
      experience: [
        {
          id: 'now',
          role: 'Designer',
          company: 'Studio',
          location: '',
          start: 'Mar 2021',
          end: 'Present',
          bullets: [],
          technologies: '',
        },
      ],
    })

    expect(sections.experience).toEqual([
      {
        role: 'Designer',
        company: 'Studio',
        location: null,
        dates: 'Mar 2021 – Present',
        bullets: [],
        technologies: null,
      },
    ])
  })

  it('drops only languages when that list is empty', () => {
    const sections = cvSections({ ...sampleCvDocument, languages: [] })

    expect(presentSectionNames(sections)).toEqual(
      sectionNames.filter((name) => name !== 'languages'),
    )
  })

  it('drops every section of a blank document', () => {
    expect(presentSectionNames(cvSections(blankCvDocument))).toEqual([])
  })
})
