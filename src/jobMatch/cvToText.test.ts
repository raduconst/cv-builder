import { describe, expect, it } from '@jest/globals'
import { blankCvDocument, type CvDocument } from '../cv/document.ts'
import { cvToText } from './cvToText.ts'

const filled: CvDocument = {
  header: {
    name: 'Ada Lovelace',
    title: 'Engineer',
    location: 'London',
    email: 'ada@example.com',
    phone: '+44 20 0000 0000',
  },
  summary: 'Writes programs for engines.',
  technicalProficiencies: [
    { id: 's1', label: 'Languages', skills: 'TypeScript, Python' },
    { id: 's2', label: '', skills: '' },
  ],
  experience: [
    {
      id: 'e1',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'Jan 2020',
      end: 'Present',
      bullets: ['Built things', '  ', 'Shipped more'],
      technologies: 'Punch cards',
    },
  ],
  education: [
    {
      id: 'd1',
      credential: 'BSc Math',
      institution: 'UCL',
      start: '2015',
      end: '2018',
    },
  ],
  links: [{ id: 'l1', label: 'GitHub', url: 'https://github.com/ada' }],
  expertise: ['Algorithms', ' '],
  languages: ['English', 'French'],
}

describe('cvToText', () => {
  it('returns an empty string for a blank CV', () => {
    expect(cvToText(blankCvDocument)).toBe('')
  })

  it('includes every section with its content', () => {
    const text = cvToText(filled)
    expect(text).toContain('Name: Ada Lovelace')
    expect(text).toContain('Title: Engineer')
    expect(text).toContain('SUMMARY\nWrites programs for engines.')
    expect(text).toContain('Languages: TypeScript, Python')
    expect(text).toContain(
      'Engineer at Analytical Engines | London | Jan 2020 to Present',
    )
    expect(text).toContain('- Built things\n- Shipped more')
    expect(text).toContain('Technologies: Punch cards')
    expect(text).toContain('BSc Math at UCL | 2015 to 2018')
    expect(text).toContain('GitHub: https://github.com/ada')
    expect(text).toContain('EXPERTISE\nAlgorithms')
    expect(text).toContain('LANGUAGES\nEnglish, French')
  })

  it('leaves the email and phone out', () => {
    const text = cvToText(filled)
    expect(text).not.toContain('ada@example.com')
    expect(text).not.toContain('+44')
  })

  it('skips empty entries and empty bullets', () => {
    const text = cvToText(filled)
    expect(text).not.toMatch(/^- $/m)
    expect(text.split('\n').filter((line) => line === ': ')).toHaveLength(0)
  })

  it('omits a section that has no content', () => {
    const text = cvToText({ ...filled, languages: [] })
    expect(text).not.toContain('LANGUAGES')
    expect(text).toContain('EDUCATION')
  })
})
