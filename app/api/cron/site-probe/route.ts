import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

/**
 * Checks the public newsletter and signup path on production every 30 minutes
 * (vercel.json) and emails the owner when something is wrong. Magazine signups
 * once failed on production for months and nothing noticed.
 *
 * It runs on the same host as the site, so it cannot report a full outage.
 * Never request /brand/* here: a probe that lands before a deploy can make
 * Cloudflare cache a 404.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const SITE = 'https://id8labs.si'

function request(path: string, init?: RequestInit) {
  return fetch(SITE + path, {
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
    ...init,
  })
}

async function expectStatus(expected: number, path: string, init?: RequestInit) {
  const { status } = await request(path, init)
  if (status !== expected) throw new Error(`expected ${expected}, got ${status}`)
}

const CHECKS: Record<string, () => Promise<void>> = {
  'newsletter tab': () => expectStatus(200, '/writing?filter=newsletter'),
  'newsletter issue': () => expectStatus(200, '/newsletter/issue-3'),
  'newsletter redirect': async () => {
    const location = (await request('/newsletter')).headers.get('location') ?? ''
    if (!location.includes('/writing?filter=newsletter')) throw new Error(`redirects to "${location}"`)
  },
  // An invalid address must be turned away by validation, not crash.
  'signup validation': () =>
    expectStatus(400, '/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'synthetic-check-invalid', source: 'synthetic-check' }),
    }),
}

async function alertOwner(failures: string[]) {
  const to = process.env.ADMIN_EMAIL
  const key = process.env.RESEND_API_KEY
  if (!to || !key) throw new Error('ADMIN_EMAIL or RESEND_API_KEY is not set')

  // The key makes Resend drop repeats, so a lasting problem sends one email a day.
  const day = new Date().toISOString().slice(0, 10)
  const names = failures.map((f) => f.split(':')[0].replace(/ /g, '-')).join('_')
  const { error } = await new Resend(key).emails.send(
    {
      from: 'id8Labs <hello@id8labs.tech>',
      to,
      subject: `id8labs.si: ${failures.length} site check${failures.length === 1 ? '' : 's'} failing`,
      text: `These checks on ${SITE} are failing:\n\n${failures.map((f) => `- ${f}`).join('\n')}\n`,
    },
    { idempotencyKey: `site-probe-${day}-${names}` }
  )
  // The same key with a different message is a repeat too, not a failed alert.
  if (error && error.name !== 'invalid_idempotent_request') throw new Error(error.message)
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const outcomes = await Promise.all(
    Object.entries(CHECKS).map(async ([name, check]) => {
      try {
        await check()
        return null
      } catch (err) {
        return `${name}: ${(err as Error).message}`
      }
    })
  )
  const failures = outcomes.filter((o): o is string => o !== null)
  if (failures.length === 0) return NextResponse.json({ ok: true })

  console.error('[site-probe]', failures)
  try {
    await alertOwner(failures)
  } catch (err) {
    console.error('[site-probe] could not send the alert:', err)
  }
  return NextResponse.json({ ok: false, failures }, { status: 500 })
}
