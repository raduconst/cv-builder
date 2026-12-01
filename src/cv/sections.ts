import type {
  CvDocument,
  CvHeader,
  CvLink,
  EducationEntry,
  ExperienceRole,
  TechnicalProficiency,
} from './document.ts'

export interface ContactItem {
  text: string
  href: string | null
}

export interface HeaderView {
  name: string | null
  title: string | null
  contact: ContactItem[]
}

export interface ExperienceView {
  title: string | null
  dates: string | null
  bullets: string[]
  technologies: string | null
}

export interface EducationView {
  credential: string | null
  institution: string | null
  years: string | null
}

export interface LinkView {
  label: string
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

// A missing side is omitted. A missing end is left missing.
function dateSpan(start: string, end: string): string | null {
  const opened = text(start)
  const closed = text(end)
  if (opened !== null && closed !== null) return `${opened} to ${closed}`
  return opened ?? closed
}

function commaList(parts: readonly string[]): string | null {
  const kept = texts(parts)
  return kept.length === 0 ? null : kept.join(', ')
}

function proficiencyLine(group: TechnicalProficiency): string | null {
  const label = text(group.label)
  const skills = text(group.skills)
  if (label !== null && skills !== null) return `${label}: ${skills}`
  return label ?? skills
}

function contactItems(header: CvHeader): ContactItem[] {
  const items: ContactItem[] = []
  const location = text(header.location)
  const email = text(header.email)
  const phone = text(header.phone)
  if (location !== null) items.push({ text: location, href: null })
  if (email !== null) items.push({ text: email, href: `mailto:${email}` })
  if (phone !== null) items.push({ text: phone, href: null })
  return items
}

function headerView(header: CvHeader): HeaderView | null {
  const name = text(header.name)
  const title = text(header.title)
  const contact = contactItems(header)
  if (name === null && title === null && contact.length === 0) return null
  return { name, title, contact }
}

function experienceView(role: ExperienceRole): ExperienceView | null {
  const title = commaList([role.role, role.company, role.location])
  const dates = dateSpan(role.start, role.end)
  const bullets = texts(role.bullets)
  const technologies = text(role.technologies)
  if (
    title === null &&
    dates === null &&
    bullets.length === 0 &&
    technologies === null
  ) {
    return null
  }
  return { title, dates, bullets, technologies }
}

function educationView(entry: EducationEntry): EducationView | null {
  const credential = text(entry.credential)
  const institution = text(entry.institution)
  const years = dateSpan(entry.start, entry.end)
  if (credential === null && institution === null && years === null) return null
  return { credential, institution, years }
}

function linkView(link: CvLink): LinkView | null {
  const label = text(link.label)
  if (label === null) return null
  return { label, href: text(link.url) }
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
