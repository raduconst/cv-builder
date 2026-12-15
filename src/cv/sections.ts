import type {
  CvDocument,
  CvHeader,
  CvLink,
  EducationEntry,
  ExperienceRole,
  TechnicalProficiency,
} from './document.ts'
import { canonicalMonthYear } from '../editor/jobDate.ts'

export type ContactKind = 'location' | 'email' | 'phone'

export interface ContactItem {
  kind: ContactKind
  text: string
  href: string | null
}

export interface HeaderView {
  name: string | null
  title: string | null
  contact: ContactItem[]
}

export interface ExperienceView {
  // "Role · Company", with a missing side omitted.
  headline: string | null
  location: string | null
  dates: string | null
  bullets: string[]
  technologies: string | null
}

export interface EducationView {
  credential: string | null
  // Institution and years, already joined with " · ".
  rest: string | null
}

export interface LinkView {
  text: string
  href: string | null
}

export interface CvSections {
  header: HeaderView | null
  summary: string | null
  technicalProficiencies: string[] | null
  experience: ExperienceView[] | null
  education: EducationView[] | null
  links: LinkView[] | null
  expertise: string[] | null
  languages: string[] | null
}

const HTTP = 'http://'
const HTTPS = 'https://'
const DOT = ' · '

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

function joined(parts: readonly (string | null)[], separator: string): string | null {
  const kept = parts.filter((part): part is string => part !== null)
  return kept.length === 0 ? null : kept.join(separator)
}

// Display text drops a leading http:// or https:// and one trailing slash.
// The href keeps a stored scheme. A scheme-less value uses https:// and the
// trimmed stored text. The stored URL is not rewritten.
function linkDisplay(url: string): { text: string; href: string } | null {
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
function dateSpan(
  start: string | null,
  end: string | null,
  dash: string,
): string | null {
  if (start !== null && end !== null) return `${start}${dash}${end}`
  return start ?? end
}

function proficiencyLine(group: TechnicalProficiency): string | null {
  const label = text(group.label)
  const skills = text(group.skills)
  if (label !== null && skills !== null) return `${label}: ${skills}`
  return label ?? skills
}

// Location, then email, then phone, as in the design.
function contactItems(header: CvHeader): ContactItem[] {
  const items: ContactItem[] = []
  const location = text(header.location)
  const email = text(header.email)
  const phone = text(header.phone)
  if (location !== null) items.push({ kind: 'location', text: location, href: null })
  if (email !== null) {
    items.push({ kind: 'email', text: email, href: `mailto:${email}` })
  }
  if (phone !== null) items.push({ kind: 'phone', text: phone, href: null })
  return items
}

function headerView(header: CvHeader): HeaderView | null {
  const name = text(header.name)
  const title = text(header.title)
  const contact = contactItems(header)
  if (name === null && title === null && contact.length === 0) return null
  return { name, title, contact }
}

function experienceView(entry: ExperienceRole): ExperienceView | null {
  const headline = joined([text(entry.role), text(entry.company)], DOT)
  const location = text(entry.location)
  const dates = dateSpan(shownDate(entry.start), shownDate(entry.end), ' – ')
  const bullets = texts(entry.bullets)
  const technologies = text(entry.technologies)
  if (
    headline === null &&
    location === null &&
    dates === null &&
    bullets.length === 0 &&
    technologies === null
  ) {
    return null
  }
  return { headline, location, dates, bullets, technologies }
}

function educationView(entry: EducationEntry): EducationView | null {
  const credential = text(entry.credential)
  const years = dateSpan(text(entry.start), text(entry.end), '–')
  const rest = joined([text(entry.institution), years], DOT)
  if (credential === null && rest === null) return null
  return { credential, rest }
}

// The design shows the link's address. A link with no address shows its label.
function linkView(link: CvLink): LinkView | null {
  const display = linkDisplay(link.url)
  if (display !== null) return display
  const label = text(link.label)
  return label === null ? null : { text: label, href: null }
}

export function cvSections(document: CvDocument): CvSections {
  return {
    header: headerView(document.header),
    summary: text(document.summary),
    technicalProficiencies: compact(
      document.technicalProficiencies.map(proficiencyLine),
    ),
    experience: compact(document.experience.map(experienceView)),
    education: compact(document.education.map(educationView)),
    links: compact(document.links.map(linkView)),
    expertise: nullIfEmpty(texts(document.expertise)),
    languages: nullIfEmpty(texts(document.languages)),
  }
}
