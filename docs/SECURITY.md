# Security

## Report a vulnerability

Please report it privately with the **Report a vulnerability** button on this repository's
[Security tab](https://github.com/eddiebelaval/id8labs/security). Do not open a public issue.

## Rules for anyone changing this code, people and agents alike

### Data

| Class | Examples | Rule |
|---|---|---|
| Public | Essays, Shipped. issues, product pages, the StackShack catalog | Edit freely. Publishing needs the owner |
| Internal | Analytics, drafts, admin screens | Read the code and schema. Never copy the data out |
| Personal | Subscriber emails, learner accounts, lead submissions | Use made-up fixtures. Never read, export or log real rows |
| Financial | Payment events, finance records | Read the code. Never read or change real records |
| Secret | Any key, token or webhook address | Name the variable. Never print, log, commit or send its value |

Secret values live only in the hosting provider's settings and in env files that git ignores.
`.env.example` lists the names. Treat a variable you are unsure about as secret.

### Never

- Deploy to production, change DNS, or reset or push to the production database.
- Send a newsletter, email sequence or notification to real people.
- Weaken row level security, sign-in, admin checks, webhook signature checks or scheduled-job checks.
- Add a route that uses the service-role database client without first verifying the caller.
- Use live payment keys, or create, refund or change real payments.
- Add a third-party script, SDK or analytics service without the owner's approval.
- Describe a weakness in a commit, issue or pull request. This repository is public.

### Go ahead

- Read any source file, migration or config, and `.env.example`.
- Run the site, its tests and its build locally. `npm run verify` needs no secrets.
- Add auth checks, input validation, rate limits, and stricter database policies as migrations.
- Use test-mode payments and a local or branch database.
- Run `npm audit` and secret scanners, and report results privately.

If a secret leaks, stop and tell the owner at once.
