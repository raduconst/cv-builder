// Storage and a chosen JSON file are the same record: { version, document }.
// version sits beside the document. CvDocument has no version field.
// ExperienceRole.end stays a string. "" and "Present" are both kept.
// Version 3 is the current document, with the sections of the design.
// Version 1 had the same sections and is read with canonical job months.
// Version 2 (header links, projects, one graduation date) is mapped in memory.
// Loading an older record does not write or remove storage.
// A throw from the store is caught here.

import { canonicalMonthYear } from '../editor/jobDate.ts'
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
const RECORD_VERSION = 3
const VERSION_2 = 2
const VERSION_1 = 1

export interface CvStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface LoadedCv {
  document: CvDocument
  matched: boolean
}

interface Version2Project {
  id: string
  title: string
  url: string
  bullets: string[]
}

interface Version2Document {
  header: { name: string; email: string; links: Array<{ id: string; url: string }> }
  technicalProficiencies: TechnicalProficiency[]
  experience: Array<Omit<ExperienceRole, 'technologies'>>
  projects: Version2Project[]
  education: Array<{
    id: string
    credential: string
    institution: string
    graduated: string
  }>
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
  if (value.version === VERSION_2) return readVersion2(value.document)
  if (value.version === VERSION_1) {
    const document = readDocument(value.document)
    return document === null ? null : withCanonicalMonths(document)
  }
  return null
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

function readRole(
  value: unknown,
): Omit<ExperienceRole, 'technologies'> | null {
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

function readExperience(value: unknown): ExperienceRole | null {
  if (!isRecord(value)) return null
  const role = readRole(value)
  const { technologies } = value
  if (role === null || typeof technologies !== 'string') return null
  return { ...role, technologies }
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

function withCanonicalMonths(document: CvDocument): CvDocument {
  return {
    ...document,
    experience: document.experience.map((role) => ({
      ...role,
      start: canonicalMonthYear(role.start),
      end: canonicalMonthYear(role.end),
    })),
  }
}

function readVersion2(value: unknown): CvDocument | null {
  const document = readVersion2Document(value)
  if (document === null) return null
  return mapVersion2(document)
}

function readVersion2Document(value: unknown): Version2Document | null {
  if (!isRecord(value)) return null
  const header = readVersion2Header(value.header)
  const technicalProficiencies = readItems(
    value.technicalProficiencies,
    readProficiency,
  )
  const experience = readItems(value.experience, readRole)
  const projects = readItems(value.projects, readVersion2Project)
  const education = readItems(value.education, readVersion2Education)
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

function readVersion2Header(value: unknown): Version2Document['header'] | null {
  if (!isRecord(value)) return null
  const { name, email } = value
  const links = readItems(value.links, (item) => {
    if (!isRecord(item)) return null
    const { id, url } = item
    if (typeof id !== 'string' || typeof url !== 'string') return null
    return { id, url }
  })
  if (typeof name !== 'string' || typeof email !== 'string' || links === null) {
    return null
  }
  return { name, email, links }
}

function readVersion2Project(value: unknown): Version2Project | null {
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

function readVersion2Education(
  value: unknown,
): Version2Document['education'][number] | null {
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

// The stored version 2 string is left untouched. This builds the in-memory
// document. There is no Projects section any more, so each project keeps its
// text as a role (title and bullets) and its address as a link.
function mapVersion2(document: Version2Document): CvDocument {
  return {
    header: {
      name: document.header.name,
      title: '',
      location: '',
      email: document.header.email,
      phone: '',
    },
    summary: '',
    technicalProficiencies: document.technicalProficiencies,
    experience: [
      ...document.experience.map((role) => ({
        ...role,
        start: canonicalMonthYear(role.start),
        end: canonicalMonthYear(role.end),
        technologies: '',
      })),
      ...document.projects.map((project) => ({
        id: project.id,
        role: project.title,
        company: '',
        location: '',
        start: '',
        end: '',
        bullets: project.bullets,
        technologies: '',
      })),
    ],
    education: document.education.map((entry) => ({
      id: entry.id,
      credential: entry.credential,
      institution: entry.institution,
      start: '',
      end: graduationYear(entry.graduated),
    })),
    links: [
      ...document.header.links.map((link) => ({
        id: link.id,
        label: '',
        url: link.url,
      })),
      ...document.projects.flatMap((project) =>
        project.url.trim() === ''
          ? []
          : [{ id: `${project.id}-link`, label: project.title, url: project.url }],
      ),
    ],
    expertise: [],
    languages: [],
  }
}

// "June 2019" and "2019" both keep the year. Anything else is dropped.
function graduationYear(graduated: string): string {
  const year = graduated.trim().slice(-4)
  return /^\d{4}$/.test(year) ? year : ''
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
