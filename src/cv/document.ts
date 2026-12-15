// Sections follow design/design-example.pdf: header, summary, technical
// proficiencies, experience, education, links, expertise, and languages.

export interface CvHeader {
  name: string
  title: string
  location: string
  email: string
  phone: string
}

export interface TechnicalProficiency {
  id: string
  label: string
  skills: string
}

export interface ExperienceRole {
  id: string
  role: string
  company: string
  location: string
  start: string
  // "" or the word Present.
  end: string
  bullets: string[]
  technologies: string
}

export interface EducationEntry {
  id: string
  credential: string
  institution: string
  // A four-digit year or "".
  start: string
  end: string
}

export interface CvLink {
  id: string
  label: string
  url: string
}

export interface CvDocument {
  header: CvHeader
  summary: string
  technicalProficiencies: TechnicalProficiency[]
  experience: ExperienceRole[]
  education: EducationEntry[]
  links: CvLink[]
  expertise: string[]
  languages: string[]
}

export const blankCvDocument: CvDocument = {
  header: {
    name: '',
    title: '',
    location: '',
    email: '',
    phone: '',
  },
  summary: '',
  technicalProficiencies: [],
  experience: [],
  education: [],
  links: [],
  expertise: [],
  languages: [],
}
