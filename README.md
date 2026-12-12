# Kapé Kanto

A responsive e-commerce demo for **Kapé Kanto**, a fictional neighbourhood coffee shop, with a
customer website and an admin dashboard that share one database. Built for the CubeTech
Innovations web development intern assessment.

> **Demo project.** All store details, products and customers are fictional.

**Live site:** https://cubetech-store.vercel.app (customer store) · admin at `/admin`

## Status

The customer website and the admin dashboard are complete. All ten acceptance
checks pass (see [Test log](#test-log)). Remaining: screenshots and the final write-up.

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

The data model is in [Storage approach](#storage-approach). _Written system-flow summary: added
in Batch 4.4._

## Security notes

_Added in Batch 4.4._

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

_Added in Batch 4.4._

## Image credits

Product photos are openly licensed (CC0, public domain or CC BY) and credited on the `/credits`
page; the list lives in `src/lib/image-credits.ts`. Each was cropped, resized and re-encoded as
WebP with metadata removed. The tote bag and sticker pack images are original drawings.

## AI and tools disclosure

This project was built with AI assistance from Claude (Anthropic), used for planning, code
and documentation. All code was reviewed, tested and is understood by the author. _Full list of
tools, templates and tutorials: added in Batch 4.4._
