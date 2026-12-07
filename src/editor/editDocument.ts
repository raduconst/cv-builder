import type { CvDocument, CvLink, ProjectEntry } from '../cv/document.ts'
import {
  PRESENT,
  composeJobDate,
  parseJobDate,
  type MonthName,
} from './jobDate.ts'

// Each function returns a new document and leaves the given document unchanged.

export type MoveDirection = 'up' | 'down'

export interface GraduationDate {
  month: MonthName | ''
  year: string
}

export function setHeaderField(
  document: CvDocument,
  field: 'name' | 'email',
  value: string,
): CvDocument {
  return { ...document, header: { ...document.header, [field]: value } }
}

export function appendLink(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    header: {
      ...document.header,
      links: [...document.header.links, { id: createId(), url: '' }],
    },
  }
}

export function removeLink(document: CvDocument, id: string): CvDocument {
  return {
    ...document,
    header: {
      ...document.header,
      links: removeById(document.header.links, id),
    },
  }
}

export function moveLink(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    header: {
      ...document.header,
      links: moveById(document.header.links, id, direction),
    },
  }
}

export function setLinkUrl(
  document: CvDocument,
  id: string,
  url: string,
): CvDocument {
  return mapLink(document, id, (link) => ({ ...link, url }))
}

export function appendProficiency(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    technicalProficiencies: [
      ...document.technicalProficiencies,
      { id: createId(), label: '', skills: '' },
    ],
  }
}

export function removeProficiency(document: CvDocument, id: string): CvDocument {
  return {
    ...document,
    technicalProficiencies: removeById(document.technicalProficiencies, id),
  }
}

export function moveProficiency(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    technicalProficiencies: moveById(
      document.technicalProficiencies,
      id,
      direction,
    ),
  }
}

export function setProficiencyField(
  document: CvDocument,
  id: string,
  field: 'label' | 'skills',
  value: string,
): CvDocument {
  return {
    ...document,
    technicalProficiencies: updateById(
      document.technicalProficiencies,
      id,
      (item) => withField(item, field, value),
    ),
  }
}

export function appendRole(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    experience: [
      ...document.experience,
      {
        id: createId(),
        role: '',
        company: '',
        location: '',
        start: '',
        end: '',
        bullets: [],
      },
    ],
  }
}

export function removeRole(document: CvDocument, id: string): CvDocument {
  return { ...document, experience: removeById(document.experience, id) }
}

export function moveRole(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    experience: moveById(document.experience, id, direction),
  }
}

export function setRoleField(
  document: CvDocument,
  id: string,
  field: 'role' | 'company' | 'location',
  value: string,
): CvDocument {
  return mapRole(document, id, (role) => withField(role, field, value))
}

export function setRoleStart(
  document: CvDocument,
  id: string,
  month: string,
  year: string,
): CvDocument {
  return mapRole(document, id, (role) => ({
    ...role,
    start: composeJobDate(month, year),
  }))
}

// Checked stores Present. Unchecked stores "Mon YYYY", or "" when either part is missing.
export function setRoleEnd(
  document: CvDocument,
  id: string,
  present: boolean,
  month: string,
  year: string,
): CvDocument {
  return mapRole(document, id, (role) => ({
    ...role,
    end: present ? PRESENT : composeJobDate(month, year),
  }))
}

export function appendBullet(document: CvDocument, roleId: string): CvDocument {
  return mapRole(document, roleId, (role) => ({
    ...role,
    bullets: [...role.bullets, ''],
  }))
}

export function removeBullet(
  document: CvDocument,
  roleId: string,
  index: number,
): CvDocument {
  return mapRole(document, roleId, (role) => ({
    ...role,
    bullets: removeAt(role.bullets, index),
  }))
}

export function moveBullet(
  document: CvDocument,
  roleId: string,
  index: number,
  direction: MoveDirection,
): CvDocument {
  return mapRole(document, roleId, (role) => ({
    ...role,
    bullets: moveItem(role.bullets, index, direction),
  }))
}

export function appendProject(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    projects: [
      ...document.projects,
      { id: createId(), title: '', url: '', bullets: [] },
    ],
  }
}

export function removeProject(document: CvDocument, id: string): CvDocument {
  return { ...document, projects: removeById(document.projects, id) }
}

export function moveProject(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    projects: moveById(document.projects, id, direction),
  }
}

