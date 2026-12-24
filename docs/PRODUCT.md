# Product

What this site is, who it is for, and what good means here. Read it before you change what the site says or does.

| | |
|---|---|
| Product | The id8Labs website |
| Live at | https://id8labs.si |
| Design rules | [DESIGN.md](DESIGN.md) |
| Security rules | [SECURITY.md](SECURITY.md) |

## What it is

The public home of id8Labs, an independent software studio in Miami. Visitors explore AI tools for writing
and conversation, discoveries from the lab, and an open notebook on building with AI. The site also carries
the magazine Shipped., free courses, in-person teaching, and the StackShack catalog and its API.

## Surfaces and jobs

| Surface | Route | Job |
|---|---|---|
| Home | `/` | Introduce the studio and its featured work |
| Software | `/products` | Show each product with its honest status |
| The lab | `/lab` | Discoveries and experiments |
| Notebook | `/writing`, `/shipped` | Essays, research and Shipped. issues |
| Academy | `/academy`, `/courses` | Free courses to learn with AI |
| Teaching | `/workshops`, `/es/workshops` | In-person workshops in English and Spanish |
| StackShack | `/stackshack`, `/api/v1/*` | Browse and install skills, agents and commands |
| Account | `/sign-in`, `/dashboard`, `/profile` | Sign-in and the learner's own progress |
| Admin | `/admin` | Newsletter and internal tools, owner only |

## Principles

1. **Proof over pitch.** Every product shows its true state. Never invent a metric, a user count or a testimonial. Numbers come from data, not copy.
2. **Credibility is the product.** If a change makes the site feel louder or glossier, it is wrong even if it looks good.
3. **Build in public, keep the engine private.** Show products, process and live numbers. Do not publish how internal systems work in detail.
4. **No feature creep.** Every new page or component must earn its place. Prefer removing to adding.
5. **A person ships.** Tools stage content and releases. Nothing publishes in the studio's voice without a person's yes.

## Not goals

- A dark theme, or any color, font or effect outside `DESIGN.md`.
- Naming a customer or third party without their consent.
- Heavy animation, hype, or press-release language.

## Who decides

| An agent decides | The owner decides |
|---|---|
| Layout and copy placement inside an existing page | A new public page, route or navigation item |
| Refactors, tests and patch-level dependency updates | Pricing, checkout, or what is sold |
| Broken links, typos and validator failures | Sending a newsletter or email sequence |
| Accessibility and performance fixes | Any change to the brand system |
| Drafting an article from an approved source | Merging to `main`, which deploys the site |

## Quality bar

- `npm run verify` passes. See `.claude/skills/verify/SKILL.md`.
- Lighthouse above 90 for performance, accessibility and SEO, and an initial load under 2 seconds.
- Copy uses no em dashes, en dashes or emojis.
