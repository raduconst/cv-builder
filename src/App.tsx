import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, SyntheticEvent } from 'react'
import { pdf } from '@react-pdf/renderer'
import { CvPdf } from './cv/CvPdf.tsx'
import { PdfPreview } from './cv/PdfPreview.tsx'
import { blankCvDocument, type CvDocument } from './cv/document.ts'
import { pdfFileName } from './cv/pdfFilename.ts'
import {
  clearCv,
  loadCv,
  parseCv,
  saveCv,
  serializeCv,
  type LoadedCv,
} from './cv/persistence.ts'
import {
  sampleAllowedAfterClear,
  sampleAllowedAfterLoad,
  sampleAllowedAfterSave,
  shownDocument,
} from './cv/shownDocument.ts'
import { CvEditor } from './editor/CvEditor.tsx'
import { JobMatchPanel } from './jobMatch/JobMatchPanel.tsx'

// The object URL has to outlive click(), or the browser can drop the save.
const PDF_URL_REVOKE_DELAY_MS = 1000
const MAX_IMPORT_BYTES = 1_000_000
const RESET_CONFIRM = 'confirm'
const FILE_READ_FAILURE = 'This file could not be read.'
const CLEAR_FAILURE = 'This CV could not be cleared from the browser.'
const SAVED_NOTICE = 'Saved your latest changes'
const SAVE_NOTICE_QUIET_MS = 800
const SAVE_NOTICE_VISIBLE_MS = 2500

type SaveNotice = 'hidden' | 'saved' | 'unsaved'

function savePdfFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, PDF_URL_REVOKE_DELAY_MS)
}

function jsonFileName(name: string): string {
  return pdfFileName(name).replace(/\.pdf$/, '.json')
}

// A throw from reading localStorage itself is an unreadable record.
// The stored value is left in place: this read never writes.
function readStoredCv(): LoadedCv {
  try {
    return loadCv(localStorage)
  } catch (error: unknown) {
    console.error('Load CV failed', { error })
    return { document: blankCvDocument, matched: false }
  }
}

function persistCv(cv: CvDocument): boolean {
  try {
    return saveCv(localStorage, cv)
  } catch (error: unknown) {
    console.error('Save CV failed', { error })
    return false
  }
}

function removeStoredCv(): boolean {
  try {
    return clearCv(localStorage)
  } catch (error: unknown) {
    console.error('Clear CV failed', { error })
    return false
  }
}

// React focuses autoFocus on mount, while this dialog is still closed.
// showModal reads the autofocus attribute.
function armCancelAutofocus(node: HTMLButtonElement | null) {
  node?.setAttribute('autofocus', '')
}

