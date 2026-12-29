# Cruise Time

Compares August 2027 balcony cruises from Florida: sort by any column, filter by line, port, nights and budget, shortlist sailings and compare them side by side. Built with Nuxt and TypeScript as a static site.

```bash
npm install
npm run dev
```

`npm test` runs the unit tests and `npm run typecheck` checks types.

## Updating fares

Everything comes from `app/data/cruises.ts`: one row per sailing, plus the daily tip rate for each line and the date the fares were looked up. Totals, per-night prices and filter options are worked out from it. `tests/cruises.test.ts` checks the totals against the originally quoted ones, so update its list when fares change.

## Deploying

Pushing to `main` builds and deploys to GitHub Pages. In the repository, set **Settings → Pages → Source** to **GitHub Actions** once first.
