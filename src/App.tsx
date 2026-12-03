import { useEffect, useMemo, useRef, useState } from 'react'
import { PDFViewer, pdf } from '@react-pdf/renderer'
import { CvPdf } from './cv/CvPdf.tsx'
import { blankCvDocument } from './cv/document.ts'
import { pdfFileName } from './cv/pdfFilename.ts'
import { CvEditor } from './editor/CvEditor.tsx'

// The object URL has to outlive click(), or the browser can drop the save.
const PDF_URL_REVOKE_DELAY_MS = 1000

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
  const [document, setDocument] = useState(blankCvDocument)
  const [previewDocument, setPreviewDocument] = useState(blankCvDocument)
  const [exportBusy, setExportBusy] = useState(false)
  const exportInFlight = useRef(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPreviewDocument(document)
    }, 400)
    return () => {
      window.clearTimeout(timer)
    }
  }, [document])

  // Same element until the debounced document changes, so the viewer does not
  // rebuild the PDF on each keystroke. The element holds a copy.
  const preview = useMemo(
    () => <CvPdf document={structuredClone(previewDocument)} />,
    [previewDocument],
  )

  async function exportPdf() {
    if (exportInFlight.current) {
      return
    }
    exportInFlight.current = true
    setExportBusy(true)
    try {
      const clone = structuredClone(document)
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
            B
          </span>
          <h1 className="cv-wordmark">CV Builder</h1>
        </div>
        {/* Saved and Reset are not built yet. */}
        <div className="cv-bar-actions">
          <span className="cv-saved" aria-hidden="true">
            <CheckIcon />
            Saved
          </span>
          <button type="button" className="cv-reset" disabled>
            Reset
          </button>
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
        </div>
      </header>
      <main className="cv-page editor-shell">
        <div className="cv-left-panel">
          <div className="cv-editor-column">
            <CvEditor document={document} onDocument={setDocument} />
          </div>
        </div>
        <section className="cv-right-panel editor-preview" aria-label="Preview">
          <span className="cv-live-preview">
            <MagnifierIcon />
            Live preview
          </span>
          <div className="cv-frame-outer">
            <div className="cv-frame-inner">
              <div className="cv-preview-sheet">
                <PDFViewer className="cv-viewer" showToolbar={false} width="100%">
                  {preview}
                </PDFViewer>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
