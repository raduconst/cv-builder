import type { CvDocument } from '../cv/document.ts'

function clean(value: string): string {
  return value.trim()
}

function joinNonEmpty(parts: string[], separator: string): string {
  return parts.map(clean).filter((part) => part !== '').join(separator)
}

function bulletLines(bullets: string[]): string[] {
  return bullets
    .map(clean)
    .filter((bullet) => bullet !== '')
    .map((bullet) => `- ${bullet}`)
}

function section(title: string, lines: string[]): string[] {
  return lines.length === 0 ? [] : [title, ...lines, '']
}

// Email and phone stay out on purpose: they do not help a job match and the
// text leaves the browser.
function headerLines(header: CvDocument['header']): string[] {
  return [
    ['Name', header.name],
    ['Title', header.title],
    ['Location', header.location],
  ].flatMap(([label, value]) => {
    const kept = clean(value)
    return kept === '' ? [] : [`${label}: ${kept}`]
  })
}

function skillLines(skills: CvDocument['technicalProficiencies']): string[] {
  return skills
    .map((group) => joinNonEmpty([group.label, group.skills], ': '))
    .filter((line) => line !== '')
}

function experienceLines(experience: CvDocument['experience']): string[] {
  return experience.flatMap((role) => {
    const dates = joinNonEmpty([role.start, role.end], ' to ')
    const title = joinNonEmpty(
      [joinNonEmpty([role.role, role.company], ' at '), role.location, dates],
      ' | ',
    )
    const technologies = clean(role.technologies)
    const lines = [
      ...bulletLines(role.bullets),
      ...(technologies === '' ? [] : [`Technologies: ${technologies}`]),
    ]
    return title === '' && lines.length === 0 ? [] : [title, ...lines].filter((line) => line !== '')
  })
}

function educationLines(education: CvDocument['education']): string[] {
  return education
    .map((entry) =>
      joinNonEmpty(
        [
          joinNonEmpty([entry.credential, entry.institution], ' at '),
          joinNonEmpty([entry.start, entry.end], ' to '),
        ],
        ' | ',
      ),
    )
    .filter((line) => line !== '')
}

function linkLines(links: CvDocument['links']): string[] {
  return links
    .map((link) => joinNonEmpty([link.label, link.url], ': '))
    .filter((line) => line !== '')
}

function listLines(items: string[]): string[] {
  const kept = items.map(clean).filter((item) => item !== '')
  return kept.length === 0 ? [] : [kept.join(', ')]
}

// Flattens the whole CV to compact plain text for the job-match request.
export function cvToText(cv: CvDocument): string {
  const summary = clean(cv.summary)
  return [
    ...section('HEADER', headerLines(cv.header)),
    ...section('SUMMARY', summary === '' ? [] : [summary]),
    ...section('SKILLS', skillLines(cv.technicalProficiencies)),
    ...section('EXPERIENCE', experienceLines(cv.experience)),
    ...section('EDUCATION', educationLines(cv.education)),
    ...section('LINKS', linkLines(cv.links)),
    ...section('EXPERTISE', listLines(cv.expertise)),
    ...section('LANGUAGES', listLines(cv.languages)),
  ]
    .join('\n')
    .trim()
}
