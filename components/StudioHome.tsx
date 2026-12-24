import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container, EditorialButton, Kicker, Pipeline, Rule, SectionHead } from '@/components/editorial'
import { HAMATO_URL, homeHeadlines, type HomeHeadlineKey } from '@/lib/studio'
import { getAllEssays } from '@/lib/mdx-essays'
import { writingHref } from '@/lib/writing-href'
import { getLeadDaily } from '@/lib/shipped/frontpage'

const meta = 'font-[family-name:var(--font-mono)] text-[11px] text-[var(--muted)]'
const textLink = 'inline-flex items-center gap-2 py-2 font-[family-name:var(--font-narrow)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink)] transition-colors hover:text-id8-orange'
const CTA_LABEL = 'Bring us one manual process'

function dateLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  })
}

const chain = [
  { label: 'Frustration', note: 'We start where the work hurts: the copy-paste, the chase, the handoff that lives in one person’s head.' },
  { label: 'Primitives', note: 'We break it into small moves. Look something up, capture a record, check a claim, prepare a decision.' },
  { label: 'Human gate', human: true, note: 'A person approves what matters. The system prepares, you decide.' },
  { label: 'Running system', note: 'It runs inside the tools you already use, and it is tested on real jobs before anyone relies on it.' },
]

const engagement = [
  'We watch the real work, not the org chart.',
  'We agree on one bounded fix.',
  'We build it in the tools you already use.',
  'We test it against actual jobs before your team relies on it.',
]

const openWork = [
  {
    kicker: 'Field note · Stop Scrolling',
    title: 'A Slightly Different World',
    story: 'An agent fleet cut an ad over two nights. Review held it three times, until the cuts stopped landing in a slightly different world.',
    stat: '22 versions · $16.32',
    href: '/writing/a-slightly-different-world',
  },
  {
    kicker: 'Release · Resonance',
    title: 'The Astrologer’s Ephemeris',
    story: 'A birth chart instrument that tags every value as measured or lore. It went live only after ten rounds of independent review.',
    stat: '10 review rounds · runs on your device',
    href: '/writing/the-astrologers-ephemeris',
  },
  {
    kicker: 'Software · Composer',
    title: 'Composer',
    story: 'A writing partner that remembers your story. Built when production teams needed context that survived between sessions.',
    stat: 'Live · free',
    href: '/products/composer',
  },
]

