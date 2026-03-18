import { describe, it, expect } from 'vitest'
import { sanitizeFilename, isUrl, encodeContentDisposition } from '../src/utils'

describe('sanitizeFilename', () => {
  it('strips unsafe characters', () => {
    expect(sanitizeFilename('my<report>.pdf')).toBe('my-report-.pdf')
  })

  it('collapses multiple dashes', () => {
    expect(sanitizeFilename('a---b')).toBe('a-b')
  })

  it('trims leading/trailing dashes', () => {
    expect(sanitizeFilename('--hello--')).toBe('hello')
  })

  it('truncates long names', () => {
    const long = 'a'.repeat(300)
    expect(sanitizeFilename(long).length).toBeLessThanOrEqual(200)
  })
})

describe('isUrl', () => {
  it('matches http urls', () => {
    expect(isUrl('http://localhost:3000/report')).toBe(true)
  })

  it('matches https urls', () => {
    expect(isUrl('https://example.com')).toBe(true)
  })

  it('rejects html strings', () => {
    expect(isUrl('<html><body>hi</body></html>')).toBe(false)
  })

  it('rejects plain text', () => {
    expect(isUrl('not a url')).toBe(false)
  })
})

describe('encodeContentDisposition', () => {
  it('produces a valid header', () => {
    const header = encodeContentDisposition('my report.pdf')
    expect(header).toContain('attachment')
    expect(header).toContain('my-report.pdf')
  })
})
