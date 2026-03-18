import { describe, it, expect, afterAll } from 'vitest'
import { generatePDF, closeBrowser } from '../src'

afterAll(async () => {
  await closeBrowser()
})

describe('generatePDF', () => {
  it('generates a pdf from an html string', async () => {
    const html = '<html><body><h1>Hello</h1></body></html>'
    const buffer = await generatePDF(html)

    expect(buffer).toBeInstanceOf(Buffer)
    expect(buffer.length).toBeGreaterThan(0)

    // PDF files start with %PDF
    const header = buffer.subarray(0, 5).toString()
    expect(header).toBe('%PDF-')
  }, 30_000)

  it('respects custom format and margins', async () => {
    const html = '<html><body><p>Test</p></body></html>'
    const buffer = await generatePDF(html, {
      format: 'A4',
      margin: { top: '1in', bottom: '1in', left: '1in', right: '1in' },
    })

    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-')
  }, 30_000)

  it('waits for timeout before generating', async () => {
    const html = `
      <html><body>
        <div id="target">loading...</div>
        <script>
          setTimeout(() => {
            document.getElementById('target').textContent = 'done'
          }, 500)
        </script>
      </body></html>
    `
    const buffer = await generatePDF(html, { waitForTimeout: 1000 })
    expect(buffer.length).toBeGreaterThan(0)
  }, 30_000)
})
