/**
 * Next.js App Router API route for PDF generation.
 * Drop into: app/api/pdf/route.ts
 *
 * POST /api/pdf { url: "https://myapp.com/reports/q1", filename: "Q1 Report.pdf" }
 */
import { generatePDF } from 'pupp-to-pdf'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { url, filename } = await req.json()

    if (!url) {
      return NextResponse.json({ error: 'Missing url' }, { status: 400 })
    }

    // Forward the current user's cookies so authenticated pages render
    const cookies = req.cookies.getAll().map((c) => ({
      name: c.name,
      value: c.value,
      domain: new URL(url).hostname,
    }))

    const pdf = await generatePDF(url, {
      cookies,
      waitForTimeout: 2000,
      footerTemplate: `
        <div style="font-size: 9px; color: #999; width: 100%; text-align: center;">
          Page <span class="pageNumber"></span> of <span class="totalPages"></span>
        </div>
      `,
    })

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename || 'download.pdf'}"`,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF generation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
