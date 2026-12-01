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
  // Present is a later UI concern; an empty end stays "".
  end: string
  bullets: string[]
  technologies: string
}

export interface EducationEntry {
  id: string
  credential: string
  institution: string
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
