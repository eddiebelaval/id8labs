/**
 * Open every static page in a real browser, at desktop and phone width, and
 * fail on what a visitor would notice: an error status, a crash, a missing
 * heading, a broken image, or a page that scrolls sideways.
 *
 * Pages are discovered from app/, so a new page is covered the day it is added.
 * Screenshots of the front-door pages are saved for whoever made the change to
 * look at. A passing check does not mean a page looks right.
 *
 *   SMOKE_BASE_URL=http://localhost:3000 npx tsx scripts/smoke-pages.ts
 */

import { mkdirSync, readdirSync } from 'fs'
import path from 'path'
import { chromium, type Page } from '@playwright/test'

const BASE_URL = (process.env.SMOKE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const OUT = process.env.SMOKE_OUT || path.join(__dirname, '..', '.verify', 'pages')
const APP = path.join(__dirname, '..', 'app')
const CONCURRENCY = 4

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

const SCREENSHOTS = ['/', '/products', '/lab', '/writing', '/academy', '/workshops', '/contact']

/** Signed-in areas redirect to sign-in, so there is no page to judge. */
const SIGNED_IN = ['/admin', '/dashboard', '/profile']

function discoverRoutes(dir = APP, segments: string[] = []): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isFile()) return entry.name === 'page.tsx' ? ['/' + segments.join('/')] : []
    // Dynamic segments need a real slug. The article link audit covers those.
    if (!entry.isDirectory() || entry.name.startsWith('[')) return []
    const isGroup = entry.name.startsWith('(')
    return discoverRoutes(path.join(dir, entry.name), isGroup ? segments : [...segments, entry.name])
  })
}

async function checkPage(page: Page, route: string, viewport: string): Promise<string[]> {
  const problems: string[] = []
  const onError = (err: Error) => problems.push(`script error: ${err.message.split('\n')[0]}`)
  page.on('pageerror', onError)
  try {
    const response = await page.goto(BASE_URL + route, { waitUntil: 'load', timeout: 60_000 })
    const status = response?.status() ?? 0
    if (status !== 200) return [`status ${status}`]
    // A redirect off the site (graduated products) is someone else's page.
    if (new URL(page.url()).origin !== new URL(BASE_URL).origin) return []

    await page.locator('h1').first().waitFor({ state: 'attached', timeout: 5_000 })
      .catch(() => problems.push('no h1'))

    // Images below the fold load on scroll, so ask for them all before judging.
    // The first request for each one waits on image optimization, hence the long timeout.
    // Off-site images are blocked here and belong to someone else.
    await page.evaluate(() => {
      for (const img of Array.from(document.images)) img.loading = 'eager'
    })
    await page
      .waitForFunction(() => Array.from(document.images).every((img) => img.complete), null, { timeout: 60_000 })
      .catch(() => problems.push('some images never finished loading'))

    const found = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      brokenImages: Array.from(document.images)
        .filter((img) => img.complete && img.naturalWidth === 0 && img.currentSrc.startsWith(location.origin))
        .map((img) => img.currentSrc),
    }))
    if (found.overflow > 1) problems.push(`scrolls sideways by ${found.overflow}px`)
    for (const src of found.brokenImages) problems.push(`broken image: ${src}`)

    if (SCREENSHOTS.includes(route)) {
      const name = route === '/' ? 'home' : route.slice(1).replace(/\//g, '-')
      await page.screenshot({ path: path.join(OUT, `${name}-${viewport}.png`), fullPage: true })
    }
  } catch (err) {
    problems.push((err as Error).message.split('\n')[0])
  } finally {
    page.off('pageerror', onError)
  }
  return problems
}

async function main() {
  mkdirSync(OUT, { recursive: true })
  const routes = discoverRoutes()
    .filter((r) => !SIGNED_IN.some((s) => r === s || r.startsWith(`${s}/`)))
    .sort()
  if (routes.length === 0) throw new Error('Found no pages under app/, so nothing was checked.')

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const queue = VIEWPORTS.flatMap((viewport) => routes.map((route) => ({ viewport, route })))
  const failures: string[] = []
  try {
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        const context = await browser.newContext()
        // Only this site is under test. Analytics and embeds must not slow or fail it.
        await context.route(
          (url) => url.origin !== new URL(BASE_URL).origin && url.protocol.startsWith('http'),
          (route) => route.abort()
        )
        for (let job = queue.shift(); job; job = queue.shift()) {
          const { viewport, route } = job
          const page = await context.newPage()
          await page.setViewportSize({ width: viewport.width, height: viewport.height })
          const problems = await checkPage(page, route, viewport.name)
          failures.push(...problems.map((p) => `${route} (${viewport.name}): ${p}`))
          await page.close()
        }
      })
    )
  } finally {
    await browser.close()
  }

  if (failures.length > 0) {
    console.error(`✗ ${failures.length} problem(s) across ${routes.length} pages:\n`)
    for (const f of failures.sort()) console.error(`  ${f}`)
    process.exit(1)
  }
  console.log(`✓ ${routes.length} pages are sound at ${VIEWPORTS.map((v) => v.name).join(' and ')} width.`)
}

main().catch((err) => {
  console.error('Page check crashed:', err)
  process.exit(1)
})