// Inline icons: decorative, inherit color from the stylesheet.
function CheckIcon() {
  return (
    <svg
      className="cv-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  )
}

function DocumentIcon() {
  return (
    <svg
      className="cv-icon"
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 1.5h5l3.5 3.5v9a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-11.5a1 1 0 0 1 1-1z" />
      <path
        d="M5.5 8.5h5M5.5 11h5"
        stroke="var(--cv-ink)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MagnifierIcon() {
  return (
    <svg
      className="cv-icon"
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  )
}

export default function App() {
  // One read, shared by the editor and the preview, so a stored CV does not
  // flash blank and the preview delay does not rebuild an unchanged document.
  const [stored] = useState(readStoredCv)
  const [document, setDocument] = useState(stored.document)
  // Stays the real document. The sample is chosen only for the viewer and export.
  const [previewDocument, setPreviewDocument] = useState(stored.document)
  const [sampleAllowed, setSampleAllowed] = useState(
    sampleAllowedAfterLoad(stored.matched),
  )
  const [saveNotice, setSaveNotice] = useState<SaveNotice>(
    stored.matched ? 'hidden' : 'unsaved',
  )
  const [failure, setFailure] = useState<string | null>(null)
  const [editorKey, setEditorKey] = useState(0)
  const [exportBusy, setExportBusy] = useState(false)
  const exportInFlight = useRef(false)
  const saveQuietTimer = useRef<number | null>(null)
  const saveHideTimer = useRef<number | null>(null)
  const resetDialogRef = useRef<HTMLDialogElement>(null)
  const importInputRef = useRef<HTMLInputElement>(null)
  const resetFormId = useId()
  const matchPanelId = useId()
  const [matchOpen, setMatchOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPreviewDocument(document)
    }, 400)
    return () => {
      window.clearTimeout(timer)
    }
  }, [document])

  useEffect(() => {
    return () => {
      clearSaveNoticeTimers()
    }
  }, [])

  function clearSaveNoticeTimers() {
    if (saveQuietTimer.current !== null) {
      window.clearTimeout(saveQuietTimer.current)
      saveQuietTimer.current = null
    }
    if (saveHideTimer.current !== null) {
      window.clearTimeout(saveHideTimer.current)
      saveHideTimer.current = null
    }
  }

  // One confirmation for a burst of edits. The store write already happened.
  function scheduleSavedNotice() {
    clearSaveNoticeTimers()
    setSaveNotice('hidden')
    saveQuietTimer.current = window.setTimeout(() => {
      setSaveNotice('saved')
      saveHideTimer.current = window.setTimeout(() => {
        setSaveNotice('hidden')
      }, SAVE_NOTICE_VISIBLE_MS)
    }, SAVE_NOTICE_QUIET_MS)
  }

  function markUnsaved() {
    clearSaveNoticeTimers()
    setSaveNotice('unsaved')
  }

  function onDocument(update: (current: CvDocument) => CvDocument) {
    const next = update(document)
    const wrote = persistCv(next)
    setSampleAllowed((allowed) => sampleAllowedAfterSave(allowed, wrote))
    if (wrote) {
      setFailure(null)
      scheduleSavedNotice()
    } else {
      markUnsaved()
    }
    setDocument(next)
  }

  function openResetDialog() {
    const dialog = resetDialogRef.current
    if (dialog === null || dialog.open) return
    dialog.returnValue = ''
    dialog.showModal()
  }

  function onResetDialogClose(event: SyntheticEvent<HTMLDialogElement>) {
    if (event.currentTarget.returnValue !== RESET_CONFIRM) return
    const cleared = removeStoredCv()
    if (!cleared) {
      setFailure(CLEAR_FAILURE)
      return
    }
    setSampleAllowed((allowed) => sampleAllowedAfterClear(allowed, cleared))
    clearSaveNoticeTimers()
    setSaveNotice('hidden')
    setDocument(blankCvDocument)
    setPreviewDocument(blankCvDocument)
    setFailure(null)
    setEditorKey((key) => key + 1)
  }

  function exportJson() {
    try {
      const chosen = structuredClone(shownDocument(document, sampleAllowed))
      const blob = new Blob([serializeCv(chosen)], {
        type: 'application/json',
      })
      savePdfFile(blob, jsonFileName(chosen.header.name))
    } catch (error: unknown) {
      console.error('Export JSON failed', { error })
      return
    }
    setFailure(null)
  }

  function openImport() {
    importInputRef.current?.click()
  }

  function onImportChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (file === undefined) return
    void importCvFile(file)
  }

  async function importCvFile(file: File) {
    if (file.size > MAX_IMPORT_BYTES) {
      setFailure(FILE_READ_FAILURE)
      return
    }
    let text: string
    try {
      text = await file.text()
    } catch (error: unknown) {
      console.error('Import CV failed', { error })
      setFailure(FILE_READ_FAILURE)
      return
    }
    const loaded = parseCv(text)
    if (!loaded.matched) {
      setFailure(FILE_READ_FAILURE)
      return
    }
    const wrote = persistCv(loaded.document)
    setSampleAllowed((allowed) => sampleAllowedAfterSave(allowed, wrote))
    if (wrote) {
      setFailure(null)
      scheduleSavedNotice()
    } else {
      setFailure(null)
      markUnsaved()
    }
    setDocument(loaded.document)
    setEditorKey((key) => key + 1)
  }

  async function exportPdf() {
    if (exportInFlight.current) {
      return
    }
    exportInFlight.current = true
    setExportBusy(true)
    try {
      const clone = structuredClone(shownDocument(document, sampleAllowed))
      const blob = await pdf(<CvPdf document={clone} />).toBlob()
      savePdfFile(blob, pdfFileName(clone.header.name))
    } catch (error: unknown) {
      console.error('Export PDF failed', { error })
    } finally {
      exportInFlight.current = false
      setExportBusy(false)
    }
  }

  return (
    <>
      <header className="cv-bar">
        <div className="cv-brand">
          <span className="cv-logo" aria-hidden="true">
            <DocumentIcon />
          </span>
          <h1 className="cv-wordmark">CV Builder</h1>
        </div>
        <div className="cv-bar-actions">
          <span
            className="cv-saved"
            data-state={saveNotice}
            aria-live="polite"
          >
            {saveNotice === 'saved' ? (
              <>
                <CheckIcon />
                {SAVED_NOTICE}
              </>
            ) : null}
            {saveNotice === 'unsaved' ? 'Not saved' : null}
          </span>
          <button
            type="button"
            className="cv-match-toggle"
            aria-expanded={matchOpen}
            aria-controls={matchPanelId}
            onClick={() => {
              setMatchOpen((open) => !open)
            }}
          >
            Job match
          </button>
          <button type="button" className="cv-reset" onClick={openResetDialog}>
            Reset
          </button>
          <button type="button" className="cv-json" onClick={exportJson}>
            Export JSON
          </button>
          <button type="button" className="cv-json" onClick={openImport}>
            Import
          </button>
          <input
            ref={importInputRef}
            className="cv-file-input"
            type="file"
            accept="application/json,.json"
            tabIndex={-1}
            onChange={onImportChange}
          />
          <button
            type="button"
            className="cv-export"
            disabled={exportBusy}
            aria-busy={exportBusy}
            onClick={() => {
              void exportPdf()
            }}
          >
            Export PDF
          </button>
          {failure !== null ? (
            <p className="cv-file-error" role="alert">
              {failure}
            </p>
          ) : null}
        </div>
      </header>
      <main className="cv-page editor-shell">
        <div className="cv-left-panel">
          <div className="cv-editor-column">
            <JobMatchPanel
              id={matchPanelId}
              open={matchOpen}
              document={document}
            />
            <CvEditor
              key={editorKey}
              document={document}
              onDocument={onDocument}
            />
            <dialog
              ref={resetDialogRef}
              className="cv-dialog"
              closedby="closerequest"
              onClose={onResetDialogClose}
            >
              <h2 className="cv-dialog-title">Reset this CV?</h2>
              <p>
                This clears the CV on the page and the copy saved in this
                browser.
              </p>
              <form method="dialog" id={resetFormId} hidden />
              <button
                type="submit"
                form={resetFormId}
                className="cv-dialog-cancel"
                autoFocus
                ref={armCancelAutofocus}
                value="cancel"
              >
                Cancel
              </button>
              <button
                type="submit"
                form={resetFormId}
                className="cv-dialog-confirm"
                value={RESET_CONFIRM}
              >
                Reset
              </button>
            </dialog>
          </div>
        </div>
        <section className="cv-right-panel editor-preview" aria-label="Preview">
          <span className="cv-live-preview">
            <MagnifierIcon />
            Live preview
          </span>
          <div className="cv-frame">
            <div className="cv-preview-sheet">
              <PdfPreview
                document={shownDocument(previewDocument, sampleAllowed)}
              />
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
