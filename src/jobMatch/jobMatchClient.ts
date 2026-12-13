import type { CvDocument } from '../cv/document.ts'
import { cvToText } from './cvToText.ts'
import { MAX_CV_CHARS, MAX_LISTING_CHARS } from './limits.ts'

export interface JobMatchResult {
  score: number
  summary: string
  matchedSkills: string[]
  missingSkills: string[]
  suggestions: string[]
}

export type JobMatchOutcome =
  | { ok: true; result: JobMatchResult }
  | { ok: false; error: string }

const ENDPOINT = '/api/job-match'
const REQUEST_TIMEOUT_MS = 45_000
const GENERIC_ERROR = 'The check failed. Try again.'
const NETWORK_ERROR = 'The check could not reach the server. Check your connection.'
const TIMEOUT_ERROR = 'The check took too long. Try again.'
const EMPTY_CV_ERROR = 'Add something to your CV first.'
const EMPTY_LISTING_ERROR = 'Paste the job listing first.'
const LONG_CV_ERROR = 'Your CV is too long to check.'
const LONG_LISTING_ERROR = 'The job listing is too long. Trim it and try again.'

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function parseResult(value: unknown): JobMatchResult | null {
  if (typeof value !== 'object' || value === null) return null
  const { score, summary, matchedSkills, missingSkills, suggestions } =
    value as Record<string, unknown>
  if (
    typeof score !== 'number' ||
    !Number.isFinite(score) ||
    typeof summary !== 'string' ||
    !isStringArray(matchedSkills) ||
    !isStringArray(missingSkills) ||
    !isStringArray(suggestions)
  ) {
    return null
  }
  return { score, summary, matchedSkills, missingSkills, suggestions }
}

async function errorFromResponse(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null && 'error' in body) {
      const { error } = body as { error: unknown }
      if (typeof error === 'string' && error !== '') return error
    }
  } catch {
    // The body was not JSON. Fall through to the generic message.
  }
  return GENERIC_ERROR
}

export async function checkJobMatch(
  cv: CvDocument,
  listing: string,
  signal?: AbortSignal,
): Promise<JobMatchOutcome> {
  const cvText = cvToText(cv)
  const listingText = listing.trim()
  if (cvText === '') return { ok: false, error: EMPTY_CV_ERROR }
  if (listingText === '') return { ok: false, error: EMPTY_LISTING_ERROR }
  if (cvText.length > MAX_CV_CHARS) return { ok: false, error: LONG_CV_ERROR }
  if (listingText.length > MAX_LISTING_CHARS) {
    return { ok: false, error: LONG_LISTING_ERROR }
  }

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  const combined = signal === undefined ? timeout : AbortSignal.any([signal, timeout])
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      signal: combined,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cv: cvText, listing: listingText }),
    })
    if (!response.ok) {
      return { ok: false, error: await errorFromResponse(response) }
    }
    const result = parseResult(await response.json())
    if (result === null) return { ok: false, error: GENERIC_ERROR }
    return { ok: true, result }
  } catch (error: unknown) {
    if (signal?.aborted === true) throw error
    if (timeout.aborted) return { ok: false, error: TIMEOUT_ERROR }
    console.error('Job match request failed', { error })
    return { ok: false, error: NETWORK_ERROR }
  }
}
