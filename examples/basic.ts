import { generatePDF } from 'pupp-to-pdf'
import { writeFileSync } from 'fs'

async function main() {
  const pdf = await generatePDF('https://example.com', {
    format: 'A4',
    margin: { top: '1in', bottom: '1in', left: '0.75in', right: '0.75in' },
  })

  writeFileSync('output.pdf', pdf)
  console.log('Saved output.pdf')
}

main().catch(console.error)
