# Sprint plan

4 working days · 4 sprints · 17 batches. Each batch is one `batch/<id>-<name>` branch with small
commits pushed one at a time, merged into `main` through a pull request. Every merge to `main`
deploys to production on Vercel; every pull request gets a preview URL.

**Batch loop:** pre-brief → build → `npm run check` + tests → check in the browser at 375 px and
1280 px → commit and push in small steps → post-brief (code walkthrough) → PR review → merge.

## Stack

| Layer      | Choice                                                      |
| ---------- | ----------------------------------------------------------- |
| Framework  | Next.js 16 (App Router) + TypeScript                        |
| Styling    | Tailwind CSS 4                                              |
| Database   | Supabase Postgres, accessed through Prisma (server only)    |
| Admin auth | Supabase Auth                                               |
| Validation | Zod, shared by the browser and the server                   |
| Cart       | localStorage (display only, re-checked on the server)       |
| Tests      | Vitest (domain rules), manual test log, optional Playwright |
| Hosting    | Vercel (preview per PR, production on `main`)               |

## Sprint 1 · Day 1 · Foundation + home page

| Batch | Deliverable                                                                                         | Status |
| ----- | --------------------------------------------------------------------------------------------------- | ------ |
| 1.1   | Project setup, tooling, route structure, security baseline, docs                                    | ✅     |
| 1.2   | Prisma schema + migration on Supabase, seed (3 categories, 12+ products incl. inactive and 0 stock) |        |
| 1.3   | Domain core: money in centavos, order status machine, Zod schemas with input limits, Vitest tests   |        |
| 1.4   | Visual identity, layout (header, nav, footer), home page                                            |        |
| 1.5   | First deploy to Vercel with Supabase env vars                                                       |        |

## Sprint 2 · Day 2 · Storefront + cart + checkout UI

| Batch | Deliverable                                                                         | Status |
| ----- | ----------------------------------------------------------------------------------- | ------ |
| 2.1   | Product listing: search + category + price sort together, empty state, stock labels |        |
| 2.2   | Product details, quantity selector, related products, inactive product handling     |        |
| 2.3   | Cart: localStorage, merge duplicates, quantity limits, totals, empty-cart guard     |        |
| 2.4   | Checkout page: order summary + form with field-level validation                     |        |

## Sprint 3 · Day 3 · Order engine + admin orders (connected flow complete)

| Batch | Deliverable                                                                                         | Status |
| ----- | --------------------------------------------------------------------------------------------------- | ------ |
| 3.1   | `placeOrder`: server validation, recheck price/stock, one transaction, rate limit + honeypot        |        |
| 3.2   | Confirmation page (unguessable link), cart cleared only on success                                  |        |
| 3.3   | Admin login with Supabase Auth, `proxy.ts` guard, auth check inside every admin action, login limit |        |
| 3.4   | Admin orders: list, details, status transitions, cancel with exactly-once stock restore             |        |

## Sprint 4 · Day 4 · Admin management + QA + delivery

| Batch | Deliverable                                                                 | Status |
| ----- | --------------------------------------------------------------------------- | ------ |
| 4.1   | Product management with validation, delete guard → mark inactive            |        |
| 4.2   | Category management, dashboard cards, customer list derived from orders     |        |
| 4.3   | QA: 10 acceptance checks + abuse cases, 375 px / 1280 px pass, fixes        |        |
| 4.4   | Final README, system-flow write-up, AI disclosure, screenshots, demo script |        |

**If time runs short, cut in this order:** Playwright test → visual extras. Required features
stay; anything unfinished is listed under "Known issues" in the README.

## Security and abuse rules (apply to every batch)

- No secrets or personal data in the repo: `.env` ignored, placeholders only in `.env.example`,
  commits use a GitHub noreply email, demo admin password only in the submission email.
- The browser never talks to the database; the server re-validates input and recalculates prices.
- Rate limits on checkout and admin login (IP hashed, never stored raw), honeypot field,
  input length and quantity caps, unguessable order links, image host allowlist.
- Every admin server action checks the session itself, not only `proxy.ts`.
