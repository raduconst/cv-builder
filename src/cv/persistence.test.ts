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
    email: 'ada@example.com',
    links: [{ id: 'link-1', url: 'https://example.com' }],
  },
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
    },
    {
      id: 'role-open',
      role: 'Tutor',
      company: 'Home',
      location: 'London',
      start: 'June 2018',
      end: '',
      bullets: [''],
    },
  ],
  projects: [
    {
      id: 'project-1',
      title: 'Notes',
      url: 'https://example.com/notes',
      bullets: ['A short note'],
    },
  ],
  education: [
    {
      id: 'education-1',
      credential: 'Studies',
      institution: 'Home',
      graduated: '2019',
    },
  ],
} satisfies CvDocument

const legacyDocument = {
  header: {
    name: 'Ada Lovelace',
    title: 'Engineer',
    location: 'London',
    email: 'ada@example.com',
    phone: '555',
  },
  summary: 'Notes on the analytical engine.',
  technicalProficiencies: storedDocument.technicalProficiencies,
  experience: [
    {
      id: 'role-present',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'Jun 2018',
      end: 'Present',
      bullets: ['Shipped Sep 2020 notes'],
      technologies: 'TypeScript',
    },
    {
      id: 'role-open',
      role: 'Tutor',
      company: 'Home',
      location: 'London',
      start: 'Sept 2021',
      end: '',
      bullets: [''],
      technologies: '',
    },
    {
      id: 'role-sep',
      role: 'Writer',
      company: 'Press',
      location: 'London',
      start: 'Sep 2016',
      end: 'Jul 2018',
      bullets: ['Left the Sep draft'],
      technologies: 'Ink',
    },
  ],
  education: [
    {
      id: 'end-only',
      credential: 'Studies',
      institution: 'Home',
      start: '',
      end: 'Jul 2019',
    },
    {
      id: 'both',
      credential: 'Degree',
      institution: 'School',
      start: '2016',
      end: '2019',
    },
    {
      id: 'start-only',
      credential: 'Course',
      institution: 'Lab',
      start: '2014',
      end: ' ',
    },
    {
      id: 'year',
      credential: 'Reading',
      institution: 'Home',
      start: '  ',
      end: ' 2019 ',
    },
    {
      id: 'padded-month',
      credential: 'Studio',
      institution: 'Atelier',
      start: '\n',
      end: ' Sep 2018 ',
    },
  ],
  links: [
    { id: 'link-1', label: 'Notes', url: 'https://example.com' },
    { id: 'link-empty', label: 'Empty', url: '  ' },
    { id: 'link-2', label: 'Code', url: ' github.com/ada ' },
  ],
  expertise: ['Analysis'],
  languages: ['English', 'French'],
  projects: [
    {
      id: 'ignored',
      title: 'No',
      url: 'https://no.example',
      bullets: ['Do not keep this'],
    },
  ],
}

const mappedLegacy = {
  header: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    links: [
      { id: 'link-1', url: 'https://example.com' },
      { id: 'link-2', url: ' github.com/ada ' },
    ],
  },
  technicalProficiencies: storedDocument.technicalProficiencies,
  experience: [
    {
      id: 'role-present',
      role: 'Engineer',
      company: 'Analytical Engines',
      location: 'London',
      start: 'June 2018',
      end: 'Present',
      bullets: ['Shipped Sep 2020 notes'],
    },
    {
      id: 'role-open',
      role: 'Tutor',
      company: 'Home',
      location: 'London',
      start: 'Sept 2021',
      end: '',
      bullets: [''],
    },
    {
      id: 'role-sep',
      role: 'Writer',
      company: 'Press',
      location: 'London',
      start: 'Sept 2016',
      end: 'July 2018',
      bullets: ['Left the Sep draft'],
    },
  ],
  projects: [],
  education: [
    {
      id: 'end-only',
      credential: 'Studies',
      institution: 'Home',
      graduated: 'July 2019',
    },
    {
      id: 'both',
      credential: 'Degree',
      institution: 'School',
      graduated: '',
    },
    {
      id: 'start-only',
      credential: 'Course',
      institution: 'Lab',
      graduated: '',
    },
    {
      id: 'year',
      credential: 'Reading',
      institution: 'Home',
      graduated: '2019',
    },
    {
      id: 'padded-month',
      credential: 'Studio',
      institution: 'Atelier',
      graduated: 'Sept 2018',
    },
  ],
} satisfies CvDocument

