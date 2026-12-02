import { useEffect, useMemo, useState } from 'react'
import { PDFViewer } from '@react-pdf/renderer'
import { CvPdf } from './cv/CvPdf.tsx'
import { blankCvDocument } from './cv/document.ts'
import { CvEditor } from './editor/CvEditor.tsx'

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
      <h1>CV Builder</h1>
      <div className="editor-shell">
        <CvEditor document={document} onDocument={setDocument} />
        <div className="editor-preview">
          <PDFViewer className="cv-viewer" showToolbar={false} width="100%">
            {preview}
          </PDFViewer>
        </div>
      </div>
    </>
  )
}
