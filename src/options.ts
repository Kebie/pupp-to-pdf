import type { PDFOptions, CookieParam, PuppeteerLaunchOptions } from 'puppeteer'

export interface SnapPDFOptions {
  /**
   * Cookies to inject before loading the page.
   * Useful for authenticated routes.
   */
  cookies?: CookieParam[]

  /**
   * Wait for a specific CSS selector to appear before generating the PDF.
   */
  waitForSelector?: string

  /**
   * Additional delay (ms) after page load. Useful for charts or
   * animations that need time to render.
   */
  waitForTimeout?: number

  /** PDF page format. Defaults to 'Letter'. */
  format?: PDFOptions['format']

  /** Page margins. */
  margin?: PDFOptions['margin']

  /** Print background graphics. Defaults to true. */
  printBackground?: boolean

  /** Custom header HTML template. */
  headerTemplate?: string

  /** Custom footer HTML template. Use Puppeteer class placeholders like <span class="pageNumber"></span>. */
  footerTemplate?: string

  /** Whether to show header and footer. Auto-enabled if you provide a template. */
  displayHeaderFooter?: boolean

  /** Viewport width in pixels. Defaults to 816 (Letter at 96dpi). */
  viewportWidth?: number

  /** Viewport height in pixels. Defaults to 1056. */
  viewportHeight?: number

  /** Prefer CSS page size over format. Defaults to true. */
  preferCSSPageSize?: boolean

  /** Puppeteer launch options override. */
  launchOptions?: PuppeteerLaunchOptions
}

export const DEFAULT_OPTIONS: Required<
  Pick<
    SnapPDFOptions,
    | 'format'
    | 'margin'
    | 'printBackground'
    | 'displayHeaderFooter'
    | 'viewportWidth'
    | 'viewportHeight'
    | 'preferCSSPageSize'
    | 'waitForTimeout'
  >
> = {
  format: 'Letter',
  margin: {
    top: '0.5in',
    right: '0.5in',
    bottom: '0.5in',
    left: '0.5in',
  },
  printBackground: true,
  displayHeaderFooter: false,
  viewportWidth: 816,
  viewportHeight: 1056,
  preferCSSPageSize: true,
  waitForTimeout: 0,
}

export const DOCKER_LAUNCH_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
  '--disable-software-rasterizer',
]
