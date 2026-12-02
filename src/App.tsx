import { useEffect, useMemo, useState } from 'react'
import { PDFViewer } from '@react-pdf/renderer'
import { CvPdf } from './cv/CvPdf.tsx'
import { blankCvDocument } from './cv/document.ts'
import { CvEditor } from './editor/CvEditor.tsx'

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

  return (
    <>
      <header className="cv-bar">
        <div className="cv-brand">
          <span className="cv-logo" aria-hidden="true">
            B
          </span>
          <h1 className="cv-wordmark">CV Builder</h1>
        </div>
        {/* Placeholders only: nothing is saved, reset, or exported yet. */}
        <div className="cv-bar-actions">
          <span className="cv-saved" aria-hidden="true">
            <CheckIcon />
            Saved
          </span>
          <button type="button" className="cv-reset" disabled>
            Reset
          </button>
          <button type="button" className="cv-export" disabled>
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
