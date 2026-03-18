import { Page } from 'puppeteer'
import { getBrowser } from './browser'
import { SnapPDFOptions, DEFAULT_OPTIONS } from './options'
import { isUrl } from './utils'

/**
 * Generate a PDF from a URL or raw HTML string.
 *
 * @param input - A URL (must start with http/https) or an HTML string.
 * @param options - Configuration for the PDF output.
 * @returns PDF as a Buffer.
 */
export async function generatePDF(
  input: string,
  options: SnapPDFOptions = {},
): Promise<Buffer> {
  const browser = await getBrowser(options.launchOptions)
  const page = await browser.newPage()

  try {
    await page.setViewport({
      width: options.viewportWidth ?? DEFAULT_OPTIONS.viewportWidth,
      height: options.viewportHeight ?? DEFAULT_OPTIONS.viewportHeight,
      deviceScaleFactor: 1,
    })

    // Inject cookies before navigation
    if (options.cookies?.length) {
      await page.setCookie(...options.cookies)
    }

    // Load content
    if (isUrl(input)) {
      await page.goto(input, { waitUntil: 'networkidle0', timeout: 30_000 })
    } else {
      await page.setContent(input, {
        waitUntil: 'domcontentloaded',
        timeout: 30_000,
      })
    }

    // Wait for a specific element if requested
    if (options.waitForSelector) {
      await page.waitForSelector(options.waitForSelector, { timeout: 15_000 })
    }

    // Extra delay for dynamic content (charts, animations)
    const delay =
      options.waitForTimeout ?? DEFAULT_OPTIONS.waitForTimeout
    if (delay > 0) {
      await sleep(page, delay)
    }

    const showHeaderFooter =
      options.displayHeaderFooter ??
      !!(options.headerTemplate || options.footerTemplate)

    const pdfBuffer = await page.pdf({
      format: options.format ?? DEFAULT_OPTIONS.format,
      margin: options.margin ?? DEFAULT_OPTIONS.margin,
      printBackground: options.printBackground ?? DEFAULT_OPTIONS.printBackground,
      preferCSSPageSize:
        options.preferCSSPageSize ?? DEFAULT_OPTIONS.preferCSSPageSize,
      displayHeaderFooter: showHeaderFooter,
      ...(options.headerTemplate ? { headerTemplate: options.headerTemplate } : {}),
      ...(options.footerTemplate ? { footerTemplate: options.footerTemplate } : {}),
    })

    return Buffer.from(pdfBuffer)
  } finally {
    await page.close()
  }
}

function sleep(page: Page, ms: number): Promise<void> {
  return page.evaluate(
    (duration: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, duration)),
    ms,
  )
}
