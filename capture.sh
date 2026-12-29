#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR for capture evidence.}"
PLAYWRIGHT_DIR="$HOME/.local/share/omgithub-playwright"

run() {
  /usr/bin/time -p "$@"
}

run node --version
run mkdir -p "$CAPTURE_DIR"
platform="$(run uname -s)"
if [[ "$platform" == Linux && -s "$PLAYWRIGHT_DIR/display" ]]; then
  export DISPLAY=":$(run cat "$PLAYWRIGHT_DIR/display")"
fi
export CAPTURE_URL CAPTURE_DIR PLAYWRIGHT_DIR
run node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'

const runtime = process.env.PLAYWRIGHT_DIR
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
mkdirSync(output, { recursive: true })
let browser
let exitCode = 1
const elapsed = (label, start) => console.log(`${label}: ${(performance.now() - start).toFixed(0)}ms`)
const temporary = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })

try {
  let started = performance.now()
  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  } catch (error) {
    throw temporary(error)
  }
  elapsed('Browser launch', started)

  for (const [name, width, height] of [['desktop', 1280, 800], ['mobile', 390, 844]]) {
    started = performance.now()
    let page
    try {
      page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile' })
    } catch (error) {
      throw temporary(error)
    }
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error.message))
    let response
    try {
      response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
    } catch (error) {
      throw temporary(error)
    }
    if (!response) throw temporary(new Error(`No response navigating to ${url}`))
    if (!response.ok()) {
      const status = response.status()
      throw Object.assign(new Error(`Preview returned HTTP ${status}: ${url}`), { exitCode: [408, 429, 500, 502, 503, 504].includes(status) ? 75 : 1 })
    }
    elapsed(`${name} navigation`, started)

    started = performance.now()
    try {
      await page.locator('body').waitFor({ state: 'visible', timeout: 10000 })
      await page.locator('canvas').waitFor({ state: 'visible', timeout: 10000 })
      await page.waitForFunction(() => {
        const canvas = document.querySelector('canvas')
        if (!canvas || canvas.width < 1 || canvas.height < 1) return false
        const context = canvas.getContext('2d')
        if (!context) return false
        const pixel = context.getImageData(0, 0, 1, 1).data
        return pixel[3] > 0
      }, null, { timeout: 10000 })
      await page.waitForTimeout(500)
    } catch (error) {
      throw new Error(`Rendered content check failed (${name}): ${error.message}`)
    }
    elapsed(`${name} rendered-content check`, started)
    if (pageErrors.length) throw new Error(`JavaScript error (${name}): ${pageErrors.join('; ')}`)

    started = performance.now()
    const screenshot = join(output, `final-${name}.png`)
    try {
      await page.screenshot({ path: screenshot, timeout: 30000 })
    } catch (error) {
      if (error.name === 'TimeoutError' || !browser.isConnected()) throw temporary(error)
      throw error
    }
    if (statSync(screenshot).size < 1024) throw new Error(`Screenshot is unexpectedly small: ${screenshot}`)
    elapsed(`${name} screenshot`, started)
    await page.close()
  }
  exitCode = 0
} catch (error) {
  console.error(error)
  exitCode = error.exitCode || 1
} finally {
  if (browser) {
    try {
      const started = performance.now()
      await browser.close()
      elapsed('Browser close', started)
    } catch (error) {
      console.error(`Browser close failed: ${error.message}`)
      if (exitCode === 0) exitCode = 75
    }
  }
}
process.exitCode = exitCode
NODE
