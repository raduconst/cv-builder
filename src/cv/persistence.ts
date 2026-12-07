// Storage and a chosen JSON file are the same record: { version, document }.
// version sits beside the document. CvDocument has no version field.
// ExperienceRole.end stays a string. "" and "Present" are both kept.
// Version 2 is the current document. Version 1 is mapped in memory.
// Loading a version 1 record does not write or remove storage.
// A throw from the store is caught here.

import { canonicalMonthYear } from '../editor/jobDate.ts'
import {
  blankCvDocument,
  type CvDocument,
  type CvHeader,
  type CvLink,
  type EducationEntry,
  type ExperienceRole,
  type ProjectEntry,
  type TechnicalProficiency,
} from './document.ts'

const STORAGE_KEY = 'cv-builder'
const RECORD_VERSION = 2
const LEGACY_VERSION = 1

export interface CvStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface LoadedCv {
  document: CvDocument
  matched: boolean
}

interface LegacyLink {
  id: string
  label: string
  url: string
}

interface LegacyDocument {
  header: {
    name: string
    title: string
    location: string
    email: string
    phone: string
  }
  summary: string
  technicalProficiencies: TechnicalProficiency[]
  experience: Array<ExperienceRole & { technologies: string }>
  education: Array<{
    id: string
    credential: string
    institution: string
    start: string
    end: string
  }>
  links: LegacyLink[]
  expertise: string[]
  languages: string[]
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
  if (value.version === RECORD_VERSION) return readDocument(value.document)
  if (value.version === LEGACY_VERSION) return readLegacy(value.document)
  return null
}

function readDocument(value: unknown): CvDocument | null {
  if (!isRecord(value)) return null
  const header = readHeader(value.header)
  const technicalProficiencies = readItems(
    value.technicalProficiencies,
    readProficiency,
  )
  const experience = readItems(value.experience, readExperience)
  const projects = readItems(value.projects, readProject)
  const education = readItems(value.education, readEducation)
  if (
    header === null ||
    technicalProficiencies === null ||
    experience === null ||
    projects === null ||
    education === null
  ) {
    return null
  }
  return { header, technicalProficiencies, experience, projects, education }
}

function readHeader(value: unknown): CvHeader | null {
  if (!isRecord(value)) return null
  const { name, email } = value
  const links = readItems(value.links, readLink)
  if (typeof name !== 'string' || typeof email !== 'string' || links === null) {
    return null
  }
  return { name, email, links }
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
  const { id, role, company, location, start, end, bullets } = value
  const readBullets = readStrings(bullets)
  if (
    typeof id !== 'string' ||
    typeof role !== 'string' ||
    typeof company !== 'string' ||
    typeof location !== 'string' ||
    typeof start !== 'string' ||
    typeof end !== 'string' ||
    readBullets === null
  ) {
    return null
  }
  return { id, role, company, location, start, end, bullets: readBullets }
}

function readProject(value: unknown): ProjectEntry | null {
  if (!isRecord(value)) return null
  const { id, title, url, bullets } = value
  const readBullets = readStrings(bullets)
  if (
    typeof id !== 'string' ||
    typeof title !== 'string' ||
    typeof url !== 'string' ||
    readBullets === null
  ) {
    return null
  }
  return { id, title, url, bullets: readBullets }
}

function readEducation(value: unknown): EducationEntry | null {
  if (!isRecord(value)) return null
  const { id, credential, institution, graduated } = value
  if (
    typeof id !== 'string' ||
    typeof credential !== 'string' ||
    typeof institution !== 'string' ||
    typeof graduated !== 'string'
  ) {
    return null
  }
  return { id, credential, institution, graduated }
}

function readLink(value: unknown): CvLink | null {
  if (!isRecord(value)) return null
  const { id, url } = value
  if (typeof id !== 'string' || typeof url !== 'string') return null
  return { id, url }
}

function readLegacy(value: unknown): CvDocument | null {
  const legacy = readLegacyDocument(value)
  if (legacy === null) return null
  return mapLegacyDocument(legacy)
}

function readLegacyDocument(value: unknown): LegacyDocument | null {
  if (!isRecord(value)) return null
  const header = readLegacyHeader(value.header)
  const { summary } = value
  const technicalProficiencies = readItems(
    value.technicalProficiencies,
    readProficiency,
  )
  const experience = readItems(value.experience, readLegacyExperience)
  const education = readItems(value.education, readLegacyEducation)
  const links = readItems(value.links, readLegacyLink)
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

function readLegacyHeader(value: unknown): LegacyDocument['header'] | null {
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

function readLegacyExperience(
  value: unknown,
): LegacyDocument['experience'][number] | null {
  if (!isRecord(value)) return null
  const role = readExperience(value)
  const { technologies } = value
  if (role === null || typeof technologies !== 'string') return null
  return { ...role, technologies }
}

function readLegacyEducation(
  value: unknown,
): LegacyDocument['education'][number] | null {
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

function readLegacyLink(value: unknown): LegacyLink | null {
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

// The stored version 1 string is left untouched. This builds the in-memory document.
function mapLegacyDocument(legacy: LegacyDocument): CvDocument {
  return {
    header: {
      name: legacy.header.name,
      email: legacy.header.email,
      links: legacy.links.flatMap((link) =>
        link.url.trim() === '' ? [] : [{ id: link.id, url: link.url }],
      ),
    },
    technicalProficiencies: legacy.technicalProficiencies,
    experience: legacy.experience.map((role) => ({
      id: role.id,
      role: role.role,
      company: role.company,
      location: role.location,
      start: canonicalMonthYear(role.start),
      end: canonicalMonthYear(role.end),
      bullets: role.bullets,
    })),
    projects: [],
    education: legacy.education.map((entry) => ({
      id: entry.id,
      credential: entry.credential,
      institution: entry.institution,
      graduated: mappedGraduation(entry.start, entry.end),
    })),
  }
}

function mappedGraduation(start: string, end: string): string {
  const opened = start.trim()
  const closed = end.trim()
  if (opened !== '' || closed === '') return ''
  return canonicalMonthYear(closed)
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
