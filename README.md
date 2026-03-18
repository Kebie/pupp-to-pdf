# pupp-to-pdf

Generate PDFs from URLs or HTML with Puppeteer (headless browser). Used to get consistent report generation instead of depending on FILE->PRINT in different browsers.


## Install

```bash
npm install pupp-to-pdf
```

Puppeteer is a peer dependency and will install Chromium automatically. If you're running in Docker or CI, see the [Docker section](#docker) below.

## Example

```typescript
import { generatePDF, closeBrowser } from 'pupp-to-pdf'
import { writeFileSync } from 'fs'

// From a URL
const pdf = await generatePDF('https://example.com')
writeFileSync('page.pdf', pdf)

// From an HTML string
const invoice = await generatePDF('<html><body><h1>Invoice #42</h1></body></html>')
writeFileSync('invoice.pdf', invoice)

// Don't forget to close when you're done
await closeBrowser()
```

## Authenticated Pages

```typescript
const pdf = await generatePDF('https://myapp.com/reports/dashboard', {
  cookies: [
    { name: 'session', value: 'abc123', domain: 'myapp.com' },
  ],
  waitForSelector: '.chart-container canvas',
  waitForTimeout: 2000,
})
```

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `cookies` | `CookieParam[]` | — | Cookies to inject before page load |
| `waitForSelector` | `string` | — | CSS selector to wait for before generating |
| `waitForTimeout` | `number` | `0` | Extra delay in ms (for charts, animations) |
| `format` | `string` | `'Letter'` | Page format (`Letter`, `A4`, etc.) |
| `margin` | `object` | `0.5in` all sides | Page margins |
| `printBackground` | `boolean` | `true` | Include background colors/images |
| `headerTemplate` | `string` | — | Custom header HTML |
| `footerTemplate` | `string` | — | Custom footer HTML (supports `<span class="pageNumber">`) |
| `viewportWidth` | `number` | `816` | Browser viewport width in px |
| `viewportHeight` | `number` | `1056` | Browser viewport height in px |
| `preferCSSPageSize` | `boolean` | `true` | Let CSS `@page` override format |
| `launchOptions` | `object` | — | Puppeteer launch overrides |

## Express / Node Endpoint

Drop-in handler that works with Express, Fastify, or plain `http.createServer`:

```typescript
import express from 'express'
import { createPDFEndpoint } from 'pupp-to-pdf'

const app = express()
app.use(express.json())

app.post('/api/pdf', createPDFEndpoint({
  baseUrl: 'https://myapp.com',
  allowedPaths: ['/reports/*', '/invoices/*'],
  waitForTimeout: 1500,
}) as any)

app.listen(4000)
```

Then:

```bash
curl -X POST http://localhost:4000/api/pdf \
  -H 'Content-Type: application/json' \
  -d '{"path": "/reports/q1-2026", "filename": "Q1 Report.pdf"}' \
  --output report.pdf
```

## Docker

In Docker / CI where you install Chromium separately, skip the bundled download and point to your binary:

```dockerfile
RUN apk add --no-cache chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
```

pupp-to-pdf picks up `PUPPETEER_EXECUTABLE_PATH` automatically and uses Docker-safe launch flags by default (`--no-sandbox`, `--disable-dev-shm-usage`, etc.).

## Browser Lifecycle

pupp-to-pdf reuses a single browser instance across calls for performance. It auto-reconnects if the browser crashes. For clean shutdown:

```typescript
import { closeBrowser } from 'pupp-to-pdf'

process.on('SIGTERM', async () => {
  await closeBrowser()
  process.exit(0)
})
```

## License

MIT
