# Puentes CR

Free web app that tells people working in Costa Rica which vacation days to
request to chain public holidays and weekends into longer breaks.

Work in progress: https://puentes.ediloaz.com

## Stack

Next.js (App Router, statically generated), React, TypeScript, Tailwind CSS,
Vitest and React Testing Library.

## Scripts

Requires Node.js 24 (see `.nvmrc`) and pnpm.

| Command          | What it does                           |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Start the development server           |
| `pnpm build`     | Build for production                   |
| `pnpm lint`      | Run ESLint and check formatting        |
| `pnpm format`    | Format the code with Prettier          |
| `pnpm typecheck` | Type-check without emitting            |
| `pnpm test`      | Run the test suite                     |
| `pnpm test:tz`   | Run the test suite in three time zones |

## License

[MIT](LICENSE)