/** The hero, parameterised by headline so /preview/headlines can show the candidates side by side. */
export function StudioHero({ headline = 'a' }: { headline?: HomeHeadlineKey }) {
  const { plain, em } = homeHeadlines[headline]
  const size = headline === 'b'
    ? 'text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.04]'
    : 'text-[clamp(3.25rem,7.8vw,6.5rem)] leading-[0.98]'

  return (
    <section className="pb-16 pt-16 md:pb-24 md:pt-24" aria-labelledby={`studio-heading-${headline}`}>
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Kicker className="!text-[var(--muted)]">Independent software studio</Kicker>
          <span className={`${meta} hidden sm:block`}>Miami, Florida · Building in public</span>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end lg:gap-16">
          <h1 id={`studio-heading-${headline}`} className={`font-[family-name:var(--font-display)] font-normal tracking-[-0.045em] text-[var(--ink)] ${size}`}>
            {plain} <em className="italic text-id8-orange">{em}</em>
          </h1>
          <div className="max-w-md lg:pb-1">
            <p className="text-lg leading-relaxed text-[var(--body)]">id8Labs builds primitive chains: small, tested steps that connect the tools you already use, with a person approving what matters. We build our own products this way, in public. Then we build them inside businesses.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <EditorialButton href={HAMATO_URL} external>{CTA_LABEL} <ArrowUpRight size={16} aria-hidden="true" /></EditorialButton>
              <Link href="#method" className={textLink}>See how a chain runs <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default function StudioHome() {
  const latestNote = getAllEssays()[0]
  const edition = getLeadDaily()

  return (
    <>
      <StudioHero />

      <section id="method" className="scroll-mt-28 pb-24" aria-labelledby="method-heading">
        <Container>
          <SectionHead title={<span id="method-heading">How a chain runs.</span>} meta="The method" />
          <div className="mt-10">
            <Pipeline title="One chain, end to end" steps={chain.map(({ label, human }) => ({ label, human }))} />
          </div>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {chain.map((step, index) => (
              <li key={step.label} className="border-t border-[var(--hair)] pt-5">
                <p className={meta}>{String(index + 1).padStart(2, '0')} · {step.label}</p>
                <p className="mt-3 text-base leading-relaxed text-[var(--body)]">{step.note}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-y border-[var(--hair)] bg-[var(--paper-shadow)] py-16 md:py-20" aria-labelledby="proof-heading">
        <Container>
          <div className="grid gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-20">
            <article className="rounded-[14px] border border-[var(--hair-hard)] bg-[var(--paper)] p-7 sm:p-9">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <Kicker className="!text-[var(--muted)]">Proof in production</Kicker>
                <span className={meta}>Running since May 2026</span>
              </div>
              <h2 id="proof-heading" className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.03em]">A professional services firm stopped opening files by hand.</h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--body)]">An intake system now assigns the file number, creates the folders, retrieves the public records, and files the documents. It runs on the firm’s own server, and the firm’s IT installs each release only after it is verified.</p>
              <p className={`${meta} mt-7 border-t border-[var(--hair)] pt-5`}>Client name kept private · Built through Hamato</p>
            </article>
            <div>
              <Kicker className="!text-[var(--muted)]">How an engagement runs</Kicker>
              <ol className="mt-6">
                {engagement.map((line, index) => (
                  <li key={line} className="flex gap-5 border-b border-[var(--hair)] py-4 first:pt-0">
                    <span className={`${meta} pt-1`}>{String(index + 1).padStart(2, '0')}</span>
                    <span className="text-base leading-relaxed text-[var(--ink)]">{line}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm leading-relaxed text-[var(--muted)]">Commissioned systems are delivered through Hamato, the studio’s forward-deployment practice.</p>
              <a href={HAMATO_URL} className={`${textLink} mt-3`} target="_blank" rel="noopener noreferrer">Start with Hamato <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-24" aria-labelledby="open-heading">
        <Container>
          <SectionHead title={<span id="open-heading">Built in the open.</span>} meta="The method, on our own work" />
          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {openWork.map((item) => (
              <Link key={item.href} href={item.href} className="group flex flex-col justify-between rounded-[14px] border border-[var(--hair)] p-7 transition-colors hover:border-[var(--ink)]">
                <div>
                  <p className={meta}>{item.kicker}</p>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-normal leading-tight tracking-[-0.02em] transition-colors group-hover:text-id8-orange">{item.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{item.story}</p>
                </div>
                <p className={`${meta} mt-7 border-t border-[var(--hair)] pt-5`}>{item.stat}</p>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
            <Link href="/products" className={textLink}>All the software <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link href="/lab" className={textLink}>Inside the lab <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </Container>
      </section>

      <section className="pb-24" aria-label="Now shipping">
        <Container>
          <div className="grid gap-6 border-y border-[var(--hair)] py-6 md:grid-cols-[auto_1fr_1fr] md:items-baseline md:gap-12">
            <span className="font-[family-name:var(--font-narrow)] text-xs font-semibold uppercase tracking-[0.2em]">Now</span>
            {latestNote && (
              <Link href={writingHref(latestNote)} className="block transition-colors hover:text-id8-orange">
                <span className={`${meta} block`}>Notebook · {dateLabel(latestNote.date)}</span>
                <span className="mt-2 block font-[family-name:var(--font-display)] text-xl leading-snug">{latestNote.title}</span>
              </Link>
            )}
            {edition && (
              <Link href="/shipped" className="block transition-colors hover:text-id8-orange">
                <span className={`${meta} block`}>Shipped. · {dateLabel(edition.date)}</span>
                <span className="mt-2 block font-[family-name:var(--font-display)] text-xl leading-snug">{edition.title}</span>
              </Link>
            )}
          </div>
        </Container>
      </section>

      <section className="pb-16 md:pb-24" aria-labelledby="founder-heading">
        <Container>
          <Rule />
          <div className="grid gap-10 pt-12 md:grid-cols-[0.85fr_1.15fr] md:gap-20">
            <div>
              <Kicker className="!text-[var(--muted)]">The builder behind the lab</Kicker>
              <h2 id="founder-heading" className="mt-5 font-[family-name:var(--font-display)] text-4xl font-normal tracking-[-0.03em]">Eddie Belaval.</h2>
              <p className={`${meta} mt-4`}>Filmmaker · AI System Architect · Miami</p>
            </div>
            <div>
              <p className="max-w-2xl font-[family-name:var(--font-display)] text-2xl font-normal leading-relaxed text-[var(--body)]">Every chain I design starts with a frustration in production. Twenty years in television taught me to pay attention to how people work. The lab is where those observations become things people can use.</p>
              <Link href="/eddie" className={`${textLink} mt-7`}>Meet Eddie <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-24" aria-labelledby="close-heading">
        <Container>
          <div className="rounded-[14px] border border-[var(--ink)] px-7 py-12 text-center sm:px-12 sm:py-16">
            <h2 id="close-heading" className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,5vw,3.5rem)] font-normal leading-[1.05] tracking-[-0.03em]">Start with <em className="italic text-id8-orange">one process.</em></h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-[var(--muted)]">Tell us the task your team does by hand every week. We will tell you whether a chain can carry it.</p>
            <div className="mt-8 flex justify-center">
              <EditorialButton href={HAMATO_URL} external>{CTA_LABEL} <ArrowUpRight size={16} aria-hidden="true" /></EditorialButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
