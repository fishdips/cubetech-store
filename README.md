# Kapé Kanto

A responsive e-commerce demo for **Kapé Kanto**, a fictional neighbourhood coffee shop, with a
customer website and an admin dashboard that share one database. Built for the CubeTech
Innovations web development intern assessment.

> **Demo project.** All store details, products and customers are fictional.

**Live site:** https://cubetech-store.vercel.app (customer store) · admin at `/admin`

## Status

The customer website and the admin dashboard are complete. Remaining: the acceptance test log,
screenshots and the final write-up.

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

_Manual acceptance test log: added in Batch 4.3._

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
