export interface CvLink {
  id: string
  url: string
}

export interface CvHeader {
  name: string
  email: string
  links: CvLink[]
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
}

export interface ProjectEntry {
  id: string
  title: string
  url: string
  bullets: string[]
}

export interface EducationEntry {
  id: string
  credential: string
  institution: string
  graduated: string
}

export interface CvDocument {
  header: CvHeader
  technicalProficiencies: TechnicalProficiency[]
  experience: ExperienceRole[]
  projects: ProjectEntry[]
  education: EducationEntry[]
}

export const blankCvDocument: CvDocument = {
  header: {
    name: '',
    email: '',
    links: [],
  },
  technicalProficiencies: [],
  experience: [],
  projects: [],
  education: [],
}
