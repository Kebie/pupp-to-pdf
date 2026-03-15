import puppeteer, { Browser, PuppeteerLaunchOptions } from 'puppeteer'
import { DOCKER_LAUNCH_ARGS } from './options'

let browserInstance: Browser | null = null
let launching: Promise<Browser> | null = null

function defaultLaunchOptions(): PuppeteerLaunchOptions {
  const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH
  return {
    headless: true,
    args: DOCKER_LAUNCH_ARGS,
    ...(executablePath ? { executablePath } : {}),
  }
}

/**
 * Returns a shared browser instance. Creates one if it doesn't exist
 * or if the previous one was disconnected.
 */
export async function getBrowser(
  overrides?: PuppeteerLaunchOptions,
): Promise<Browser> {
  if (browserInstance?.connected) {
    return browserInstance
  }

  // Avoid launching multiple browsers if called concurrently
  if (launching) {
    return launching
  }

  launching = puppeteer
    .launch({ ...defaultLaunchOptions(), ...overrides })
    .then((browser) => {
      browserInstance = browser

      browser.on('disconnected', () => {
        browserInstance = null
      })

      return browser
    })
    .finally(() => {
      launching = null
    })

  return launching
}

/**
 * Close the shared browser instance. Call this during graceful shutdown.
 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance?.connected) {
    await browserInstance.close()
    browserInstance = null
  }
}
