import { useEffect, useId, useRef, useState } from 'react'
import type { CvDocument } from '../cv/document.ts'
import { checkJobMatch, type JobMatchResult } from './jobMatchClient.ts'
import { MAX_LISTING_CHARS } from './limits.ts'

interface JobMatchPanelProps {
  id: string
  open: boolean
  document: CvDocument
}

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; result: JobMatchResult }

const DISCLOSURE =
  'Checking sends the text of your CV and this listing to an AI service. This app does not save them. The score is an estimate.'

function scoreLabel(score: number): string {
  if (score >= 75) return 'Strong match'
  if (score >= 50) return 'Partial match'
  return 'Weak match'
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className="cv-match-group">
      <h3 className="cv-match-group-title">{title}</h3>
      <ul className="cv-match-list">
        {items.map((item, index) => (
          <li key={`${index}-${item}`}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function MatchResult({ result }: { result: JobMatchResult }) {
  return (
    <div className="cv-match-result">
      <p className="cv-match-score">
        <span className="cv-match-score-number">{result.score}</span>
        <span className="cv-match-score-max">/ 100</span>
        <span className="cv-match-score-label">{scoreLabel(result.score)}</span>
      </p>
      <p className="cv-match-summary">{result.summary}</p>
      <ResultList title="Matched skills" items={result.matchedSkills} />
      <ResultList title="Missing skills" items={result.missingSkills} />
      <ResultList title="Suggestions" items={result.suggestions} />
    </div>
  )
}

export function JobMatchPanel({ id, open, document }: JobMatchPanelProps) {
  const [listing, setListing] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const controller = useRef<AbortController | null>(null)
  const listingId = useId()
  const disclosureId = useId()

  useEffect(() => {
    return () => {
      controller.current?.abort()
    }
  }, [])

  const loading = status.kind === 'loading'
  const canCheck = listing.trim() !== '' && !loading

  async function onCheck() {
    if (!canCheck) return
    controller.current?.abort()
    const current = new AbortController()
    controller.current = current
    setStatus({ kind: 'loading' })
    try {
      const outcome = await checkJobMatch(document, listing, current.signal)
      if (current.signal.aborted) return
      setStatus(
        outcome.ok
          ? { kind: 'done', result: outcome.result }
          : { kind: 'error', message: outcome.error },
      )
    } catch (error: unknown) {
      if (current.signal.aborted) return
      console.error('Job match failed', { error })
      setStatus({ kind: 'error', message: 'The check failed. Try again.' })
    }
  }

  return (
    <section
      id={id}
      className="cv-match"
      aria-label="Job match"
      hidden={!open}
    >
      <label className="cv-match-label" htmlFor={listingId}>
        Job listing
      </label>
      <textarea
        id={listingId}
        className="cv-match-input"
        value={listing}
        maxLength={MAX_LISTING_CHARS}
        placeholder="Paste the job listing text here"
        aria-describedby={disclosureId}
        onChange={(event) => {
          setListing(event.currentTarget.value)
        }}
      />
      <p id={disclosureId} className="cv-match-note">
        {DISCLOSURE}
      </p>
      <div className="cv-match-actions">
        <button
          type="button"
          className="cv-match-check"
          disabled={!canCheck}
          aria-busy={loading}
          onClick={() => {
            void onCheck()
          }}
        >
          {loading ? 'Checking…' : 'Check'}
        </button>
      </div>
      <div className="cv-match-output" aria-live="polite">
        {status.kind === 'error' ? (
          <p className="cv-match-error" role="alert">
            {status.message}
          </p>
        ) : null}
        {status.kind === 'done' ? <MatchResult result={status.result} /> : null}
      </div>
    </section>
  )
}
