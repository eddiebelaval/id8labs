#!/usr/bin/env node
/**
 * The self-test. One command that answers "is this change safe to show?"
 *
 *   npm run verify            fast checks, production build, every page in a browser
 *   npm run verify -- --fast  fast checks only (types, lint, unit tests, essays)
 *   npm run verify:full       everything, plus the end-to-end suite
 *
 * It runs without secrets. When Supabase is not configured, a placeholder is
 * used, pages that read the database render their empty state, and the summary
 * says which checks did not run. Nothing is skipped silently.
 *
 * E2E_REPEAT=3 runs each end-to-end test three times, to expose flaky ones.
 *
 * Logs, timings (summary.json) and page screenshots land in .verify/. Stop `next dev` first:
 * the build and the dev server share .next.
 */

import { spawn } from 'node:child_process'
import { createWriteStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, '.verify')
const PORT = process.env.VERIFY_PORT || '3100'
const BASE_URL = `http://localhost:${PORT}`

const args = process.argv.slice(2)
const unknown = args.filter((a) => !['--fast', '--full'].includes(a))
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(' ')}. Use --fast or --full.`)
  process.exit(2)
}
const fast = args.includes('--fast')
const full = args.includes('--full')

// Next loads .env.local itself, so look there too before using a placeholder.
const envFiles = ['.env.local', '.env.production.local', '.env.production', '.env']
const inEnvFile = (key) =>
  envFiles.some((f) => {
    const file = path.join(ROOT, f)
    return existsSync(file) && new RegExp(`^${key}=.+`, 'm').test(readFileSync(file, 'utf8'))
  })
const hasDatabase = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'].every(
  (key) => process.env[key] || inEnvFile(key)
)

const systemChromium = '/opt/pw-browsers/chromium'
const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: '1',
  LINK_CHECK_BASE_URL: BASE_URL,
  SMOKE_BASE_URL: BASE_URL,
  SMOKE_OUT: path.join(OUT, 'pages'),
  ...(!hasDatabase && {
    NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder',
  }),
  ...(!process.env.CHROMIUM_PATH && existsSync(systemChromium) && { CHROMIUM_PATH: systemChromium }),
}

const results = []

function run(name, command, commandArgs, extraEnv = {}) {
  const log = path.join(OUT, `${name.replace(/\W+/g, '-')}.log`)
  const started = Date.now()
  return new Promise((resolve) => {
    const child = spawn(command, commandArgs, { cwd: ROOT, env: { ...env, ...extraEnv } })
    const file = createWriteStream(log)
    let output = ''
    const collect = (chunk) => {
      output += chunk
      file.write(chunk)
    }
    child.stdout.on('data', collect)
    child.stderr.on('data', collect)
    child.on('error', (err) => collect(`${err.message}\n`))
    child.on('close', (code) => {
      file.end()
      const ok = code === 0
      const seconds = Math.round((Date.now() - started) / 1000)
      results.push({ name, ok, seconds })
      console.log(`${ok ? '✓' : '✗'} ${name} (${seconds}s)`)
      const skipped = output
        .replace(/\x1b\[[0-9;]*m/g, '')
        .match(/^\s*(?:Tests\s.*?)?(\d+) skipped/m)
      if (skipped) console.log(`    ${skipped[1]} tests skipped themselves. See ${path.relative(ROOT, log)}`)
      if (!ok) {
        const tail = output.trimEnd().split('\n').slice(-25)
        console.log(tail.map((line) => `    ${line}`).join('\n'))
        console.log(`    full log: ${path.relative(ROOT, log)}`)
      }
      resolve(ok)
    })
  })
}

/** Start the built site, run the checks against it, and always stop it. */
async function withServer(checks) {
  const next = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next')
  const server = spawn(process.execPath, [next, 'start', '-p', PORT], { cwd: ROOT, env })
  const log = createWriteStream(path.join(OUT, 'server.log'), { flags: 'a' })
  server.stdout.pipe(log)
  server.stderr.pipe(log)
  const exited = new Promise((resolve) => server.on('close', resolve))
  try {
    for (let i = 0; i < 60 && server.exitCode === null; i++) {
      if (await responds()) {
        await checks()
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
    results.push({ name: 'server', ok: false })
    console.log('✗ server did not start. See .verify/server.log')
  } finally {
    server.kill()
    await exited
  }
}

async function responds() {
  try {
    await fetch(BASE_URL, { signal: AbortSignal.timeout(5000) })
    return true
  } catch {
    return false
  }
}

// Checked before the slow work, so we never test some other server by mistake.
if (!fast && (await responds())) {
  console.error(`✗ Port ${PORT} is already in use. Set VERIFY_PORT to a free one.`)
  process.exit(1)
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

await Promise.all([
  run('essays', 'npx', ['tsx', 'scripts/validate-essays.ts']),
  run('types', 'npx', ['tsc', '--noEmit']),
  run('lint', 'npx', ['next', 'lint']),
  run('unit tests', 'npx', ['vitest', 'run']),
])

if (!fast) {
  if (await run('build', 'npx', ['next', 'build'])) {
    await withServer(async () => {
      // One after the other: both drive a browser, and competing for CPU
      // turns slow pages into false failures.
      await run('pages', 'npx', ['tsx', 'scripts/smoke-pages.ts'])
      await run('article links', 'npx', ['tsx', 'scripts/check-article-links.ts'])
    })
  }

  // Redirects are fixed at build time, and the end-to-end suite visits the
  // legacy marketplace routes that production redirects, so it needs its own build.
  if (full && (await run('build for e2e', 'npx', ['next', 'build'], { DISABLE_MARKETPLACE_REDIRECTS: 'true' }))) {
    await withServer(() =>
      run(
        'end to end',
        'npx',
        ['playwright', 'test', '--project=chromium', '--trace=off', '--workers=3',
          `--repeat-each=${process.env.E2E_REPEAT || 1}`,
          ...(hasDatabase ? [] : ['--grep-invert=@catalogue'])],
        { PLAYWRIGHT_BASE_URL: BASE_URL, PLAYWRIGHT_EXTERNAL_SERVER: '1' }
      )
    )
  }
}

writeFileSync(
  path.join(OUT, 'summary.json'),
  JSON.stringify({ database: hasDatabase, results }, null, 2)
)

const failed = results.filter((r) => !r.ok)
console.log()
if (!hasDatabase && !fast) {
  console.log('Not covered: pages were checked with an empty catalogue, because Supabase is not configured.')
  if (full) console.log('Not run: end-to-end tests tagged @catalogue, which need real catalogue data.')
}
if (!fast && !full) console.log('Not run: the end-to-end suite. Use npm run verify:full.')
if (failed.length) {
  console.log(`FAILED: ${failed.map((r) => r.name).join(', ')}`)
  process.exit(1)
}
console.log(`PASSED: ${results.map((r) => r.name).join(', ')}`)
