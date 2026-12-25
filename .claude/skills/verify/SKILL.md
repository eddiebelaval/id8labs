---
name: verify
description: Test a change to the id8Labs site before showing it to anyone. Use after any code, content or style change, and before opening or updating a pull request.
---

# Verify a change

Run the command that fits the change. It needs no secrets.

| Change | Command | Rough time |
|---|---|---|
| While you are still working | `npm run verify -- --fast` | 15 seconds |
| Any finished change | `npm run verify` | 3 minutes |
| Auth, forms, checkout, Academy, StackShack | `npm run verify:full` | 8 minutes |

Stop `next dev` first, because the build shares its `.next` folder. In a fresh checkout, run `npm ci`.

## What each check proves

- **essays**: every article has valid frontmatter.
- **types**, **lint**, **unit tests**: the code is internally sound.
- **build**: production will build.
- **pages**: every static page opens at desktop and phone width with no error, crash, missing heading, broken image or sideways scroll.
- **article links**: every article link the site renders resolves.
- **end to end** (full only): the main visitor journeys work.

## When something fails

1. Read the log named in the output. All logs are in `.verify/`.
2. Fix the cause. If the check itself is wrong, fix the check and say why in the pull request.
3. Re-run only what failed while you work, then run the whole command once at the end.

Never skip, loosen or delete a check to get to green.

## Look, do not only test

For any visible change, open the screenshots in `.verify/pages/` and compare them with `docs/DESIGN.md`.
For a page that is not in that set, take your own at 1280 and 390 pixels wide.

## Report

Say what passed, what failed, and what the summary listed as not covered. Without Supabase settings the
catalogue pages render empty, so a pass there does not cover real catalogue data.
