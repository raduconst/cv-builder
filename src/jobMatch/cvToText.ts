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

// The email stays out on purpose: it does not help a job match and the text
// leaves the browser.
function headerLines(header: CvDocument['header']): string[] {
  const name = clean(header.name)
  const links = header.links.map((link) => clean(link.url)).filter((url) => url !== '')
  return [
    ...(name === '' ? [] : [`Name: ${name}`]),
    ...(links.length === 0 ? [] : [`Links: ${links.join(', ')}`]),
  ]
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
    return title === '' ? [] : [title, ...bulletLines(role.bullets)]
  })
}

function projectLines(projects: CvDocument['projects']): string[] {
  return projects.flatMap((project) => {
    const title = joinNonEmpty([project.title, project.url], ' | ')
    return title === '' ? [] : [title, ...bulletLines(project.bullets)]
  })
}

function educationLines(education: CvDocument['education']): string[] {
  return education
    .map((entry) =>
      joinNonEmpty(
        [joinNonEmpty([entry.credential, entry.institution], ' at '), entry.graduated],
        ' | ',
      ),
    )
    .filter((line) => line !== '')
}

// Flattens the whole CV to compact plain text for the job-match request.
export function cvToText(cv: CvDocument): string {
  return [
    ...section('HEADER', headerLines(cv.header)),
    ...section('SKILLS', skillLines(cv.technicalProficiencies)),
    ...section('EXPERIENCE', experienceLines(cv.experience)),
    ...section('PROJECTS', projectLines(cv.projects)),
    ...section('EDUCATION', educationLines(cv.education)),
  ]
    .join('\n')
    .trim()
}
