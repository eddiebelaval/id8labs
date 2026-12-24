import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Container, Kicker } from '@/components/editorial'
import { StudioHero } from '@/components/StudioHome'
import { homeHeadlines, type HomeHeadlineKey } from '@/lib/studio'

// Review-only page: the homepage hero with each headline candidate, stacked, so they can be
// compared by eye on a preview deploy. Never served in production. Delete once a headline is picked.
export const metadata: Metadata = {
  title: 'Headline candidates',
  robots: { index: false, follow: false },
}

const notes: Record<HomeHeadlineKey, string> = {
  a: 'A · Recommended · live on the homepage in this branch',
  b: 'B · Alternative',
  c: 'C · Alternative',
}

export default function HeadlinePreview() {
  if (process.env.VERCEL_ENV === 'production') notFound()

  return (
    <>
      {(Object.keys(homeHeadlines) as HomeHeadlineKey[]).map((key) => (
        <div key={key} className="border-b border-[var(--ink)]">
          <Container className="pt-10">
            <Kicker dot>{notes[key]}</Kicker>
          </Container>
          <StudioHero headline={key} />
        </div>
      ))}
    </>
  )
}
