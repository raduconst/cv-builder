import { describe, expect, it } from '@jest/globals'
import { blankCvDocument, type CvDocument } from './document.ts'
import {
  clearCv,
  loadCv,
  parseCv,
  saveCv,
  serializeCv,
  type CvStore,
} from './persistence.ts'

const storedDocument = {
  header: {
    name: 'Ada Lovelace',
    title: 'Engineer',
    location: 'London',
    email: 'ada@example.com',
    phone: '555',
  },
  summary: 'Notes on the analytical engine.',
  technicalProficiencies: [
    { id: 'proficiency-1', label: 'Languages', skills: 'TypeScript' },
  ],
  experience: [
    {
      id: 'role-present',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'Jan 2020',
      end: 'Present',
      bullets: ['Designed a program'],
      technologies: 'TypeScript',
    },
    {
      id: 'role-open',
      role: 'Tutor',
      company: 'Home',
      location: 'London',
      start: 'June 2018',
      end: '',
      bullets: [''],
      technologies: '',
    },
  ],
  education: [
    {
      id: 'education-1',
      credential: 'Studies',
      institution: 'Home',
      start: '2016',
      end: '2019',
    },
  ],
  links: [{ id: 'link-1', label: 'Portfolio', url: 'https://example.com' }],
  expertise: ['Analysis'],
  languages: ['English', 'French'],
} satisfies CvDocument

// Version 1 had the same sections, with short month words.
const version1Document = {
  ...storedDocument,
  experience: [
    { ...storedDocument.experience[0], start: 'Jun 2018', end: 'Sep 2020' },
    storedDocument.experience[1],
  ],
}

const mappedVersion1: CvDocument = {
  ...storedDocument,
  experience: [
    { ...storedDocument.experience[0], start: 'June 2018', end: 'Sept 2020' },
    storedDocument.experience[1],
  ],
}

const version2Document = {
  header: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    links: [{ id: 'link-1', url: 'https://example.com' }],
  },
  technicalProficiencies: storedDocument.technicalProficiencies,
  experience: [
    {
      id: 'role-present',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'Jul 2020',
      end: 'Present',
      bullets: ['Designed a program'],
    },
  ],
  projects: [
    {
      id: 'project-1',
      title: 'Notes',
      url: 'https://example.com/notes',
      bullets: ['A short note'],
    },
    { id: 'project-2', title: 'Sketches', url: ' ', bullets: [] },
  ],
  education: [
    { id: 'month', credential: 'Studies', institution: 'Home', graduated: 'July 2019' },
    { id: 'year', credential: 'Course', institution: 'Lab', graduated: '2014' },
    { id: 'none', credential: 'Reading', institution: 'Home', graduated: '' },
  ],
}

const mappedVersion2: CvDocument = {
  header: {
    name: 'Ada Lovelace',
    title: '',
    location: '',
    email: 'ada@example.com',
    phone: '',
  },
  summary: '',
  technicalProficiencies: storedDocument.technicalProficiencies,
  experience: [
    {
      id: 'role-present',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'July 2020',
      end: 'Present',
      bullets: ['Designed a program'],
      technologies: '',
    },
    {
      id: 'project-1',
      role: 'Notes',
      company: '',
      location: '',
      start: '',
      end: '',
      bullets: ['A short note'],
      technologies: '',
    },
    {
      id: 'project-2',
      role: 'Sketches',
      company: '',
      location: '',
      start: '',
      end: '',
      bullets: [],
      technologies: '',
    },
  ],
  education: [
    { id: 'month', credential: 'Studies', institution: 'Home', start: '', end: '2019' },
    { id: 'year', credential: 'Course', institution: 'Lab', start: '', end: '2014' },
    { id: 'none', credential: 'Reading', institution: 'Home', start: '', end: '' },
  ],
  links: [
    { id: 'link-1', label: '', url: 'https://example.com' },
    { id: 'project-1-link', label: 'Notes', url: 'https://example.com/notes' },
  ],
  expertise: [],
  languages: [],
}

const unmatched = { document: blankCvDocument, matched: false }

interface MemoryStore extends CvStore {
  keys(): string[]
  writes: number
  removes: number
}

function memoryStore(): MemoryStore {
  const values = new Map<string, string>()
  const store: MemoryStore = {
    writes: 0,
    removes: 0,
    keys() {
      return [...values.keys()]
    },
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      store.writes += 1
      values.set(key, value)
    },
    removeItem(key) {
      store.removes += 1
      values.delete(key)
    },
  }
  return store
}

function savedKey(store: MemoryStore): string {
  store.setItem('leave-this-key', 'leave this')
  const before = new Set(store.keys())
  expect(saveCv(store, blankCvDocument)).toBe(true)
  const keys = store.keys().filter((key) => !before.has(key))
  expect(keys).toHaveLength(1)
  return keys[0]
}

