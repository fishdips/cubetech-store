# Kapé Kanto

A responsive e-commerce demo for **Kapé Kanto**, a fictional neighbourhood coffee shop, with a
customer website and an admin dashboard that share one database. Built for the CubeTech
Innovations web development intern assessment.

> **Demo project.** All store details, products and customers are fictional.

**Live site:** https://cubetech-store.vercel.app (customer store) · admin at `/admin`

## Status

Every required feature in the assessment is built, and all ten acceptance checks pass (see
[Test log](#test-log)). Limits are listed under [Known issues](#known-issues-and-unfinished-work).

## Where to look

| Path                      | What's there                                                                   |
| ------------------------- | ------------------------------------------------------------------------------ |
| `src/app/(shop)`          | Customer pages: home, products, cart, checkout, order confirmation             |
| `src/app/admin`           | Admin pages and their server actions                                           |
| `src/lib/domain`          | Business rules without database or UI (money, cart, stock, status), with tests |
| `src/lib/orders.ts`       | Placing an order: price and stock recheck in one transaction                   |
| `src/lib/admin-orders.ts` | Status changes and the exactly-once stock restore                              |
| `src/components`          | Interface components for the store and the admin                               |
| `prisma`                  | Database schema, migrations and sample data                                    |

The other files in the root folder are settings for the tools (Next.js, TypeScript, Prisma,
ESLint, Vitest, Vercel), which expect them there.

## Technologies

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma · Supabase (Postgres + Auth) ·
Zod · Vitest · Vercel

## Storage approach

Backend database: Supabase Postgres, accessed only from the Next.js server through Prisma. The
cart is kept in the browser's localStorage for display, and the server re-checks every price and
stock level when an order is placed.

**Data model:**

```mermaid
erDiagram
    categories ||--o{ products : "has (delete blocked while in use)"
    products ||--o{ order_items : "appears in (delete blocked)"
    orders ||--|{ order_items : "contains (deleted with order)"

    categories {
        int id PK
        string name "unique ignoring case"
        string slug UK
    }
    products {
        int id PK
        int category_id FK
        string name
        string slug UK
        int price_cents "greater than 0"
        int stock "0 or more"
        bool is_active
        bool is_featured
    }
    orders {
        int id PK
        string order_number UK "shown to customer and admin"
        string public_token UK "random, used in the confirmation link"
        string customer_name
        string customer_email "lower-cased"
        string customer_phone
        string delivery_address
        enum payment_method
        enum status
        int total_cents
        datetime stock_restored_at "set once on cancel"
    }
    order_items {
        int id PK
        int order_id FK
        int product_id FK
        string product_name "snapshot at checkout"
        int unit_price_cents "snapshot at checkout"
        int quantity
        int line_total_cents
    }
```

| Table         | Purpose                                                                          |
| ------------- | -------------------------------------------------------------------------------- |
| `categories`  | Product categories; names are unique ignoring case                               |
| `products`    | Catalogue; price in centavos, stock, active flag; belongs to one category        |
| `orders`      | One row per checkout: customer details, payment method, status, total            |
| `order_items` | Lines of an order with a snapshot of the product name and unit price at checkout |

A fifth table, `rate_limit_hits`, counts checkout and sign-in attempts (visitors stored only as
salted hashes) and is not shown in the diagram.

There is no customers table: the customer list is derived from orders, grouped by email.

**Rules enforced by the database itself** (not only by the app):

- prices are whole centavos and greater than zero; stock can never go below zero
- a line total always equals unit price × quantity
- a category that still has products, or a product that appears in an order, cannot be deleted
- row level security is on for every table, so Supabase's public APIs cannot read shop data

**Limitations:** one Supabase project serves both local development and the deployed site, so
`db:reset` affects the live demo data too.

## Getting started

Requirements: Node.js 24 or newer, a Supabase project.

```bash
npm install
cp .env.example .env   # then fill in your own values
npm run dev            # http://localhost:3000
```

Then create the tables and sample data in your Supabase database:

```bash
npm run db:migrate     # apply migrations in prisma/migrations
npm run db:seed        # add the Kapé Kanto catalogue (3 categories, 14 products)
```

The database connection is encrypted and verified against Supabase's public root CA
(`prisma/certs/supabase-ca.crt`).

### Scripts

| Command              | What it does                                                              |
| -------------------- | ------------------------------------------------------------------------- |
| `npm run dev`        | Start the development server                                              |
| `npm run build`      | Production build                                                          |
| `npm run check`      | Lint + typecheck + format check + tests (run before a PR)                 |
| `npm test`           | Run the automated tests once (`npm run test:watch` reruns on save)        |
| `npm run format`     | Format all files with Prettier                                            |
| `npm run db:migrate` | Apply database migrations                                                 |
| `npm run db:status`  | Show which migrations are applied                                         |
| `npm run db:seed`    | Add missing sample data (never overwrites edits)                          |
| `npm run db:reset`   | Delete all orders, products and categories, then reseed (asks to confirm) |
| `npm run db:studio`  | Browse the database in Prisma Studio                                      |

## Environment variables

See [.env.example](.env.example). Only placeholders are committed; real values live in `.env`
locally and in Vercel's project settings.

## Routes

| Customer                                   | Admin (sign-in needed)                              |
| ------------------------------------------ | --------------------------------------------------- |
| `/` home                                   | `/admin/login` sign in                              |
| `/products` listing (search, filter, sort) | `/admin` dashboard                                  |
| `/products/[slug]` product details         | `/admin/orders` orders                              |
| `/cart` cart                               | `/admin/orders/[orderNumber]` order details, status |
| `/checkout` checkout                       | `/admin/products` products (search, filter, delete) |
| `/orders/[token]` order confirmation       | `/admin/products/new` add product                   |
| `/credits` photo credits                   | `/admin/products/[id]` edit product                 |
|                                            | `/admin/categories` categories                      |
|                                            | `/admin/customers` customer list                    |

## Demo credentials

Admin sign-in at [`/admin/login`](https://cubetech-store.vercel.app/admin/login):

| Email                 | Password        |
| --------------------- | --------------- |
| `admin@kapekanto.com` | `kapekanto1234` |

This is a **demo-only account** for the fictional store: the password is not used anywhere else,
and all data is fictional. Sign-in is real (Supabase Auth): admin pages and actions check the
session on the server, and only accounts with the admin role can enter. Because the credentials
are public, anyone can edit the demo data; `npm run db:reset` restores it.

## System flow and data model

The store and the admin are one Next.js app using the same database. Pages read data on the server;
changes go through server actions, which validate the input again before touching the database.

**An order, from cart to dashboard:**

1. **Cart:** kept in the browser. Opening it fetches current prices and stock, and tells the
   shopper about anything that changed.
2. **Checkout:** the server validates the form, checks the rate limit, then compares the cart with
   the products in the database. If a price, stock level or active flag changed, nothing is saved
   and the shopper is asked to review.
3. **Saving:** one database transaction lowers the stock and saves the order with its items. Stock
   only goes down if enough is left, so simultaneous orders can't oversell. The total comes from
   stored prices, and each item keeps a copy of its name and price.
4. **Confirmation:** the cart is emptied only after the order is saved. The page opens through a
   random link, not through the order number.
5. **Admin:** the order appears under Orders. Status moves Pending → Confirmed → Preparing →
   Shipped → Completed. Cancelling is possible from Pending or Confirmed and returns the stock
   exactly once.
6. **Dashboard and customers:** calculated from the orders on every visit, not stored separately.

The tables and their relationships are in [Storage approach](#storage-approach).

## Security notes

- **The server decides.** Prices, quantities and stock sent by the browser are never trusted.
- **Admin access** is checked before each admin page loads and again inside every admin page and
  every action that changes data. Only accounts with the admin role can enter.
- **Passwords** are handled by Supabase Auth and never stored in this app's tables.
- **Abuse limits:** 5 checkout attempts and 5 sign-in attempts per visitor every 15 minutes, 10
  sign-ins per email, plus a hidden field that catches simple bots. Visitors are stored only as
  salted hashes.
- **Database queries** are parameterised, and row level security blocks Supabase's public APIs.
- **Secrets** are never committed; `.env.example` has placeholders only.

This is a demo, not a hardened production system.

## Test log

Automated tests (Vitest) cover the business rules in `src/lib/domain`: money calculations
(including the PHP 325.50 example), every order status transition, order numbers and tokens,
and all checkout/admin validation rules. Run them with `npm test`.

**Acceptance checks**, run on 12 December 2026 against a production build (`npm run build`,
`npm start`) and the project's Supabase database. They were driven by a script in Chromium, plus
direct calls to the server functions for requests a normal browser wouldn't send.

| ID  | Result | Notes                                                                                                                                                                                                                                                                                  |
| --- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | Pass   | Search "KANTO" + Mugs & Merch + each price sort gives the right products in the right order. No-match message shown. Unknown product gives the 404 page; an inactive product says it's no longer available and has no add button.                                                      |
| 02  | Pass   | Adding the same product twice makes one line with quantity 2. After a refresh, 2 × PHP 120.00 + 1 × PHP 85.50 = PHP 325.50.                                                                                                                                                            |
| 03  | Pass   | An empty cart shows no checkout form. Blank and invalid fields are listed and nothing is sent. Quantities 0, negative, 1.5 and over the limit of 10 are refused by the server too.                                                                                                     |
| 04  | Pass   | Out-of-stock and inactive products can't be ordered, in the browser or directly on the server. A price, stock or active change made while the checkout page was open was detected and no order was saved. With 6 left, three simultaneous orders of 3 gave two orders and one refusal. |
| 05  | Pass   | Confirmation shown, order listed in admin, stock 30 → 28, cart emptied. With the connection cut, the cart and typed details stayed and a message explained why.                                                                                                                        |
| 06  | Pass   | Edited and new products, and new categories, appeared in the store. A product with orders and a category with products could not be deleted.                                                                                                                                           |
| 07  | Pass   | Each valid step saved; skipping ahead, going back and cancelling after Preparing were refused. Cancelling restored stock once; after a refresh there was no button, and a repeated cancel was refused with stock unchanged.                                                            |
| 08  | Pass   | Total Sales counted only Completed orders. Two orders with one email counted as one customer.                                                                                                                                                                                          |
| 09  | Pass   | After renaming and repricing a product, the old order kept its original name and price. Orders, products and stock are stored in Postgres.                                                                                                                                             |
| 10  | Pass   | 16 customer and admin pages at 375 px and 1280 px: no horizontal scrolling, clipped controls or console errors (apart from the expected 404 on an unknown URL).                                                                                                                        |

**Not tested:** Safari, Firefox and physical phones (375 px was emulated in Chromium).

Found and fixed during this round: losing the connection at checkout now shows a message, and pages
that can't load show a "Try again" page.

## Known issues and unfinished work

**Known issues**

- If the connection drops after an order reached the server but before the answer came back, trying
  again can create a second order.
- The rate limit counts first and records second, so requests sent at the same instant can slip
  slightly past it.
- Local development and the live site share one database, and the demo admin login is public, so the
  live data can be changed by anyone.
- Adding to the cart doesn't reserve stock; stock is checked when the order is placed.

**Not included** (optional or out of scope in the assessment): real payments, email or text
notifications, image upload, customer accounts, order tracking by order number, and pagination. Admin
lists show at most 500 orders, 500 customers and 300 products.

No required feature is unfinished.

## Image credits

Product photos are openly licensed (CC0, public domain or CC BY) and credited on the `/credits`
page; the list lives in `src/lib/image-credits.ts`. Each was cropped, resized and re-encoded as
WebP with metadata removed. The tote bag and sticker pack images are original drawings.

## AI and tools disclosure

- **Planning:** the author planned the project and asked Claude (Anthropic) for suggestions to improve
  the plan.
- **Design:** the author planned the design of the system, and the Impeccable design skill for Claude
  Code was used to make the interface more appealing.
- **Code, tests and documentation:** Claude Code wrote most of these and ran the scripted acceptance
  checks. The author set the requirements and direction, made the project decisions, and merged each
  batch.
- **Template:** the project started from `create-next-app`. No store or admin template was used.
- **Documentation used:** the official Next.js, Prisma and Supabase docs.
- **Fonts and images:** Bungee and Figtree from Google Fonts; photos are credited under
  [Image credits](#image-credits).
