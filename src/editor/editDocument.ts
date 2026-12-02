import type { CvDocument, CvHeader } from '../cv/document.ts'
import { PRESENT, composeJobDate } from './jobDate.ts'

// Each function returns a new document and leaves the given document unchanged.

export type MoveDirection = 'up' | 'down'

export function setHeaderField(
  document: CvDocument,
  field: keyof CvHeader,
  value: string,
): CvDocument {
  return { ...document, header: withField(document.header, field, value) }
}

export function setSummary(document: CvDocument, summary: string): CvDocument {
  return { ...document, summary }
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
        technologies: '',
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
  field: 'role' | 'company' | 'location' | 'technologies',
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

export function appendEducation(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    education: [
      ...document.education,
      { id: createId(), credential: '', institution: '', start: '', end: '' },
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

// start and end are plain year text, not job month-year strings.
export function setEducationField(
  document: CvDocument,
  id: string,
  field: 'credential' | 'institution' | 'start' | 'end',
  value: string,
): CvDocument {
  return {
    ...document,
    education: updateById(document.education, id, (entry) =>
      withField(entry, field, value),
    ),
  }
}

export function appendLink(
  document: CvDocument,
  createId: () => string,
): CvDocument {
  return {
    ...document,
    links: [...document.links, { id: createId(), label: '', url: '' }],
  }
}

export function removeLink(document: CvDocument, id: string): CvDocument {
  return { ...document, links: removeById(document.links, id) }
}

export function moveLink(
  document: CvDocument,
  id: string,
  direction: MoveDirection,
): CvDocument {
  return { ...document, links: moveById(document.links, id, direction) }
}

export function setLinkField(
  document: CvDocument,
  id: string,
  field: 'label' | 'url',
  value: string,
): CvDocument {
  return {
    ...document,
    links: updateById(document.links, id, (link) =>
      withField(link, field, value),
    ),
  }
}

export function appendExpertise(document: CvDocument): CvDocument {
  return { ...document, expertise: [...document.expertise, ''] }
}

export function removeExpertise(
  document: CvDocument,
  index: number,
): CvDocument {
  return { ...document, expertise: removeAt(document.expertise, index) }
}

export function moveExpertise(
  document: CvDocument,
  index: number,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    expertise: moveItem(document.expertise, index, direction),
  }
}

export function setExpertise(
  document: CvDocument,
  index: number,
  value: string,
): CvDocument {
  return { ...document, expertise: replaceAt(document.expertise, index, value) }
}

export function appendLanguage(document: CvDocument): CvDocument {
  return { ...document, languages: [...document.languages, ''] }
}

export function removeLanguage(document: CvDocument, index: number): CvDocument {
  return { ...document, languages: removeAt(document.languages, index) }
}

export function moveLanguage(
  document: CvDocument,
  index: number,
  direction: MoveDirection,
): CvDocument {
  return {
    ...document,
    languages: moveItem(document.languages, index, direction),
  }
}

export function setLanguage(
  document: CvDocument,
  index: number,
  value: string,
): CvDocument {
  return { ...document, languages: replaceAt(document.languages, index, value) }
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

function replaceAt(
  items: readonly string[],
  index: number,
  value: string,
): string[] {
  return items.map((item, itemIndex) => (itemIndex === index ? value : item))
}
