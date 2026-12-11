import { useEffect, useRef } from 'react'
import { pdf } from '@react-pdf/renderer'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { CvDocument } from './document.ts'
import { CvPdf } from './CvPdf.tsx'

// The browser PDF plugin paints blank when its frame is shown. Pages are
// drawn onto canvases first, and the sheet is replaced only after that draw.
GlobalWorkerOptions.workerSrc = workerUrl

export function PdfPreview({ document }: { document: CvDocument }) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const bytesRef = useRef<Uint8Array | null>(null)
  const widthRef = useRef(0)
  const generation = useRef(0)
  const paintRef = useRef<
    (bytes: Uint8Array, generationId: number) => Promise<void>
  >(async () => {})

  paintRef.current = async (bytes, generationId) => {
    const sheet = sheetRef.current
    if (sheet === null) return
    const cssWidth = sheet.clientWidth
    if (cssWidth === 0) return
    const task = getDocument({ data: bytes.slice() })
    try {
      const pdfDocument = await task.promise
      if (generationId !== generation.current) {
        await pdfDocument.cleanup()
        return
      }
      const first = await pdfDocument.getPage(1)
      const base = first.getViewport({ scale: 1 })
      const scale = (cssWidth * globalThis.devicePixelRatio) / base.width
      const canvases: HTMLCanvasElement[] = []
      for (let index = 1; index <= pdfDocument.numPages; index += 1) {
        if (generationId !== generation.current) {
          await pdfDocument.cleanup()
          return
        }
        const page = index === 1 ? first : await pdfDocument.getPage(index)
        const viewport = page.getViewport({ scale })
        const canvas = globalThis.document.createElement('canvas')
        canvas.className = 'cv-preview-page'
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        await page.render({ canvas, viewport }).promise
        canvases.push(canvas)
      }
      if (generationId !== generation.current) {
        await pdfDocument.cleanup()
        return
      }
      const scroll = sheet.scrollTop
      sheet.replaceChildren(...canvases)
      sheet.scrollTop = scroll
      widthRef.current = cssWidth
      await pdfDocument.cleanup()
    } catch (error: unknown) {
      if (generationId !== generation.current) return
      console.error('Preview PDF failed', { error })
    }
  }

  useEffect(() => {
    const generationId = generation.current + 1
    generation.current = generationId
    let active = true
    pdf(<CvPdf document={structuredClone(document)} />)
      .toBlob()
      .then(async (blob) => {
        if (!active || generationId !== generation.current) return
        const bytes = new Uint8Array(await blob.arrayBuffer())
        if (!active || generationId !== generation.current) return
        bytesRef.current = bytes
        await paintRef.current(bytes, generationId)
      })
      .catch((error: unknown) => {
        if (!active || generationId !== generation.current) return
        console.error('Preview PDF failed', { error })
      })
    return () => {
      active = false
    }
  }, [document])

  useEffect(() => {
    const sheet = sheetRef.current
    if (sheet === null) return
    const observer = new ResizeObserver(() => {
      const width = sheet.clientWidth
      const bytes = bytesRef.current
      if (bytes === null || width === 0 || width === widthRef.current) return
      const generationId = generation.current + 1
      generation.current = generationId
      void paintRef.current(bytes, generationId)
    })
    observer.observe(sheet)
    return () => {
      observer.disconnect()
    }
  }, [])

  return <div ref={sheetRef} className="cv-preview-pages" tabIndex={0} />
}
