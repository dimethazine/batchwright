# batchwright

Push thousands of settings into a slow, flaky web admin portal, safely and resumably.

batchwright is a TypeScript and Playwright tool that reads a job file, works out every
setting that needs to change, shows a dry-run diff, then applies the changes with rate
limiting, retries, read-back verification and checkpoint/resume.

It ships with its own target: a mock admin portal for **Northwind Auto Service**, a
fictional chain of 500 auto service locations. Every location has a service menu of
4 variants × 32 mileage groups × 10 intervals = 1,280 settings, so the whole chain
holds 640,000 of them.

> Status: milestone 1 of 6 (portal skeleton). The runner comes next.

## Repository layout

```
apps/portal       Mock admin portal (Next.js 16, React 19, Tailwind, Prisma 7 + SQLite)
packages/runner   The batchwright CLI (coming in milestone 2)
```

## Run the portal

Requires Node 22+ and pnpm 10 (`corepack enable` gives you pnpm).

```bash
pnpm install
cp apps/portal/.env.example apps/portal/.env
pnpm db:setup        # creates the SQLite database and seeds 500 locations (about 90 seconds)
pnpm dev             # http://localhost:3000
```

Sign in with `admin@northwind.test` / `password123`.

Set `SEED_LOCATIONS=20 pnpm db:setup` for a smaller, faster database.

## Portal screens

1. **Login**: email and password, 30-minute session.
2. **Locations**: paginated table (25 per page) with search.
3. **Location home**: the list of setting categories for one location.
4. **Maintenance intervals**: pick a variant and a mileage group, then edit price,
   labor hours, description and on/off for each of the 10 intervals.

All data is fake and generated with a fixed seed.

## Roadmap

1. Portal skeleton: login, location list, settings form, seeded data ✅
2. Runner MVP: log in and set one value on one location with Page Objects
3. Job file, planner and dry-run diff
4. Concurrency, rate limiting, retries, verify, checkpoint and resume (plus the portal's chaos mode)
5. Unit tests, end-to-end test, GitHub Actions CI, Docker Compose
6. Ink progress UI, HTML report, README GIF and benchmark
