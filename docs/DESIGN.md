# Design

The visual rules for this site. Do not invent colors, fonts, radii, shadows or motion. If something you need
is missing, raise it instead of improvising. Where another file disagrees with this one, this one wins.

Composition and the component kit are covered in [EDITORIAL_SYSTEM.md](EDITORIAL_SYSTEM.md).

## The feeling

A print magazine on warm paper: restrained, credible, high-craft. Fraunces headlines carry one italic-orange
word. Narrow uppercase kickers open each section. Mono type carries dates, counts and metadata. Hairline
rules make the rhythm, not boxes or shadows. Light theme only, and flat.

## Color

| Token | Hex | Role |
|---|---|---|
| `--paper` | #fafaf7 | Page background, card fill |
| `--paper-shadow` | #f2f0e8 | Hover fill, inset panels, code blocks |
| `--paper-mid` | #ededdf | Tags, code chips |
| `--ink` | #0b0b0b | Headings, primary text, buttons, section rules |
| `--body` | #2a2a2a | Body copy |
| `--muted` | #5a5a5a | Secondary text, metadata, deck |
| `--hair` | #d6d3c9 | 1px borders, inline dividers |
| `--hair-hard` | #b4afa0 | Stronger hairline, hover border |
| `--orange` | #ff6b35 | The single accent: kickers, emphasis word, hover, focus ring |
| `--id8-orange-hover` | #e85a28 | Text hover |
| `--id8-orange-dark` | #d14d1f | End of the data ramp |
| `--teal` | #2a8d83 | Sparingly: success, new or free |

Orange is emphasis, not decoration: one or two moments per view. Heatmaps and bar scales may use the ramp
#ededdf, #ffd2bf, #ffa47e, #ff6b35, #d14d1f. No blue, purple, green or amber.

## Type

| Role | Family | Notes |
|---|---|---|
| Headlines and decks | Fraunces | Weight 400, tight tracking, one italic-orange `<em>` per headline. Never bold |
| Body and UI | Archivo | 17px, line height 1.65 |
| Kickers, nav, buttons, tags | Archivo Narrow | Uppercase, about 0.22em tracking |
| Dates, counts, code | JetBrains Mono | 12 to 13px |

Sizes: h1 `clamp(2.75rem, 6vw, 6rem)`, h2 `clamp(2rem, 4vw, 2.75rem)`, h3 `clamp(1.5rem, 2.5vw, 1.875rem)`.

## Layout

Content is at most 1200px wide, and reading text 760px. Section padding is `clamp(3.5rem, 8vw, 6rem)`.
Compose in spreads: kicker, headline, deck, actions, then a mono metadata row closed by an ink rule. No page
scrolls sideways at any width.

## Shape and depth

- Corners are soft rounded: buttons 10px, chips 7px, frames 13 to 14px, pills and avatars fully round.
- Borders are 1px hairlines.
- Flat. No shadows, glows or gradients. Hover changes fill and border color only.

## Components

Build from `@/components/editorial` before writing anything new. The primary button is ink with an orange
sweep on hover, the secondary is an ink outline, and ghost is a hairline outline. Focus is a 2px orange
outline with a 3px offset. A human step in a `Pipeline` is always orange.

## Motion

Color and opacity only, about 150ms, and up to 320ms for the button sweep. Respect `prefers-reduced-motion`.
No float, pulse, parallax or animated backgrounds.

## Where it lives

| Concern | File |
|---|---|
| Tokens | `app/globals.css` |
| Tailwind theme | `tailwind.config.ts` |
| Component kit | `components/editorial/` |
| Reference implementation | `public/shipped/` |

These files are shared by every page. Change them only when the design system itself is the task.
Never redraw, recolor or stretch an id8Labs mark.
