# Kapé Kanto

A responsive e-commerce demo for **Kapé Kanto**, a fictional neighbourhood coffee shop, with a
customer website and an admin dashboard that share one database. Built for the CubeTech
Innovations web development intern assessment.

> **Demo project.** All store details, products and customers are fictional.

## Status

Work in progress. See [docs/PLAN.md](docs/PLAN.md) for the sprint plan and progress.

## Technologies

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma · Supabase (Postgres + Auth) ·
Zod · Vitest · Vercel

## Storage approach

Backend database: Supabase Postgres, accessed only from the Next.js server through Prisma. The
cart is kept in the browser's localStorage for display, and the server re-checks every price and
stock level when an order is placed. _Details and limitations: added in Batch 1.2._

## Getting started

Requirements: Node.js 20.9 or newer, a Supabase project.

```bash
npm install
cp .env.example .env   # then fill in your own values
npm run dev            # http://localhost:3000
```

_Database migration and seed commands: added in Batch 1.2._

### Scripts

| Command          | What it does                                      |
| ---------------- | ------------------------------------------------- |
| `npm run dev`    | Start the development server                      |
| `npm run build`  | Production build                                  |
| `npm run check`  | Lint + typecheck + format check (run before a PR) |
| `npm run format` | Format all files with Prettier                    |

## Environment variables

See [.env.example](.env.example). Only placeholders are committed; real values live in `.env`
locally and in Vercel's project settings.

## Routes

| Customer | Admin    |
| -------- | -------- |
| `/`      | `/admin` |

_Full route list: filled in as pages are built._

## Demo credentials

The admin login is a demo account. Credentials are **not** published in this public repository;
they are provided to the reviewer in the submission email.

## System flow and data model

See [docs/architecture.drawio](docs/architecture.drawio) (open it at app.diagrams.net). _Written
summary: added in Batch 4.4._

## Security notes

_Added in Batch 4.4._

## Test log

_Added in Batch 4.3._

## Known issues and unfinished work

_Added in Batch 4.4._

## AI and tools disclosure

This project was built with AI assistance from Claude (Anthropic), used for planning, code
and documentation. All code was reviewed, tested and is understood by the author. _Full list of
tools, templates and tutorials: added in Batch 4.4._
