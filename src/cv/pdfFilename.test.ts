import { describe, expect, it } from '@jest/globals'
import { pdfFileName } from './pdfFilename.ts'

describe('pdfFileName', () => {
  it('uses cv.pdf when the name is empty', () => {
    expect(pdfFileName('')).toBe('cv.pdf')
    expect(pdfFileName('   ')).toBe('cv.pdf')
    expect(pdfFileName('\n')).toBe('cv.pdf')
    expect(pdfFileName('...')).toBe('cv.pdf')
    expect(pdfFileName('/\\:*?"<>|')).toBe('cv.pdf')
    expect(pdfFileName('.pdf')).toBe('cv.pdf')
  })

  it('keeps a normal name and adds .pdf', () => {
    expect(pdfFileName('Ada Lovelace')).toBe('Ada Lovelace.pdf')
    expect(pdfFileName('  Ada Lovelace  ')).toBe('Ada Lovelace.pdf')
  })

  it('keeps a name with a diacritic', () => {
    expect(pdfFileName('Ștefan')).toBe('Ștefan.pdf')
  })

  it('removes characters that are illegal in a file name', () => {
    expect(pdfFileName('A/B\\C:D*E?F"G<H>I|J')).toBe('ABCDEFGHIJ.pdf')
    expect(pdfFileName('Ada\nLovelace')).toBe('AdaLovelace.pdf')
    expect(pdfFileName('Ada\u2028Lovelace')).toBe('AdaLovelace.pdf')
    expect(pdfFileName('Ada / Lovelace')).toBe('Ada Lovelace.pdf')
    expect(pdfFileName('Ada...')).toBe('Ada.pdf')
  })

  it('does not add a second .pdf suffix', () => {
    expect(pdfFileName('Ada Lovelace.pdf')).toBe('Ada Lovelace.pdf')
    expect(pdfFileName('Ada Lovelace.PDF')).toBe('Ada Lovelace.pdf')
  })

  it('caps the base name at 100 characters', () => {
    expect(pdfFileName('a'.repeat(100))).toBe(`${'a'.repeat(100)}.pdf`)
    expect(pdfFileName('a'.repeat(101))).toBe(`${'a'.repeat(100)}.pdf`)
    expect(pdfFileName(`${'a'.repeat(150)}.pdf`)).toBe(
      `${'a'.repeat(100)}.pdf`,
    )

    const emoji = '\u{1F600}'
    expect(pdfFileName(`${'a'.repeat(99)}${emoji}bc`)).toBe(
      `${'a'.repeat(99)}${emoji}.pdf`,
    )
  })
})
