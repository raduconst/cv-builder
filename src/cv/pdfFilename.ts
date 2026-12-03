// A CV download is the person's name plus one .pdf. A blank name is cv.pdf.

const FALLBACK_NAME = 'cv.pdf'
const PDF_SUFFIX = '.pdf'
const MAX_BASE_LENGTH = 100

// Windows forbids \ / : * ? " < > | in a file name.
// Control characters include newlines and the other line breaks.
const ILLEGAL_CHARACTERS =
  /[\\/:*?"<>|\u0000-\u001F\u007F-\u009F\u2028\u2029]/g

export function pdfFileName(name: string): string {
  const trimmed = name.trim()
  if (trimmed === '') return FALLBACK_NAME

  const base = trimBase(capCodePoints(cleanedBase(trimmed)))
  if (base === '') return FALLBACK_NAME
  return `${base}${PDF_SUFFIX}`
}

function cleanedBase(trimmed: string): string {
  const cleaned = trimmed
    .replace(ILLEGAL_CHARACTERS, '')
    .replace(/ {2,}/g, ' ')
  return trimBase(stripPdfSuffix(trimBase(cleaned)))
}

function stripPdfSuffix(value: string): string {
  if (!value.toLowerCase().endsWith(PDF_SUFFIX)) return value
  return value.slice(0, -PDF_SUFFIX.length)
}

// Spaces and dots at the ends are dropped. Dots before the end stay.
function trimBase(value: string): string {
  let end = value.length
  while (end > 0) {
    const character = value[end - 1]
    if (character !== ' ' && character !== '.') break
    end -= 1
  }
  return value.slice(0, end).trimStart()
}

// Count code points so a character above U+FFFF is kept whole.
function capCodePoints(value: string): string {
  let capped = ''
  let count = 0
  for (const character of value) {
    if (count === MAX_BASE_LENGTH) break
    capped += character
    count += 1
  }
  return capped
}
