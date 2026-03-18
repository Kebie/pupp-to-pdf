import { generatePDF, closeBrowser } from 'pupp-to-pdf'
import { writeFileSync } from 'fs'

async function main() {
  const pdf = await generatePDF('https://myapp.local/reports/dashboard', {
    cookies: [
      {
        name: 'session_id',
        value: 'your-session-token-here',
        domain: 'myapp.local',
      },
    ],
    // Wait for chart library to finish rendering
    waitForSelector: '.chart-container canvas',
    waitForTimeout: 2000,
    footerTemplate: `
      <div style="font-size: 9px; color: #666; width: 100%; text-align: center; padding: 0 0.5in;">
        Page <span class="pageNumber"></span> of <span class="totalPages"></span>
      </div>
    `,
  })

  writeFileSync('report.pdf', pdf)
  console.log('Saved report.pdf')

  await closeBrowser()
}

main().catch(console.error)