describe('loadCv', () => {
  it('matches blank when nothing is stored', () => {
    const store = memoryStore()
    expect(loadCv(store)).toEqual({ document: blankCvDocument, matched: true })
    expect(store.writes).toBe(0)
    expect(store.removes).toBe(0)
  })

  it('round-trips a saved document, including Present and an empty end', () => {
    const store = memoryStore()
    expect(saveCv(store, storedDocument)).toBe(true)
    const loaded = loadCv(store)
    expect(loaded).toEqual({ document: storedDocument, matched: true })
    expect(loaded.document.experience.map((role) => role.end)).toEqual([
      'Present',
      '',
    ])
    expect(Object.hasOwn(loaded.document, 'version')).toBe(false)
  })

  it('maps older records in memory and leaves the stored string byte for byte', () => {
    for (const [text, mapped] of [
      [JSON.stringify({ version: 1, document: version1Document }), mappedVersion1],
      [JSON.stringify({ version: 2, document: version2Document }), mappedVersion2],
    ] as const) {
      const store = memoryStore()
      const key = savedKey(store)
      store.setItem(key, text)
      const writes = store.writes
      const removes = store.removes

      expect(loadCv(store)).toEqual({ document: mapped, matched: true })
      expect(store.getItem(key)).toBe(text)
      expect(store.writes).toBe(writes)
      expect(store.removes).toBe(removes)
      expect(store.getItem('leave-this-key')).toBe('leave this')
    }
  })

  it('returns a blank CV that does not match when getItem throws', () => {
    expect(
      loadCv({
        getItem() {
          throw new Error('security')
        },
        setItem() {},
        removeItem() {},
      }),
    ).toEqual(unmatched)
  })

  it('does not write or remove a rejected record', () => {
    const store = memoryStore()
    const key = savedKey(store)
    const rejectedText = '{"version":3,"document":{"header":{}}}'
    store.setItem(key, rejectedText)
    const writes = store.writes
    const removes = store.removes

    expect(loadCv(store)).toEqual(unmatched)
    expect(store.writes).toBe(writes)
    expect(store.removes).toBe(removes)
    expect(store.getItem(key)).toBe(rejectedText)
  })
})

describe('parseCv', () => {
  it('rejects a record this version does not understand', () => {
    const rejected = [
      '{"version":3,"document":',
      'null',
      '[]',
      '1',
      JSON.stringify({ document: storedDocument }),
      JSON.stringify({ version: '3', document: storedDocument }),
      JSON.stringify({ version: 0, document: storedDocument }),
      JSON.stringify({ version: 4, document: storedDocument }),
      JSON.stringify({ version: 3, document: version2Document }),
      JSON.stringify({ version: 2, document: storedDocument }),
      JSON.stringify({ version: 1, document: version2Document }),
      JSON.stringify({
        version: 3,
        document: { ...storedDocument, summary: null },
      }),
      JSON.stringify({
        version: 3,
        document: {
          ...storedDocument,
          experience: [{ ...storedDocument.experience[0], end: 2024 }],
        },
      }),
      JSON.stringify({
        version: 3,
        document: {
          ...storedDocument,
          experience: [
            { ...storedDocument.experience[0], technologies: undefined },
          ],
        },
      }),
      JSON.stringify({
        version: 3,
        document: { ...storedDocument, expertise: ['Analysis', 2] },
      }),
      JSON.stringify({
        version: 3,
        document: { ...storedDocument, languages: ['English', null] },
      }),
      JSON.stringify({
        version: 2,
        document: { ...version2Document, projects: null },
      }),
    ]

    for (const text of rejected) {
      expect(parseCv(text)).toEqual(unmatched)
    }
  })

  it('keeps a stored short month in version 3', () => {
    const kept = {
      ...storedDocument,
      experience: [{ ...storedDocument.experience[0], start: 'Jun 2018' }],
    }
    expect(parseCv(JSON.stringify({ version: 3, document: kept }))).toEqual({
      document: kept,
      matched: true,
    })
  })

  it('drops an extra field from the loaded document', () => {
    const loaded = parseCv(
      JSON.stringify({
        version: 3,
        note: 'outside',
        document: {
          ...storedDocument,
          projects: [],
          header: { ...storedDocument.header, links: [] },
          experience: [
            { ...storedDocument.experience[0], note: 'drop' },
            storedDocument.experience[1],
          ],
        },
      }),
    )

    expect(loaded).toEqual({ document: storedDocument, matched: true })
    expect(Object.hasOwn(loaded.document, 'projects')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'links')).toBe(false)
    expect(Object.hasOwn(loaded.document.experience[0], 'note')).toBe(false)
  })

  it('reads compact JSON and writes version 3 with two spaces', () => {
    const pretty = serializeCv(storedDocument)
    expect(pretty).toBe(
      JSON.stringify({ version: 3, document: storedDocument }, null, 2),
    )
    expect(parseCv(pretty)).toEqual({ document: storedDocument, matched: true })
    expect(
      parseCv(JSON.stringify({ version: 3, document: storedDocument })),
    ).toEqual({ document: storedDocument, matched: true })
  })
})

describe('saveCv and clearCv', () => {
  it('returns failure when setItem or removeItem throws', () => {
    expect(
      saveCv(
        {
          getItem: () => null,
          setItem() {
            throw new Error('quota')
          },
          removeItem() {},
        },
        storedDocument,
      ),
    ).toBe(false)

    expect(
      clearCv({
        getItem: () => null,
        setItem() {},
        removeItem() {
          throw new Error('blocked')
        },
      }),
    ).toBe(false)
  })

  it('uses one key for save and load, and clear removes that key', () => {
    const store = memoryStore()
    const key = savedKey(store)
    expect(saveCv(store, storedDocument)).toBe(true)
    expect(store.getItem(key)).toBe(serializeCv(storedDocument))
    expect(loadCv(store)).toEqual({ document: storedDocument, matched: true })

    expect(clearCv(store)).toBe(true)
    expect(store.keys()).toEqual(['leave-this-key'])
    expect(loadCv(store)).toEqual({ document: blankCvDocument, matched: true })
  })
})
