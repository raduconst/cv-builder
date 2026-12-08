// Preview choice only. The form and storage keep the real document.
// sampleCvDocument is returned as that same object when the sample is allowed
// and cvSections omits every section. Any visible section returns the real document.

import type { CvDocument } from './document.ts'
import { sampleCvDocument } from './sampleDocument.ts'
import { cvSections } from './sections.ts'

export function shownDocument(
  document: CvDocument,
  sampleAllowed: boolean,
): CvDocument {
  if (sampleAllowed && nothingVisible(document)) return sampleCvDocument
  return document
}

function nothingVisible(document: CvDocument): boolean {
  const sections = cvSections(document)
  return (
    sections.header === null &&
    sections.skills === null &&
    sections.experience === null &&
    sections.projects === null &&
    sections.education === null
  )
}

// A matched load allows the sample. An unmatched load does not.
// A successful save or clear allows it. A failed one keeps the previous flag.

export function sampleAllowedAfterLoad(matched: boolean): boolean {
  return matched
}

export function sampleAllowedAfterSave(
  allowed: boolean,
  saved: boolean,
): boolean {
  if (saved) return true
  return allowed
}

export function sampleAllowedAfterClear(
  allowed: boolean,
  cleared: boolean,
): boolean {
  if (cleared) return true
  return allowed
}
