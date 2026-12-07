import { describe, expect, it } from '@jest/globals'
import {
  MONTHS,
  canonicalMonthYear,
  composeJobDate,
  parseJobDate,
} from './jobDate.ts'

describe('composeJobDate', () => {
  it('stores a known month and a four-digit year as Mon YYYY', () => {
    expect(composeJobDate('Mar', '2024')).toBe('Mar 2024')
    expect(composeJobDate('June', '2019')).toBe('June 2019')
    expect(composeJobDate('July', '2019')).toBe('July 2019')
    expect(composeJobDate('Sept', '2019')).toBe('Sept 2019')
    expect(MONTHS).toEqual([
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
    ])
    for (const month of MONTHS) {
      const stored = `${month} 2024`
      expect(composeJobDate(month, '2024')).toBe(stored)
      expect(parseJobDate(stored)).toEqual({ month, year: '2024' })
    }
  })

  it('stores nothing when the month or the year is missing', () => {
    expect(composeJobDate('Mar', '')).toBe('')
    expect(composeJobDate('', '2024')).toBe('')
    expect(composeJobDate('', '')).toBe('')
    expect(composeJobDate('March', '2024')).toBe('')
    expect(composeJobDate('Jun', '2024')).toBe('')
    expect(composeJobDate('Jul', '2024')).toBe('')
    expect(composeJobDate('Sep', '2024')).toBe('')
    expect(composeJobDate('Present', '2024')).toBe('')
    expect(composeJobDate('Mar', '202')).toBe('')
    expect(composeJobDate('Mar', '202a')).toBe('')
    expect(parseJobDate(composeJobDate('Mar', ''))).toEqual({
      month: '',
      year: '',
    })
  })
})

describe('parseJobDate', () => {
  it('returns the two parts of a stored month and year', () => {
    expect(parseJobDate('Mar 2024')).toEqual({ month: 'Mar', year: '2024' })
    expect(parseJobDate('June 2019')).toEqual({ month: 'June', year: '2019' })
    expect(parseJobDate('July 2019')).toEqual({ month: 'July', year: '2019' })
    expect(parseJobDate('Sept 2019')).toEqual({ month: 'Sept', year: '2019' })
  })

  it('accepts Jun, Jul, and Sep and returns the canonical month', () => {
    expect(parseJobDate('Jun 2019')).toEqual({ month: 'June', year: '2019' })
    expect(parseJobDate('Jul 2019')).toEqual({ month: 'July', year: '2019' })
    expect(parseJobDate('Sep 2019')).toEqual({ month: 'Sept', year: '2019' })
  })

  it('returns empty parts for an empty date', () => {
    expect(parseJobDate('')).toEqual({ month: '', year: '' })
  })

  it('treats Present as its own value, not a month and year', () => {
    expect(parseJobDate('Present')).toBe('Present')
    expect(parseJobDate('Present')).not.toEqual({ month: 'Present', year: '' })
  })

  it('leaves any other string unrecognized', () => {
    expect(parseJobDate('present')).toBe('unrecognized')
    expect(parseJobDate('Mar')).toBe('unrecognized')
    expect(parseJobDate('2024')).toBe('unrecognized')
    expect(parseJobDate('March 2024')).toBe('unrecognized')
    expect(parseJobDate('Jun')).toBe('unrecognized')
    expect(parseJobDate('Sep')).toBe('unrecognized')
    expect(parseJobDate('jun 2019')).toBe('unrecognized')
    expect(parseJobDate('Mar 24')).toBe('unrecognized')
    expect(parseJobDate('Mar 2024 ')).toBe('unrecognized')
    expect(parseJobDate(' ')).toBe('unrecognized')
    expect(parseJobDate('Sometime')).toBe('unrecognized')
    expect(parseJobDate('Shipped Sep 2019')).toBe('unrecognized')
  })
})

describe('canonicalMonthYear', () => {
  it('rewrites a legacy month token and keeps a canonical month', () => {
    expect(canonicalMonthYear('Jun 2019')).toBe('June 2019')
    expect(canonicalMonthYear('Jul 2019')).toBe('July 2019')
    expect(canonicalMonthYear('Sep 2019')).toBe('Sept 2019')
    expect(canonicalMonthYear('June 2019')).toBe('June 2019')
    expect(canonicalMonthYear('July 2019')).toBe('July 2019')
    expect(canonicalMonthYear('Sept 2019')).toBe('Sept 2019')
    expect(canonicalMonthYear('Mar 2024')).toBe('Mar 2024')
  })

  it('does not treat Sep as a prefix of Sept', () => {
    expect(canonicalMonthYear('Sept 2019')).toBe('Sept 2019')
    expect(parseJobDate('Sept 2019')).toEqual({ month: 'Sept', year: '2019' })
    expect(canonicalMonthYear('Sep 2019')).toBe('Sept 2019')
  })

  it('leaves Present, empty, and every other string unchanged', () => {
    expect(canonicalMonthYear('Present')).toBe('Present')
    expect(canonicalMonthYear('')).toBe('')
    expect(canonicalMonthYear('2019')).toBe('2019')
    expect(canonicalMonthYear('Sometime')).toBe('Sometime')
    expect(canonicalMonthYear('Sep')).toBe('Sep')
    expect(canonicalMonthYear('Sep 19')).toBe('Sep 19')
    expect(canonicalMonthYear('Shipped Sep 2019 on Friday')).toBe(
      'Shipped Sep 2019 on Friday',
    )
    expect(canonicalMonthYear('Layout trials')).toBe('Layout trials')
    expect(canonicalMonthYear('https://example.com/Sep/2019')).toBe(
      'https://example.com/Sep/2019',
    )
    expect(canonicalMonthYear('Sep 2019 ')).toBe('Sep 2019 ')
  })
})
