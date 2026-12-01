import { PDFViewer } from '@react-pdf/renderer'
import { CvPdf } from './cv/CvPdf.tsx'
import { sampleCvDocument } from './cv/sampleDocument.ts'

function App() {
  return (
    <>
      <h1>CV Builder</h1>
      <PDFViewer
        className="cv-viewer"
        width="100%"
        height="1123"
        showToolbar={false}
      >
        <CvPdf document={sampleCvDocument} />
      </PDFViewer>
    </>
  )
}

export default App
