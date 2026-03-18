/**
 * Drop-in Express route for PDF generation.
 *
 * POST /api/pdf { path: "/reports/q1-2026", filename: "Q1 Report.pdf" }
 */
import express from 'express'
import { createPDFEndpoint, closeBrowser } from 'pupp-to-pdf'

const app = express()
app.use(express.json())

const pdfHandler = createPDFEndpoint({
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  allowedPaths: ['/reports/*', '/invoices/*'],
  waitForTimeout: 1500,
  footerTemplate: `
    <div style="font-size: 9px; color: #999; width: 100%; text-align: center;">
      <span class="pageNumber"></span> / <span class="totalPages"></span>
    </div>
  `,
})

// Wire it up — the handler works with raw (req, res) so it's
// compatible with Express, Fastify, and plain http.createServer.
app.post('/api/pdf', pdfHandler as any)

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`PDF service on :${port}`))

process.on('SIGTERM', async () => {
  await closeBrowser()
  process.exit(0)
})
