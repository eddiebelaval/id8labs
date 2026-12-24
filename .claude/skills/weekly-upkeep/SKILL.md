---
name: weekly-upkeep
description: The weekly health pass on the id8Labs site, covering dead code, flaky tests and build speed. Use when the weekly schedule fires or when asked for upkeep.
---

# Weekly upkeep

The aim is a site that stays healthy without the owner carrying it. Make at most one pull request a
week, and keep it small enough to read in two minutes. A quiet week is a good result.

## 1. Set up

Start from the latest `main` and run `npm ci`. If an earlier upkeep pull request is still open, add to
its branch. Never open a second one.

## 2. Measure

Run `E2E_REPEAT=3 npm run verify:full` in the background, because it takes about 15 minutes.

- **Build speed**: read the seconds for `build` in `.verify/summary.json` and the "First Load JS shared
  by all" figure in `.verify/build.log`.
- **Flaky tests**: in `test-results/results.json`, a test that both passed and failed across its three
  runs is flaky. One that failed every time is broken, not flaky.
- **Dead code**: run `npx --yes knip@5 --no-exit-code`. It is a lead, not proof. Confirm each candidate
  by searching for its name, including in `package.json`, workflows, `scripts/` and `docs/`.

## 3. Act

- **Broken check**: fix it first. Nothing else matters until `main` is green.
- **Flaky test**: fix the cause, usually a fixed wait that should wait for a condition. Do not add
  retries, skip it or delete it.
- **Build speed**: compare with the last rows of `docs/UPKEEP.md`. If the build is over 25% slower or
  shared JS grew by over 10 kB, find the change that did it. Ignore smaller moves, since machines vary.
- **Dead code**: never delete it unasked. List up to five confirmed candidates in the pull request with
  the evidence for each. Delete the ones the owner approved in an earlier week.

Stay out of page content, layout, copy and dependencies' major versions.

## 4. Record and report

1. Add one row to `docs/UPKEEP.md`.
2. Run `npm run verify` on the result.
3. Open or update the pull request. Never merge it.
4. Tell the owner in a few plain sentences: what was fixed, what needs a decision, and nothing else.
   If all is well, one line is enough.

This repository is public. A security weakness never goes in a commit, issue or pull request. Report it
to the owner privately.
