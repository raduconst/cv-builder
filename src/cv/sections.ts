import type {
  CvDocument,
  CvHeader,
  EducationEntry,
  ExperienceRole,
  ProjectEntry,
  TechnicalProficiency,
} from './document.ts'
import { canonicalMonthYear } from '../editor/jobDate.ts'

export interface ContactItem {
  text: string
  href: string
}

export interface HeaderView {
  name: string | null
  contact: ContactItem[]
}

export interface ExperienceView {
  headline: string | null
  dates: string | null
  bullets: string[]
}

export interface ProjectView {
  title: string | null
  url: ContactItem | null
  bullets: string[]
}

export interface EducationView {
  institution: string | null
  credential: string | null
  line: string | null
  graduated: string | null
}

export interface CvSections {
  header: HeaderView | null
  skills: string[] | null
  experience: ExperienceView[] | null
  projects: ProjectView[] | null
  education: EducationView[] | null
}

const HTTP = 'http://'
const HTTPS = 'https://'

function text(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function texts(values: readonly string[]): string[] {
  const kept: string[] = []
  for (const value of values) {
    const trimmed = text(value)
    if (trimmed !== null) kept.push(trimmed)
  }
  return kept
}

function nullIfEmpty<T>(items: readonly T[]): T[] | null {
  return items.length === 0 ? null : [...items]
}

function compact<T>(items: readonly (T | null)[]): T[] | null {
  const kept: T[] = []
  for (const item of items) {
    if (item !== null) kept.push(item)
  }
  return nullIfEmpty(kept)
}

// Display text drops a leading http:// or https:// and one trailing slash.
// The href keeps a stored scheme. A scheme-less value uses https:// and the
// trimmed stored text. The stored URL is not rewritten.
function linkDisplay(url: string): ContactItem | null {
  const stored = url.trim()
  if (stored === '') return null
  let visible = stored
  let href = stored
  if (stored.startsWith(HTTPS)) {
    visible = stored.slice(HTTPS.length)
  } else if (stored.startsWith(HTTP)) {
    visible = stored.slice(HTTP.length)
  } else {
    href = `${HTTPS}${stored}`
  }
  if (visible.endsWith('/')) visible = visible.slice(0, -1)
  if (visible === '') return null
  return { text: visible, href }
}

function shownDate(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  return canonicalMonthYear(trimmed)
}

// A missing side is omitted. Present is an end value.
function dateSpan(start: string | null, end: string | null): string | null {
  if (start !== null && end !== null) return `${start} \u2013 ${end}`
  return start ?? end
}

function proficiencyLine(group: TechnicalProficiency): string | null {
  const label = text(group.label)
  const skills = text(group.skills)
  if (label !== null && skills !== null) return `${label}: ${skills}`
  return label ?? skills
}

function contactItems(header: CvHeader): ContactItem[] {
  const items: ContactItem[] = []
  const email = text(header.email)
  if (email !== null) items.push({ text: email, href: `mailto:${email}` })
  for (const link of header.links) {
    const display = linkDisplay(link.url)
    if (display !== null) items.push(display)
  }
  return items
}

function headerView(header: CvHeader): HeaderView | null {
  const name = text(header.name)
  const contact = contactItems(header)
  if (name === null && contact.length === 0) return null
  return { name, contact }
}

// "Role, Company – City". Location alone is the location.
// The en dash is appended only when a location follows a role or a company.
function experienceHeadline(
  role: string | null,
  company: string | null,
  location: string | null,
): string | null {
  let headline: string | null
  if (role !== null && company !== null) headline = `${role}, ${company}`
  else headline = role ?? company
  if (location === null) return headline
  if (headline === null) return location
  return `${headline} \u2013 ${location}`
}

function experienceView(entry: ExperienceRole): ExperienceView | null {
  const headline = experienceHeadline(
    text(entry.role),
    text(entry.company),
    text(entry.location),
  )
  const dates = dateSpan(shownDate(entry.start), shownDate(entry.end))
  const bullets = texts(entry.bullets)
  if (headline === null && dates === null && bullets.length === 0) return null
  return { headline, dates, bullets }
}

function projectView(entry: ProjectEntry): ProjectView | null {
  const title = text(entry.title)
  const url = linkDisplay(entry.url)
  const bullets = texts(entry.bullets)
  if (title === null && url === null && bullets.length === 0) return null
  return { title, url, bullets }
}

// "Institution – Credential", with a missing side omitted.
function educationLine(
  institution: string | null,
  credential: string | null,
): string | null {
  if (institution !== null && credential !== null) {
    return `${institution} \u2013 ${credential}`
  }
  return institution ?? credential
}

function educationView(entry: EducationEntry): EducationView | null {
  const institution = text(entry.institution)
  const credential = text(entry.credential)
  const line = educationLine(institution, credential)
  const graduated = shownDate(entry.graduated)
  if (institution === null && credential === null && graduated === null) {
    return null
  }
  return { institution, credential, line, graduated }
}

export function cvSections(document: CvDocument): CvSections {
  return {
    header: headerView(document.header),
    skills: compact(document.technicalProficiencies.map(proficiencyLine)),
    experience: compact(document.experience.map(experienceView)),
    projects: compact(document.projects.map(projectView)),
    education: compact(document.education.map(educationView)),
  }
}
