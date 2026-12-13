import { describe, expect, it } from '@jest/globals'
import { blankCvDocument, type CvDocument } from '../cv/document.ts'
import { cvToText } from './cvToText.ts'

const filled: CvDocument = {
  header: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    links: [{ id: 'l1', url: 'https://github.com/ada' }],
  },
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
    },
  ],
  projects: [
    { id: 'p1', title: 'Notes', url: 'https://notes.dev', bullets: ['A tool'] },
  ],
  education: [
    { id: 'd1', credential: 'BSc Math', institution: 'UCL', graduated: '2018' },
  ],
}

describe('cvToText', () => {
  it('returns an empty string for a blank CV', () => {
    expect(cvToText(blankCvDocument)).toBe('')
  })

  it('includes every section with its content', () => {
    const text = cvToText(filled)
    expect(text).toContain('Name: Ada Lovelace')
    expect(text).toContain('Links: https://github.com/ada')
    expect(text).toContain('Languages: TypeScript, Python')
    expect(text).toContain(
      'Engineer at Analytical Engines | London | Jan 2020 to Present',
    )
    expect(text).toContain('- Built things\n- Shipped more')
    expect(text).toContain('Notes | https://notes.dev\n- A tool')
    expect(text).toContain('BSc Math at UCL | 2018')
  })

  it('leaves the email out', () => {
    expect(cvToText(filled)).not.toContain('ada@example.com')
  })

  it('skips empty entries and empty bullets', () => {
    const text = cvToText(filled)
    expect(text).not.toMatch(/^- $/m)
    expect(text.split('\n').filter((line) => line === ': ')).toHaveLength(0)
  })

  it('omits a section that has no content', () => {
    const text = cvToText({ ...filled, projects: [] })
    expect(text).not.toContain('PROJECTS')
    expect(text).toContain('EDUCATION')
  })
})
