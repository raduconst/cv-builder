// Storage and a chosen JSON file are the same record: { version, document }.
// version sits beside the document. CvDocument has no version field.
// ExperienceRole.end stays a string. "" and "Present" are both kept.
// Dates are not interpreted. A throw from the store is caught here.

import {
  blankCvDocument,
  type CvDocument,
  type CvHeader,
  type CvLink,
  type EducationEntry,
  type ExperienceRole,
  type TechnicalProficiency,
} from './document.ts'

const STORAGE_KEY = 'cv-builder'
const RECORD_VERSION = 1

export interface CvStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface LoadedCv {
  document: CvDocument
  matched: boolean
}

function rejected(): LoadedCv {
  return { document: blankCvDocument, matched: false }
}

export function serializeCv(document: CvDocument): string {
  return JSON.stringify({ version: RECORD_VERSION, document }, null, 2)
}

export function parseCv(text: string): LoadedCv {
  try {
    const document = readRecord(JSON.parse(text))
    if (document === null) return rejected()
    return { document, matched: true }
  } catch {
    return rejected()
  }
}

export function loadCv(store: CvStore): LoadedCv {
  try {
    const stored = store.getItem(STORAGE_KEY)
    if (stored === null) return { document: blankCvDocument, matched: true }
    return parseCv(stored)
  } catch {
    return rejected()
  }
}

export function saveCv(store: CvStore, document: CvDocument): boolean {
  try {
    store.setItem(STORAGE_KEY, serializeCv(document))
    return true
  } catch {
    return false
  }
}

export function clearCv(store: CvStore): boolean {
  try {
    store.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readRecord(value: unknown): CvDocument | null {
  if (!isRecord(value)) return null
  if (value.version !== RECORD_VERSION) return null
  return readDocument(value.document)
}

function readDocument(value: unknown): CvDocument | null {
  if (!isRecord(value)) return null
  const header = readHeader(value.header)
  const { summary } = value
  const technicalProficiencies = readItems(
    value.technicalProficiencies,
    readProficiency,
  )
  const experience = readItems(value.experience, readExperience)
  const education = readItems(value.education, readEducation)
  const links = readItems(value.links, readLink)
  const expertise = readStrings(value.expertise)
  const languages = readStrings(value.languages)
  if (
    header === null ||
    typeof summary !== 'string' ||
    technicalProficiencies === null ||
    experience === null ||
    education === null ||
    links === null ||
    expertise === null ||
    languages === null
  ) {
    return null
  }
  return {
    header,
    summary,
    technicalProficiencies,
    experience,
    education,
    links,
    expertise,
    languages,
  }
}

function readHeader(value: unknown): CvHeader | null {
  if (!isRecord(value)) return null
  const { name, title, location, email, phone } = value
  if (
    typeof name !== 'string' ||
    typeof title !== 'string' ||
    typeof location !== 'string' ||
    typeof email !== 'string' ||
    typeof phone !== 'string'
  ) {
    return null
  }
  return { name, title, location, email, phone }
}

function readProficiency(value: unknown): TechnicalProficiency | null {
  if (!isRecord(value)) return null
  const { id, label, skills } = value
  if (
    typeof id !== 'string' ||
    typeof label !== 'string' ||
    typeof skills !== 'string'
  ) {
    return null
  }
  return { id, label, skills }
}

function readExperience(value: unknown): ExperienceRole | null {
  if (!isRecord(value)) return null
  const { id, role, company, location, start, end, bullets, technologies } =
    value
  const readBullets = readStrings(bullets)
  if (
    typeof id !== 'string' ||
    typeof role !== 'string' ||
    typeof company !== 'string' ||
    typeof location !== 'string' ||
    typeof start !== 'string' ||
    typeof end !== 'string' ||
    readBullets === null ||
    typeof technologies !== 'string'
  ) {
    return null
  }
  return {
    id,
    role,
    company,
    location,
    start,
    end,
    bullets: readBullets,
    technologies,
  }
}

function readEducation(value: unknown): EducationEntry | null {
  if (!isRecord(value)) return null
  const { id, credential, institution, start, end } = value
  if (
    typeof id !== 'string' ||
    typeof credential !== 'string' ||
    typeof institution !== 'string' ||
    typeof start !== 'string' ||
    typeof end !== 'string'
  ) {
    return null
  }
  return { id, credential, institution, start, end }
}

function readLink(value: unknown): CvLink | null {
  if (!isRecord(value)) return null
  const { id, label, url } = value
  if (
    typeof id !== 'string' ||
    typeof label !== 'string' ||
    typeof url !== 'string'
  ) {
    return null
  }
  return { id, label, url }
}

function readItems<T>(
  value: unknown,
  readItem: (item: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(value)) return null
  const items: T[] = []
  for (const item of value) {
    const read = readItem(item)
    if (read === null) return null
    items.push(read)
  }
  return items
}

function readStrings(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  const items: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') return null
    items.push(item)
  }
  return items
}
