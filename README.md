# id8Labs

The website of id8Labs, an independent software studio in Miami. Live at [id8labs.si](https://id8labs.si).

## Run it

```bash
npm install
cp .env.example .env.local   # fill in what you need
npm run dev
```

## Check a change

```bash
npm run verify        # types, lint, tests, build, every page in a browser, article links
npm run verify:full   # the same, plus the end-to-end suite
```

It needs no secrets. Screenshots and logs land in `.verify/`.

## Read first

- [docs/PRODUCT.md](docs/PRODUCT.md): what the site is for and who decides what
- [docs/DESIGN.md](docs/DESIGN.md): the visual rules
- [docs/SECURITY.md](docs/SECURITY.md): how to report a problem, and what never to do
- [PUBLISHING.md](PUBLISHING.md): how articles get published

Built with Next.js 14, TypeScript, Tailwind CSS and Supabase. Hosted on Vercel.