const legacyText = `{"version":1,"note":"keep","document":${JSON.stringify(legacyDocument)}}`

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

function savedKeys(store: MemoryStore, before: ReadonlySet<string>): string[] {
  return store.keys().filter((key) => !before.has(key))
}

describe('loadCv', () => {
  it('matches blank when nothing is stored', () => {
    const store = memoryStore()
    expect(loadCv(store)).toEqual({
      document: blankCvDocument,
      matched: true,
    })
    expect(store.writes).toBe(0)
    expect(store.removes).toBe(0)
    expect(store.keys()).toEqual([])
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

  it('maps a version 1 record and leaves the stored string byte for byte', () => {
    const store = memoryStore()
    store.setItem('leave-this-key', 'leave this')
    const before = new Set(store.keys())
    expect(saveCv(store, blankCvDocument)).toBe(true)
    const keys = savedKeys(store, before)
    expect(keys).toHaveLength(1)
    store.setItem(keys[0], legacyText)
    const writes = store.writes
    const removes = store.removes

    const loaded = loadCv(store)
    expect(loaded).toEqual({ document: mappedLegacy, matched: true })
    expect(store.getItem(keys[0])).toBe(legacyText)
    expect(store.writes).toBe(writes)
    expect(store.removes).toBe(removes)
    expect(store.getItem('leave-this-key')).toBe('leave this')
    expect(serializeCv(loaded.document)).not.toBe(legacyText)
    expect(Object.hasOwn(loaded.document, 'summary')).toBe(false)
    expect(Object.hasOwn(loaded.document, 'expertise')).toBe(false)
    expect(Object.hasOwn(loaded.document, 'languages')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'title')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'location')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'phone')).toBe(false)
    expect(Object.hasOwn(loaded.document.experience[0], 'technologies')).toBe(
      false,
    )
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
    store.setItem('leave-this-key', 'leave this')
    const before = new Set(store.keys())
    expect(saveCv(store, storedDocument)).toBe(true)
    const keys = savedKeys(store, before)
    expect(keys).toHaveLength(1)
    const rejectedText = '{"version":1,"document":{"header":{}}}'
    store.setItem(keys[0], rejectedText)
    const writes = store.writes
    const removes = store.removes

    expect(loadCv(store)).toEqual(unmatched)
    expect(store.writes).toBe(writes)
    expect(store.removes).toBe(removes)
    expect(store.getItem(keys[0])).toBe(rejectedText)
    expect(store.getItem('leave-this-key')).toBe('leave this')
  })
})

