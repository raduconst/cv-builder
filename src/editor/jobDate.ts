// A job date is stored as "", "Mon YYYY", or, on a role end, the exact word Present.

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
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
  const month = value.slice(0, space)
  const year = value.slice(space + 1)
  if (!isMonth(month) || !isYear(year)) return 'unrecognized'
  return { month, year }
}
