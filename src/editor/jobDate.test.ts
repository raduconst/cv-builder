import { describe, expect, it } from '@jest/globals'
import { MONTHS, composeJobDate, parseJobDate } from './jobDate.ts'

describe('composeJobDate', () => {
  it('stores a known month and a four-digit year as Mon YYYY', () => {
    expect(composeJobDate('Mar', '2024')).toBe('Mar 2024')
    expect(MONTHS).toEqual([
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
    expect(parseJobDate('Mar 24')).toBe('unrecognized')
    expect(parseJobDate('Mar 2024 ')).toBe('unrecognized')
    expect(parseJobDate(' ')).toBe('unrecognized')
    expect(parseJobDate('Sometime')).toBe('unrecognized')
  })
})
