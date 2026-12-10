# CAMPO LIGA (كامبو ليغا) — LaLiga Jerseys Storefront

Bilingual (**Arabic RTL default** `/ar` + **Turkish LTR** `/tr`) LaLiga football jerseys storefront built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **pnpm**, engineered under the `web-engineering-system` SOP in **`showcase`** mode with a decoupled Plug-and-Play service layer ready for Supabase + Stripe (`upgrade-to-production`).

## Quick Start (`showcase` mode — zero external keys required)

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` (redirects to `/ar`).

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start local development server |
| `pnpm typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run Vitest unit tests (shipping, pricing, tracking, 30-min stock reservations) |
| `pnpm test:e2e` | Run Playwright E2E suite (RTL/LTR, guest cart merge, tracking, 409 last-item race test) |
| `pnpm build` | Build production bundle |

## Demo Accounts & Tracking Codes

When `NEXT_PUBLIC_DEMO_MODE=true`:
- **Demo Customer** & **Demo Admin** one-click sign-in buttons are available on `/ar/login` and `/tr/login`.
- **Seeded Tracking Codes** for `/ar/track` and `/tr/track`: `CL-2026-4821` (and additional seeded orders in `src/lib/services/local/`).

## Key Features

- **Design System (`60/30/10` Bernabéu Editorial):** `#F7F6F2` canvas, `#111318` ink/structure, `#E62E25` / `#B9231B` accent — documented live at `/ar/design-system` and `/tr/design-system`.
- **Catalog & Variants:** 10 LaLiga clubs × Men / Women / Kids × Fan / Player editions × full size matrix (`S–XXL`, `6-7Y–12-13Y`), with `JerseyImage` SVG fallback.
- **Shipping Rule:** Free shipping in Turkey for orders **`>= 1,000 TRY`**, flat **`60 TRY`** under `1,000 TRY`, enforced identically in Cart, Checkout, and Payment providers.
- **Concurrency & Inventory Protection:** 30-minute atomic stock reservation, `409 Conflict` on last-item race conditions, `Idempotency-Key` deduplication, self-service cancellation before `packed` with automatic stock restoration.
- **Admin Dashboard (`/ar/admin`, `/tr/admin`):** Live KPIs, quick SKU stock updates, and real-time shipment stage + city location updates reflected immediately in `/track`.

## Drop-in Production Adapters (`.env.example`)

Copy `.env.example` to `.env.local` and provide Supabase + Stripe Test/Live keys when ready to switch from the local showcase engine, with SQL migrations and RLS/RPC functions available in `supabase/migrations/`.