export function setProjectField(
  document: CvDocument,
  id: string,
  field: 'title' | 'url',
  value: string,
): CvDocument {
  return mapProject(document, id, (project) => withField(project, field, value))
}

export function appendProjectBullet(
  document: CvDocument,
  projectId: string,
): CvDocument {
  return mapProject(document, projectId, (project) => ({
    ...project,
    bullets: [...project.bullets, ''],
  }))
}

export function removeProjectBullet(
  document: CvDocument,
  projectId: string,
  index: number,
): CvDocument {
  return mapProject(document, projectId, (project) => ({
    ...project,
    bullets: removeAt(project.bullets, index),
  }))
}

export function moveProjectBullet(
  document: CvDocument,
  projectId: string,
  index: number,
  direction: MoveDirection,
): CvDocument {
  return mapProject(document, projectId, (project) => ({
    ...project,
    bullets: moveItem(project.bullets, index, direction),
  }))
}

export function appendEducation(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    education: [
      ...document.education,
      { id: createId(), credential: '', institution: '', graduated: '' },
    ],
  }
}

export function removeEducation(document: CvDocument, id: string): CvDocument {
  return { ...document, education: removeById(document.education, id) }
}

export function moveEducation(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    education: moveById(document.education, id, direction),
  }
}

export function setEducationField(
  document: CvDocument,
  id: string,
  field: 'credential' | 'institution' | 'graduated',
  value: string,
): CvDocument {
  return {
    ...document,
    education: updateById(document.education, id, (entry) =>
      withField(entry, field, value),
    ),
  }
}

// A canonical month plus a four-digit year stores "June 2019".
// An empty month plus a four-digit year stores that year.
// Anything else stores "". There is no Present.
export function composeGraduation(month: string, year: string): string {
  if (!isFourDigitYear(year)) return ''
  if (month === '') return year
  return composeJobDate(month, year)
}

export function parseGraduation(value: string): GraduationDate {
  if (isFourDigitYear(value)) return { month: '', year: value }
  const parsed = parseJobDate(value)
  if (parsed === PRESENT || parsed === 'unrecognized') {
    return { month: '', year: '' }
  }
  return parsed
}

function isFourDigitYear(value: string): boolean {
  if (value.length !== 4) return false
  for (const char of value) {
    if (char < '0' || char > '9') return false
  }
  return true
}

function withField<T extends object, K extends keyof T>(
  item: T,
  field: K,
  value: T[K],
): T {
  const next = { ...item }
  next[field] = value
  return next
}

function mapRole(
  document: CvDocument,
  id: string,
  update: (
    role: CvDocument['experience'][number],
  ) => CvDocument['experience'][number],
): CvDocument {
  return {
    ...document,
    experience: updateById(document.experience, id, update),
  }
}

function mapProject(
  document: CvDocument,
  id: string,
  update: (project: ProjectEntry) => ProjectEntry,
): CvDocument {
  return {
    ...document,
    projects: updateById(document.projects, id, update),
  }
}

function mapLink(
  document: CvDocument,
  id: string,
  update: (link: CvLink) => CvLink,
): CvDocument {
  return {
    ...document,
    header: {
      ...document.header,
      links: updateById(document.header.links, id, update),
    },
  }
}

function updateById<T extends { id: string }>(
  items: readonly T[],
  id: string,
  update: (item: T) => T,
): T[] {
  return items.map((item) => (item.id === id ? update(item) : item))
}

function removeById<T extends { id: string }>(
  items: readonly T[],
  id: string,
): T[] {
  return items.filter((item) => item.id !== id)
}

function moveById<T extends { id: string }>(
  items: readonly T[],
  id: string,
  direction: MoveDirection,
): T[] {
  return moveItem(
    items,
    items.findIndex((item) => item.id === id),
    direction,
  )
}

function moveItem<T>(
  items: readonly T[],
  index: number,
  direction: MoveDirection,
): T[] {
  const nextIndex = direction === 'up' ? index - 1 : index + 1
  const next = items.slice()
  if (
    index < 0 ||
    nextIndex < 0 ||
    index >= next.length ||
    nextIndex >= next.length
  ) {
    return next
  }
  const current = next[index]
  next[index] = next[nextIndex]
  next[nextIndex] = current
  return next
}

function removeAt<T>(items: readonly T[], index: number): T[] {
  return items.filter((_, itemIndex) => itemIndex !== index)
}
