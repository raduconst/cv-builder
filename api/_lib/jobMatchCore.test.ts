import { describe, expect, it } from '@jest/globals'
import {
  MAX_CV_CHARS,
  MAX_LISTING_CHARS,
  buildMessages,
  createRateLimiter,
  parseRequest,
  parseResult,
} from './jobMatchCore.ts'

describe('parseRequest', () => {
  it('accepts a CV and a listing and trims them', () => {
    expect(parseRequest({ cv: ' a ', listing: ' b ' })).toEqual({
      ok: true,
      value: { cv: 'a', listing: 'b' },
    })
  })

  it('rejects a body of the wrong shape', () => {
    expect(parseRequest(null).ok).toBe(false)
    expect(parseRequest([]).ok).toBe(false)
    expect(parseRequest({ cv: 1, listing: 'b' }).ok).toBe(false)
    expect(parseRequest({ cv: 'a' }).ok).toBe(false)
  })

  it('rejects empty and oversized text', () => {
    expect(parseRequest({ cv: '  ', listing: 'b' }).ok).toBe(false)
    expect(parseRequest({ cv: 'a', listing: ' ' }).ok).toBe(false)
    expect(
      parseRequest({ cv: 'a'.repeat(MAX_CV_CHARS + 1), listing: 'b' }).ok,
    ).toBe(false)
    expect(
      parseRequest({ cv: 'a', listing: 'b'.repeat(MAX_LISTING_CHARS + 1) }).ok,
    ).toBe(false)
  })
})

describe('buildMessages', () => {
  it('keeps the CV and listing in the user message, not the system prompt', () => {
    const [system, user] = buildMessages({ cv: 'MY CV', listing: 'MY LISTING' })
    expect(system?.content).not.toContain('MY CV')
    expect(user?.content).toContain('MY CV')
    expect(user?.content).toContain('MY LISTING')
  })
})

describe('parseResult', () => {
  const good = {
    score: 72.6,
    summary: ' Fits well. ',
    matchedSkills: ['React', 3, ''],
    missingSkills: ['Go'],
    suggestions: ['Add metrics'],
  }

  it('cleans a valid result', () => {
    expect(parseResult(good)).toEqual({
      ok: true,
      value: {
        score: 73,
        summary: 'Fits well.',
        matchedSkills: ['React'],
        missingSkills: ['Go'],
        suggestions: ['Add metrics'],
      },
    })
  })

  it('clamps the score into 0-100', () => {
    const high = parseResult({ ...good, score: 400 })
    const low = parseResult({ ...good, score: -5 })
    expect(high.ok && high.value.score).toBe(100)
    expect(low.ok && low.value.score).toBe(0)
  })

  it('rejects a result of the wrong shape', () => {
    expect(parseResult('x').ok).toBe(false)
    expect(parseResult({ ...good, score: 'high' }).ok).toBe(false)
    expect(parseResult({ ...good, score: Number.NaN }).ok).toBe(false)
    expect(parseResult({ ...good, missingSkills: 'Go' }).ok).toBe(false)
  })
})

describe('createRateLimiter', () => {
  it('blocks after the limit and resets after the window', () => {
    const allow = createRateLimiter(2, 1000)
    expect(allow('ip', 0)).toBe(true)
    expect(allow('ip', 10)).toBe(true)
    expect(allow('ip', 20)).toBe(false)
    expect(allow('other', 20)).toBe(true)
    expect(allow('ip', 1001)).toBe(true)
  })
})
