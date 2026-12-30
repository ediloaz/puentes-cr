# Puentes CR

Free web app that tells people working in Costa Rica which vacation days to
request to chain public holidays and weekends into the longest possible
breaks.

**Live site: https://puentes.ediloaz.com** (Spanish, Costa Rica)

<p>
  <img src="docs/screenshots/desktop-home.webp" alt="Desktop view: the settings, the best bridge of 2027 (9 days off with 3 vacation days, 20 to 28 March) and its calendar" width="72%">
  <img src="docs/screenshots/mobile-home.webp" alt="Mobile view: the settings and the best result in the first screen" width="24%">
</p>

## Features

- **Calculator.** Pick how many vacation days you have (1 to 10), the year,
  the whole year or a single month, a Monday–Friday or Monday–Saturday work
  week and the holidays you actually get off. It returns up to three
  non-overlapping stretches of days off, best first, with the exact dates to
  request.
- **Period calendar.** Each recommendation is drawn on an accessible month
  grid: workdays, weekends, holidays, suggested vacation days and the whole
  stretch are told apart by color _and_ by shape (hatching, icons, borders),
  so they still read in grayscale.
- **Sharable configuration.** The settings live in a short, validated query
  string (`/?dias=1&mes=8`), so a result can be shared by link, through
  WhatsApp, the native share sheet or the clipboard. Invalid parameters fall
  back to the default result.
- **Content pages, readable without JavaScript.** The official holiday
  calendar with pay rules, Holy Week and the best bridges of the year, each
  precomputed at build time by the same engine and linked to the official
  source of the Ministry of Labor (MTSS).
- **Technical SEO.** Metadata, canonical URLs (query strings never create
  indexable pages), Open Graph and Twitter cards with generated images,
  JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `Table`), sitemap
  and robots.
- **Accessible.** WCAG 2.2 AA target: keyboard navigation with visible focus,
  focus order matching the visual order, 44 px touch targets for the main
  mobile controls, `prefers-reduced-motion` and reflow down to 320 px.

<p>
  <img src="docs/screenshots/desktop-holidays.webp" alt="Costa Rica 2027 holidays page: summary, table with dates and pay rules, and the official source" width="72%">
  <img src="docs/screenshots/mobile-calendar.webp" alt="Mobile period calendar with the suggested vacation days of the best bridge" width="24%">
</p>

## Architecture

The whole site is statically generated: every route is prerendered at build
time and served from the CDN, with no serverless functions, middleware or
runtime APIs.

```
src/
  app/          Routes (Server Components), metadata, sitemap, robots, OG images
  components/   UI; only the interactive pieces are Client Components
  domain/       Pure TypeScript: dates, day classification, planner, copy, URL params
  data/         One file per year with the official holidays and their source
  seo/          Page copy, metadata and JSON-LD builders
```

- **Pure engine.** `src/domain` imports nothing from React, Next.js or browser
  APIs (a test enforces the boundary). Dates are plain `YYYY-MM-DD` strings
  with UTC arithmetic, so results never depend on the visitor's time zone;
  the suite runs in three time zones to prove it.
- **One engine, two places.** It runs at build time to prerender the default
  result and the content pages, and in the browser for the calculator.
- **Static home, interactive island.** The home ships the default
  recommendation in its HTML. The calculator is hydrated as is and reads the
  query string only once hydrated, so the page never turns dynamic. While a
  shared link is being applied, the default result is dimmed instead of
  shown as if it were the answer.
- **Adding a year.** Create `src/data/holidays/2028.ts` and list it in
  `src/data/holidays/index.ts`: the calculator, its three content pages, the
  sitemap entries and the "previous years" links are generated from it, and
  the 2027 pages stay online.

## The algorithm

Within the chosen range (a month or the whole year), each day is classified
as a workday or a day off according to the work week and the enabled
holidays. A recommendation is a stretch of consecutive days where every
workday is covered by a vacation day.

1. **Find candidates with two pointers.** For each first day, the right
   pointer extends the stretch while the workdays inside fit the vacation
   budget. Only stretches that cannot grow on either side without one more
   vacation day are kept, so every candidate is maximal.
2. **Rank them:** most days off, then fewest vacation days, then the earliest
   start.
3. **Pick up to three in that order**, skipping any stretch that overlaps one
   already picked, so the alternatives are really different trips.

Each pointer moves forward at most once per day, so finding candidates is
**O(D)** for the D ≤ 366 days of the range, and ranking them is
**O(D log D)**. Picking three adds a constant factor. Stretches are clipped
to the range: in a monthly view, a bridge that crosses into the next month
counts only its days inside the month.

## Getting started

Requires Node.js 24 (see `.nvmrc`) and pnpm (pinned through `packageManager`,
available with Corepack).

```bash
corepack enable
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Scripts and tests

| Command              | What it does                                  |
| -------------------- | --------------------------------------------- |
| `pnpm dev`           | Start the development server                  |
| `pnpm build`         | Build for production (every route static)     |
| `pnpm start`         | Serve the production build                    |
| `pnpm lint`          | Run ESLint and check formatting               |
| `pnpm format`        | Format the code with Prettier                 |
| `pnpm typecheck`     | Type-check without emitting                   |
| `pnpm test`          | Run the test suite (Vitest + Testing Library) |
| `pnpm test:tz`       | Run the suite in three time zones             |
| `pnpm test:coverage` | Run the suite with coverage                   |

The tests cover the planner against hand-checked cases, the official 2027
data, URL parsing (it never throws), the share text, the content and
structured data of every page, and the interactive behavior of the
calculator, calendar and share actions. GitHub Actions runs lint, type
checking, tests and the build on every push and pull request.

## Data and maintenance

- **Holidays** come from the official 2027 calendar published by the MTSS
  (document `CARTA-FP-MTSS-DAJ-DALR-566-2026`); the URL, reference and dates
  are stored next to the data in `src/data/holidays/2027.ts`.
- **`CONTENT_REVISED_ON`** in `src/seo/pages.ts` is updated by hand whenever
  the copy of the pages changes. The sitemap's `lastmod` is the later of that
  date and the date the year's data was checked, never the build date.

## Stack

Next.js (App Router, statically generated) · React · TypeScript (`strict`) ·
Tailwind CSS · Lucide icons · Vitest and React Testing Library · ESLint and
Prettier · pnpm · Vercel.

## License

The code is released under the [MIT License](LICENSE).

The fonts in `src/assets/fonts` (Fraunces and Plus Jakarta Sans) are
self-hosted and licensed under the SIL Open Font License 1.1; their license
files sit next to them.
