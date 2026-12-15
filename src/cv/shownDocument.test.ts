import { describe, expect, it } from '@jest/globals'
import { blankCvDocument, type CvDocument } from './document.ts'
import { sampleCvDocument } from './sampleDocument.ts'
import { cvSections } from './sections.ts'
import {
  sampleAllowedAfterClear,
  sampleAllowedAfterLoad,
  sampleAllowedAfterSave,
  shownDocument,
} from './shownDocument.ts'

const whitespaceOnly = {
  header: { name: ' ', title: '\t', location: ' ', email: '\n', phone: ' ' },
  summary: ' \n ',
  technicalProficiencies: [{ id: 'skills', label: ' ', skills: '\t' }],
  experience: [
    {
      id: 'role',
      role: ' ',
      company: ' ',
      location: ' ',
      start: ' ',
      end: ' ',
      bullets: [' '],
      technologies: ' ',
    },
  ],
  education: [
    { id: 'school', credential: ' ', institution: ' ', start: ' ', end: ' ' },
  ],
  links: [{ id: 'link', label: ' ', url: '  ' }],
  expertise: [' '],
  languages: ['\n'],
} satisfies CvDocument

const emptyRows = {
  ...blankCvDocument,
  technicalProficiencies: [{ id: 'skills', label: '', skills: '' }],
  experience: [
    {
      id: 'role',
      role: '',
      company: '',
      location: '',
      start: '',
      end: '',
      bullets: [''],
      technologies: '',
    },
  ],
  education: [
    { id: 'school', credential: '', institution: '', start: '', end: '' },
  ],
  links: [{ id: 'link', label: '', url: '' }],
  expertise: [''],
  languages: [''],
} satisfies CvDocument

// linkDisplay drops a scheme with nothing left to draw. CvPdf uses that result.
const droppedUrl = {
  ...blankCvDocument,
  links: [{ id: 'scheme', label: '', url: 'https://' }],
} satisfies CvDocument

const oneVisibleSection = [
  { ...blankCvDocument, header: { ...blankCvDocument.header, title: 'Engineer' } },
  { ...blankCvDocument, summary: 'Builds things.' },
  {
    ...blankCvDocument,
    technicalProficiencies: [{ id: 'skills', label: ' ', skills: 'TypeScript' }],
  },
  {
    ...blankCvDocument,
    experience: [
      {
        id: 'role',
        role: 'Engineer',
        company: '',
        location: '',
        start: '',
        end: '',
        bullets: [' '],
        technologies: '',
      },
    ],
  },
  {
    ...blankCvDocument,
    education: [
      { id: 'school', credential: '', institution: '', start: '', end: '2019' },
    ],
  },
  { ...blankCvDocument, links: [{ id: 'link', label: 'Portfolio', url: '' }] },
  { ...blankCvDocument, expertise: ['Design systems'] },
  { ...blankCvDocument, languages: ['Portuguese'] },
] satisfies CvDocument[]

function presentSections(document: CvDocument): number {
  return Object.values(cvSections(document)).filter(
    (section) => section !== null,
  ).length
}

function expectSampleOnlyWhenAllowed(document: CvDocument) {
  expect(presentSections(document)).toBe(0)
  expect(shownDocument(document, true)).toBe(sampleCvDocument)
  expect(shownDocument(document, false)).toBe(document)
}

describe('shownDocument', () => {
  it('returns the existing sample for a blank document when the sample is allowed', () => {
    expectSampleOnlyWhenAllowed(blankCvDocument)
    expect(sampleCvDocument.header.name).toBe('Elena Varga')
  })

  it('returns the existing sample for whitespace-only fields when the sample is allowed', () => {
    expectSampleOnlyWhenAllowed(whitespaceOnly)
  })

  it('returns the existing sample for empty rows when the sample is allowed', () => {
    expectSampleOnlyWhenAllowed(emptyRows)
  })

  it('returns the existing sample for a URL the PDF drops when the sample is allowed', () => {
    expectSampleOnlyWhenAllowed(droppedUrl)
  })

  it('returns a document with only one visible section unchanged', () => {
    for (const document of oneVisibleSection) {
      expect(presentSections(document)).toBe(1)
      expect(shownDocument(document, true)).toBe(document)
      expect(shownDocument(document, false)).toBe(document)
    }
  })
})

describe('sample permission', () => {
  it('allows the sample after a matched load', () => {
    expect(sampleAllowedAfterLoad(true)).toBe(true)
  })

  it('does not allow the sample after an unmatched load', () => {
    expect(sampleAllowedAfterLoad(false)).toBe(false)
  })

  it('allows the sample after a successful save', () => {
    expect(sampleAllowedAfterSave(sampleAllowedAfterLoad(false), true)).toBe(
      true,
    )
    expect(sampleAllowedAfterSave(sampleAllowedAfterLoad(true), true)).toBe(
      true,
    )
  })

  it('allows the sample after a successful clear', () => {
    expect(sampleAllowedAfterClear(sampleAllowedAfterLoad(false), true)).toBe(
      true,
    )
    expect(sampleAllowedAfterClear(sampleAllowedAfterLoad(true), true)).toBe(
      true,
    )
  })

  it('leaves the previous permission after a failed save', () => {
    expect(sampleAllowedAfterSave(sampleAllowedAfterLoad(true), false)).toBe(
      true,
    )
    expect(sampleAllowedAfterSave(sampleAllowedAfterLoad(false), false)).toBe(
      false,
    )
  })

  it('leaves the previous permission after a failed clear', () => {
    expect(sampleAllowedAfterClear(sampleAllowedAfterLoad(true), false)).toBe(
      true,
    )
    expect(sampleAllowedAfterClear(sampleAllowedAfterLoad(false), false)).toBe(
      false,
    )
  })
})
