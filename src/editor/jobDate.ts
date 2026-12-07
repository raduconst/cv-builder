// A job date is stored as "", "Mon YYYY", or, on a role end, the exact word Present.
// Mon is one of the canonical words below. Jun, Jul, and Sep are accepted on read
// and returned as June, July, and Sept.

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'June',
  'July',
  'Aug',
  'Sept',
  'Oct',
  'Nov',
  'Dec',
] as const

export type MonthName = (typeof MONTHS)[number]

export const PRESENT = 'Present'

export interface JobDateParts {
  month: MonthName | ''
  year: string
}

export type ParsedJobDate = JobDateParts | typeof PRESENT | 'unrecognized'

function isMonth(value: string): value is MonthName {
  for (const month of MONTHS) {
    if (month === value) return true
  }
  return false
}

// The whole token. "Sep" is a legacy month; "Sept" is the canonical word.
// A prefix match would rewrite the "Sep" inside "Sept".
function canonicalMonth(token: string): MonthName | null {
  if (isMonth(token)) return token
  if (token === 'Jun') return 'June'
  if (token === 'Jul') return 'July'
  if (token === 'Sep') return 'Sept'
  return null
}

// Four digits, so a stored month-year stays "Mon YYYY".
function isYear(value: string): boolean {
  if (value.length !== 4) return false
  for (const char of value) {
    if (char < '0' || char > '9') return false
  }
  return true
}

export function composeJobDate(month: string, year: string): string {
  if (!isMonth(month) || !isYear(year)) return ''
  return `${month} ${year}`
}

export function parseJobDate(value: string): ParsedJobDate {
  if (value === '') return { month: '', year: '' }
  if (value === PRESENT) return PRESENT
  const space = value.indexOf(' ')
  if (space === -1) return 'unrecognized'
  const month = canonicalMonth(value.slice(0, space))
  const year = value.slice(space + 1)
  if (month === null || !isYear(year)) return 'unrecognized'
  return { month, year }
}

// Rewrites a whole "Mon YYYY" value to the canonical month word.
// Any other string is returned unchanged. Call this on one date field.
// It does not search inside bullets, titles, or URLs.
export function canonicalMonthYear(value: string): string {
  const parsed = parseJobDate(value)
  if (parsed === PRESENT || parsed === 'unrecognized') return value
  const stored = composeJobDate(parsed.month, parsed.year)
  return stored === '' ? value : stored
}
