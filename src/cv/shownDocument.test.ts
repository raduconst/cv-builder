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
  header: {
    name: ' ',
    email: '\n',
    links: [{ id: 'link', url: '  ' }],
  },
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
    },
  ],
  projects: [{ id: 'project', title: ' ', url: ' \n ', bullets: ['\n'] }],
  education: [
    { id: 'school', credential: ' ', institution: ' ', graduated: ' ' },
  ],
} satisfies CvDocument

const emptyRows = {
  header: {
    name: '',
    email: '',
    links: [{ id: 'link', url: '' }],
  },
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
    },
  ],
  projects: [{ id: 'project', title: '', url: '', bullets: [] }],
  education: [{ id: 'school', credential: '', institution: '', graduated: '' }],
} satisfies CvDocument

// linkDisplay drops a scheme with nothing left to draw. CvPdf uses that result.
const droppedUrl = {
  ...blankCvDocument,
  header: {
    name: '',
    email: '',
    links: [{ id: 'header-scheme', url: 'https://' }],
  },
  projects: [
    { id: 'project-scheme', title: '', url: 'https://', bullets: [] },
  ],
} satisfies CvDocument

const oneVisibleSection = [
  {
    ...blankCvDocument,
    header: {
      name: 'Ada',
      email: ' ',
      links: [{ id: 'scheme', url: 'https://' }],
    },
  },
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
      },
    ],
  },
  {
    ...blankCvDocument,
    projects: [{ id: 'project', title: '', url: '', bullets: ['Shipped it'] }],
  },
  {
    ...blankCvDocument,
    education: [
      { id: 'school', credential: '', institution: '', graduated: '2019' },
    ],
  },
] satisfies CvDocument[]

function presentSections(document: CvDocument): number {
  const sections = cvSections(document)
  return [
    sections.header,
    sections.skills,
    sections.experience,
    sections.projects,
    sections.education,
  ].filter((section) => section !== null).length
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
