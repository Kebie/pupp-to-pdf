# pupp-to-pdf

Generate PDFs from URLs or HTML with Puppeteer (headless browser). Used to get consistent report generation instead of depending on FILE->PRINT in different browsers.


## Install

```bash
npm install Kebie/pupp-to-pdf
```

Puppeteer is a peer dependency and will install Chromium automatically. If you're running in Docker or CI, see the [Docker section](#docker) below.

## Example

```typescript
import { generatePDF } from 'pupp-to-pdf'
import { writeFileSync } from 'fs'

// From a URL
const pdf = await generatePDF('https://example.com')
writeFileSync('page.pdf', pdf)

// From an HTML string
const invoice = await generatePDF('<html><body><h1>Invoice #42</h1></body></html>')
writeFileSync('invoice.pdf', invoice)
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

## Next.js API Route

Drop this into `app/api/pdf/route.ts`:

```typescript
import { generatePDF } from 'pupp-to-pdf'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { url, filename } = await req.json()

  const pdf = await generatePDF(url, {
    cookies: req.cookies.getAll().map((c) => ({
      name: c.name,
      value: c.value,
      domain: new URL(url).hostname,
    })),
    waitForTimeout: 2000,
  })

  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename || 'download.pdf'}"`,
    },
  })
}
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

pupp-to-pdf reuses a single Chromium instance across calls so you're not paying the ~1-2s startup cost every time. Pages are opened and closed per call, the browser stays warm in the background.

It cleans up automatically when your process exits. If you need to explicitly kill it (e.g. in a script), you can:

```typescript
import { closeBrowser } from 'pupp-to-pdf'

await closeBrowser()
```

## License

MIT