describe('parseCv', () => {
  it('rejects a record this version does not understand', () => {
    const rejected = [
      '{"version":1,"document":',
      'null',
      '[]',
      '1',
      JSON.stringify({ document: storedDocument }),
      JSON.stringify({ version: '1', document: legacyDocument }),
      JSON.stringify({ version: '2', document: storedDocument }),
      JSON.stringify({ version: 0, document: storedDocument }),
      JSON.stringify({ version: 3, document: storedDocument }),
      JSON.stringify({ version: 2, document: legacyDocument }),
      JSON.stringify({ version: 1, document: storedDocument }),
      JSON.stringify({
        version: 2,
        document: { ...storedDocument, projects: null },
      }),
      JSON.stringify({
        version: 2,
        document: {
          ...storedDocument,
          experience: [
            { ...storedDocument.experience[0], end: 2024 },
            storedDocument.experience[1],
          ],
        },
      }),
      JSON.stringify({
        version: 2,
        document: {
          ...storedDocument,
          education: [
            {
              id: 'education-1',
              credential: 'Studies',
              institution: 'Home',
              start: '2016',
              end: '2019',
            },
          ],
        },
      }),
      JSON.stringify({
        version: 2,
        document: {
          ...storedDocument,
          projects: [
            { ...storedDocument.projects[0], bullets: ['A short note', 2] },
          ],
        },
      }),
      JSON.stringify({
        version: 1,
        document: {
          ...legacyDocument,
          experience: legacyDocument.experience.map((role) => ({
            id: role.id,
            role: role.role,
            company: role.company,
            location: role.location,
            start: role.start,
            end: role.end,
            bullets: role.bullets,
          })),
        },
      }),
      JSON.stringify({
        version: 1,
        document: { ...legacyDocument, expertise: ['Analysis', 2] },
      }),
      JSON.stringify({
        version: 1,
        document: { ...legacyDocument, languages: ['English', null] },
      }),
    ]

    for (const text of rejected) {
      expect(parseCv(text)).toEqual(unmatched)
    }
  })

  it('maps version 1 and reads version 2 without rewriting a stored Jun', () => {
    expect(parseCv(legacyText)).toEqual({
      document: mappedLegacy,
      matched: true,
    })
    expect(parseCv(JSON.stringify({ version: 1, document: legacyDocument }))).toEqual({
      document: mappedLegacy,
      matched: true,
    })

    const kept = {
      ...storedDocument,
      experience: [
        { ...storedDocument.experience[0], start: 'Jun 2018' },
        storedDocument.experience[1],
      ],
    }
    expect(parseCv(JSON.stringify({ version: 2, document: kept }))).toEqual({
      document: kept,
      matched: true,
    })
  })

  it('drops an extra field from the loaded document', () => {
    const loaded = parseCv(
      JSON.stringify({
        version: 2,
        note: 'outside',
        document: {
          ...storedDocument,
          summary: 'drop me',
          nickname: 'outside-document',
          header: { ...storedDocument.header, title: 'Engineer', phone: '555' },
          experience: [
            {
              ...storedDocument.experience[0],
              technologies: 'TypeScript',
              note: 'drop',
            },
            storedDocument.experience[1],
          ],
        },
      }),
    )

    expect(loaded).toEqual({ document: storedDocument, matched: true })
    expect(Object.hasOwn(loaded.document, 'nickname')).toBe(false)
    expect(Object.hasOwn(loaded.document, 'summary')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'title')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'phone')).toBe(false)
    expect(Object.hasOwn(loaded.document.experience[0], 'technologies')).toBe(
      false,
    )
    expect(Object.hasOwn(loaded.document.experience[0], 'note')).toBe(false)
  })

  it('reads compact JSON and writes version 2 with two spaces', () => {
    const pretty = serializeCv(storedDocument)
    expect(pretty).toBe(
      JSON.stringify({ version: 2, document: storedDocument }, null, 2),
    )
    expect(parseCv(pretty)).toEqual({
      document: storedDocument,
      matched: true,
    })
    expect(
      parseCv(JSON.stringify({ version: 2, document: storedDocument })),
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
    store.setItem('leave-this-key', 'leave this')
    const before = new Set(store.keys())

    expect(saveCv(store, storedDocument)).toBe(true)
    const keys = savedKeys(store, before)
    expect(keys).toHaveLength(1)
    expect(store.getItem(keys[0])).toBe(serializeCv(storedDocument))

    expect(loadCv(store)).toEqual({ document: storedDocument, matched: true })
    expect(savedKeys(store, before)).toEqual(keys)

    expect(clearCv(store)).toBe(true)
    expect(store.keys()).toEqual(['leave-this-key'])
    expect(store.getItem(keys[0])).toBeNull()
    expect(loadCv(store)).toEqual({
      document: blankCvDocument,
      matched: true,
    })
  })
})
