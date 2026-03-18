import { generatePDF, closeBrowser } from 'pupp-to-pdf'
import { writeFileSync } from 'fs'

const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 40px; color: #333; }
    h1 { color: #1a1a1a; margin-bottom: 4px; }
    .meta { color: #666; margin-bottom: 32px; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th { text-align: left; border-bottom: 2px solid #333; padding: 8px 0; }
    td { padding: 8px 0; border-bottom: 1px solid #eee; }
    .total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; }
  </style>
</head>
<body>
  <h1>Invoice #1042</h1>
  <p class="meta">March 15, 2026 &mdash; Acme Corp</p>
  <table>
    <thead>
      <tr><th>Item</th><th>Qty</th><th>Price</th></tr>
    </thead>
    <tbody>
      <tr><td>Widget A</td><td>10</td><td>$50.00</td></tr>
      <tr><td>Widget B</td><td>5</td><td>$125.00</td></tr>
      <tr><td>Consulting (hrs)</td><td>8</td><td>$960.00</td></tr>
      <tr class="total"><td>Total</td><td></td><td>$1,135.00</td></tr>
    </tbody>
  </table>
</body>
</html>
`

async function main() {
  const pdf = await generatePDF(invoiceHTML, {
    format: 'Letter',
    margin: { top: '0.5in', bottom: '0.5in', left: '0.5in', right: '0.5in' },
  })

  writeFileSync('invoice.pdf', pdf)
  console.log('Saved invoice.pdf')

  await closeBrowser()
}

main().catch(console.error)
