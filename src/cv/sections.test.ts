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
      expect.objectContaining({ dates: 'Mar 2024' }),
      expect.objectContaining({
        dates: 'Jan 2020 to Feb 2024',
        technologies: null,
      }),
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
