import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import Header from '@/components/Header'
import Home from '@/app/page'
import { getLeadDaily } from '@/lib/shipped/frontpage'

vi.mock('next/navigation', () => ({ usePathname: () => '/products' }))
vi.mock('next/link', () => ({
  default: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>,
}))
vi.mock('@/lib/mdx-essays', () => ({
  getAllEssays: () => [
    { slug: 'what-an-agent-loves', title: 'What an Agent Loves', date: '2026-09-17', category: 'research', excerpt: 'A field note from the work.' },
  ],
}))
vi.mock('next/image', () => ({
  default: ({ fill, priority, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) => <img {...props} alt={props.alt} />,
}))

afterEach(cleanup)

describe('Studio navigation', () => {
  it('offers the studio destinations and marks the current page', () => {
    render(<Header />)
    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(nav.querySelectorAll('a')).toHaveLength(5)
    expect(screen.getByRole('link', { name: 'Software' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Notebook' })).toHaveAttribute('href', '/writing')
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/eddie')
    expect(screen.getByRole('link', { name: 'Work with us' })).toHaveAttribute('href', 'https://hamato.systems')
    expect(screen.queryByRole('link', { name: 'Teaching' })).not.toBeInTheDocument()
  })

  it('opens the mobile destinations, closes with Escape, and returns focus', () => {
    render(<Header />)
    const toggle = screen.getByRole('button', { name: 'Open navigation menu' })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
  })

  it('closes the mobile menu when a resource is chosen', () => {
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    fireEvent.click(screen.getByRole('link', { name: 'StackShack' }))
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()
  })
})

describe('Studio homepage (commissioned work)', () => {
  it('leads with the method and sends the main call to action to Hamato', () => {
    render(<Home />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your workarounds, made into systems.')
    const ctas = screen.getAllByRole('link', { name: /Bring us one manual process/ })
    expect(ctas).toHaveLength(2)
    for (const cta of ctas) expect(cta).toHaveAttribute('href', 'https://hamato.systems')
    expect(screen.getByRole('link', { name: /See how a chain runs/ })).toHaveAttribute('href', '#method')
    expect(screen.getAllByText('Human gate').length).toBeGreaterThan(0)
  })

  it('shows the production case study and the open work as proof', () => {
    render(<Home />)
    expect(screen.getByText('Proof in production')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /A Slightly Different World/ })).toHaveAttribute('href', '/writing/a-slightly-different-world')
    expect(screen.getByRole('link', { name: /The Astrologer’s Ephemeris/ })).toHaveAttribute('href', '/writing/the-astrologers-ephemeris')
    expect(screen.getByRole('link', { name: /Software · Composer/ })).toHaveAttribute('href', '/products/composer')
    expect(screen.getByRole('link', { name: /All the software/ })).toHaveAttribute('href', '/products')
  })

  it('shows the current Shipped edition while keeping the entry in the studio', () => {
    const html = renderToStaticMarkup(<Home />)
    const lead = getLeadDaily()
    expect(lead).toBeDefined()
    expect(html).toContain('href="/shipped"')
    expect(html).not.toContain('href="https://eddiebelaval.github.io/shipped/')
    expect(html).toContain(lead!.date.slice(0, 4))
  })

  it('publishes studio and product structured data in the server HTML', () => {
    const html = renderToStaticMarkup(<Home />)
    const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
    expect(raw).toBeDefined()
    const graph = JSON.parse(raw!)['@graph']
    expect(graph.find((item: { '@type': string }) => item['@type'] === 'Organization').description).toContain('independent software studio')
    expect(graph.filter((item: { '@type': string }) => item['@type'] === 'SoftwareApplication')).toHaveLength(3)
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'Service')).toBe(false)
    expect(html).not.toContain('priceCurrency')
  })
})
