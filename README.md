# CAMPO LIGA (كامبو ليغا) — LaLiga Jerseys Storefront

Bilingual (**Arabic RTL default** `/ar` + **Turkish LTR** `/tr`) LaLiga football jerseys storefront built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. Engineered with a decoupled Plug-and-Play service layer that runs immediately in **Showcase Mode** (zero external keys required) and switches seamlessly to **Supabase + Stripe** for production.

**Live Demo:** [https://campo-liga.vercel.app/ar](https://campo-liga.vercel.app/ar)

---

## Tech Stack & Tools

| Category | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router), React 19, TypeScript 5.9 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, Custom Motion & Rolling Numbers |
| **State & Validation** | Zustand 5, Zod 4 |
| **Backend & Payments** | Supabase (`@supabase/supabase-js`), Stripe |
| **Testing & QA** | Vitest (Unit), Playwright (E2E & Concurrency), ESLint |
| **Package Manager** | pnpm 12 |

---

## Key Features

- **Bernabéu Editorial Design System (`60/30/10`):** `#F7F6F2` canvas, `#111318` ink/structure, `#E62E25` / `#B9231B` accent — documented live at `/ar/design-system` and `/tr/design-system`.
- **Full Bilingual Support (RTL / LTR):** Native Arabic (`/ar`, RTL) and Turkish (`/tr`, LTR) localization via `messages/ar.json` and `messages/tr.json`.
- **Catalog & Variants:** 10 LaLiga clubs × Men / Women / Kids × Fan / Player editions × full size matrix (`S–XXL`, `6-7Y–12-13Y`), with `JerseyImage` SVG fallback.
- **Unified Shipping Rules:** Free shipping in Turkey for orders `>= 1,000 TRY`, flat `60 TRY` under `1,000 TRY`, enforced identically across Cart, Checkout, and Payment providers.
- **Concurrency & Inventory Protection:**
  - 30-minute atomic stock reservation
  - `409 Conflict` handling on last-item race conditions
  - `Idempotency-Key` deduplication
  - Self-service order cancellation before `packed` with automatic stock restoration
- **Admin Dashboard (`/ar/admin`, `/tr/admin`):** Live KPIs, quick SKU stock updates, and real-time shipment stage + city location updates reflected immediately in `/track`.

---

## Getting Started

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` (automatically redirects to `/ar`).

### Demo Accounts & Tracking Codes

When `NEXT_PUBLIC_DEMO_MODE=true`:
- **Demo Customer** & **Demo Admin** one-click sign-in buttons are available on `/ar/login` and `/tr/login`.
- **Seeded Tracking Code** for `/ar/track` and `/tr/track`: `CL-2026-4821`.

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start local development server |
| `pnpm build` | Build production bundle |
| `pnpm start` | Start production server |
| `pnpm typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run Vitest unit tests (shipping, pricing, tracking, 30-min stock reservations) |
| `pnpm test:e2e` | Run Playwright E2E suite (RTL/LTR, guest cart merge, tracking, 409 last-item race test) |

---

## Production Setup (Supabase + Stripe)

Copy `.env.example` to `.env.local` and provide your **Supabase** and **Stripe** keys to switch from the local showcase engine to live production, using the SQL migrations and RLS/RPC functions in `supabase/migrations/`.
