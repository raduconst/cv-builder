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
      start: 'Jun 2018',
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
  links: [{ id: 'link-1', label: 'Notes', url: 'https://example.com' }],
  expertise: ['Analysis'],
  languages: ['English', 'French'],
} satisfies CvDocument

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
    expect(loadCv(memoryStore())).toEqual({
      document: blankCvDocument,
      matched: true,
    })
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
    store.setItem(keys[0], '{"version":')
    const writes = store.writes
    const removes = store.removes

    expect(loadCv(store)).toEqual(unmatched)
    expect(store.writes).toBe(writes)
    expect(store.removes).toBe(removes)
    expect(store.getItem(keys[0])).toBe('{"version":')
    expect(store.getItem('leave-this-key')).toBe('leave this')
  })
})

describe('parseCv', () => {
  it('rejects a record this version does not understand', () => {
    const header = {
      name: storedDocument.header.name,
      title: storedDocument.header.title,
      location: storedDocument.header.location,
      phone: storedDocument.header.phone,
    }
    const rejected = [
      '{"version":1,"document":',
      'null',
      '[]',
      '1',
      JSON.stringify({ document: storedDocument }),
      JSON.stringify({ version: '1', document: storedDocument }),
      JSON.stringify({ version: 2, document: storedDocument }),
      JSON.stringify({ version: 1, document: { ...storedDocument, header } }),
      JSON.stringify({
        version: 1,
        document: {
          ...storedDocument,
          experience: [
            { ...storedDocument.experience[0], end: 2024 },
            storedDocument.experience[1],
          ],
        },
      }),
      JSON.stringify({
        version: 1,
        document: { ...storedDocument, expertise: ['Analysis', 2] },
      }),
      JSON.stringify({
        version: 1,
        document: { ...storedDocument, languages: ['English', null] },
      }),
    ]

    for (const text of rejected) {
      expect(parseCv(text)).toEqual(unmatched)
    }
  })

  it('drops an extra field from the loaded document', () => {
    const loaded = parseCv(
      JSON.stringify({
        version: 1,
        note: 'outside',
        document: {
          ...storedDocument,
          nickname: 'outside-document',
          header: { ...storedDocument.header, nickname: 'Ada' },
          experience: [
            { ...storedDocument.experience[0], note: 'drop' },
            storedDocument.experience[1],
          ],
        },
      }),
    )

    expect(loaded).toEqual({ document: storedDocument, matched: true })
    expect(Object.hasOwn(loaded.document, 'nickname')).toBe(false)
    expect(Object.hasOwn(loaded.document.header, 'nickname')).toBe(false)
    expect(Object.hasOwn(loaded.document.experience[0], 'note')).toBe(false)
  })

  it('reads compact JSON and writes version 1 with two spaces', () => {
    const pretty = serializeCv(storedDocument)
    expect(pretty).toBe(
      JSON.stringify({ version: 1, document: storedDocument }, null, 2),
    )
    expect(parseCv(pretty)).toEqual({
      document: storedDocument,
      matched: true,
    })
    expect(
      parseCv(JSON.stringify({ version: 1, document: storedDocument })),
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
