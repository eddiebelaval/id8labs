import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

const send = vi.hoisted(() => vi.fn())
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))

import { GET } from '@/app/api/cron/site-probe/route'

const probe = (auth = 'Bearer secret') =>
  GET(new NextRequest('http://localhost/api/cron/site-probe', { headers: { authorization: auth } }))

/** A healthy site, with any path overridden. */
function site(overrides: Record<string, () => Response> = {}) {
  const pages: Record<string, () => Response> = {
    '/writing?filter=newsletter': () => new Response('', { status: 200 }),
    '/newsletter/issue-3': () => new Response('', { status: 200 }),
    '/newsletter': () => new Response(null, { status: 307, headers: { location: '/writing?filter=newsletter' } }),
    '/api/newsletter/subscribe': () => new Response('{}', { status: 400 }),
    ...overrides,
  }
  vi.stubGlobal('fetch', vi.fn(async (url: string) => pages[url.replace('https://id8labs.si', '')]()))
}

describe('site probe', () => {
  beforeEach(() => {
    send.mockReset().mockResolvedValue({ data: {}, error: null })
    vi.stubEnv('CRON_SECRET', 'secret')
    vi.stubEnv('ADMIN_EMAIL', 'owner@example.com')
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('turns away callers without the cron secret, and never probes for them', async () => {
    site()
    expect((await probe('Bearer wrong')).status).toBe(401)
    vi.stubEnv('CRON_SECRET', '')
    expect((await probe('Bearer ')).status).toBe(401)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('stays quiet when the site is healthy', async () => {
    site()
    expect((await probe()).status).toBe(200)
    expect(send).not.toHaveBeenCalled()
  })

  it('emails the owner what broke, once per day for the same problem', async () => {
    site({
      '/api/newsletter/subscribe': () => new Response('', { status: 500 }),
      '/newsletter': () => new Response(null, { status: 307 }),
    })
    const response = await probe()
    expect(response.status).toBe(500)
    expect((await response.json()).failures).toEqual([
      'newsletter redirect: redirects to ""',
      'signup validation: expected 400, got 500',
    ])
    await probe()
    const [[message, first], [, second]] = send.mock.calls
    expect(message.to).toBe('owner@example.com')
    expect(message.text).toContain('signup validation: expected 400, got 500')
    expect(first.idempotencyKey).toBe(second.idempotencyKey)
  })

  it('reports a page that cannot be reached', async () => {
    site({ '/newsletter/issue-3': () => { throw new Error('timed out') } })
    expect((await (await probe()).json()).failures).toEqual(['newsletter issue: timed out'])
  })
})
