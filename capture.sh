#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence directory}"
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"

/usr/bin/time -p node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
let browser
let failure
const temporary = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })

try {
  let require
  let chromium
  let config
  try {
    require = createRequire(join(runtime, 'package.json'))
    ;({ chromium } = require('playwright'))
    const configFile = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
    config = (await import('node:fs')).readFileSync(configFile, 'utf8')
    config = JSON.parse(config)
  } catch (error) {
    throw temporary(`Browser setup unavailable: ${error.message}`)
  }
  if (process.platform === 'linux') {
    try { process.env.DISPLAY ||= ':' + (await import('node:fs')).readFileSync(join(runtime, 'display'), 'utf8').trim() }
    catch (error) { throw temporary(`Browser display unavailable: ${error.message}`) }
  }
  mkdirSync(output, { recursive: true })
  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  } catch (error) {
    throw temporary(`Browser launch failed: ${error.message}`)
  }

  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    let page
    try {
      page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile' })
    } catch (error) {
      throw temporary(`Could not create ${name} browser page: ${error.message}`)
    }
    page.setDefaultTimeout(30000)
    const pageErrors = []
    const failedRequests = []
    page.on('pageerror', error => pageErrors.push(error.message))
    page.on('requestfailed', request => failedRequests.push(`${request.url()}: ${request.failure()?.errorText || 'request failed'}`))
    let response
    try {
      response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
    } catch (error) {
      await page.close().catch(() => {})
      throw temporary(`Navigation to ${url} failed: ${error.message}`)
    }
    if (!response) {
      await page.close().catch(() => {})
      throw temporary(`No HTTP response while opening ${url}`)
    }
    if (response.status() >= 500 || [408, 429].includes(response.status())) {
      await page.close().catch(() => {})
      throw temporary(`Preview returned HTTP ${response.status()}`)
    }
    if (!response.ok()) {
      await page.close().catch(() => {})
      throw new Error(`Preview returned HTTP ${response.status()} for ${url}`)
    }

    try {
      await page.waitForFunction(() => {
        const body = document.body
        if (!body || getComputedStyle(body).visibility === 'hidden' || getComputedStyle(body).display === 'none') return false
        const game = document.querySelector('#game')
        const canvas = game?.querySelector('canvas')
        const rect = canvas?.getBoundingClientRect()
        return Boolean(canvas && rect.width >= 100 && rect.height >= 100 && document.querySelector('.hud-top'))
      }, { timeout: 20000 })
      await page.waitForTimeout(1200)
    } catch (error) {
      const detail = pageErrors.length ? `; page errors: ${pageErrors.join(' | ')}` : ''
      const requests = failedRequests.length ? `; failed requests: ${failedRequests.join(' | ')}` : ''
      await page.close().catch(() => {})
      throw new Error(`Rendered game did not become visible at ${name} size${detail}${requests}`)
    }
    if (pageErrors.length) {
      const detail = pageErrors.join(' | ')
      await page.close().catch(() => {})
      throw new Error(`JavaScript rendering errors at ${name} size: ${detail}`)
    }
    try {
      await page.screenshot({ path: join(output, `final-${name}.png`), fullPage: false, timeout: 30000 })
      console.log(`Saved ${join(output, `final-${name}.png`)}`)
    } catch (error) {
      await page.close().catch(() => {})
      throw temporary(`Screenshot capture failed at ${name} size: ${error.message}`)
    }
    await page.close()
  }
} catch (error) {
  failure = error
  console.error(error.message || error)
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) {
      if (!failure) failure = temporary(`Could not close capture browser: ${error.message}`)
      console.error(error.message)
    }
  }
}
if (failure) process.exitCode = failure.exitCode || 1
NODE
