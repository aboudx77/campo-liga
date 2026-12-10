# PROJECT SPECIFICATION (`.sop/PROJECT_SPEC.md`)

> **Initialized At:** 2026-12-10T00:00:00.000Z
> **SOP Version:** 1.0.0
> **Project:** CAMPO LIGA — LaLiga Jersey E-commerce Showcase
> **Rules:** All 8 Phase 00 Discovery fields are explicitly populated. No unresolved markers remain.

---

## Phase 00 — Mandatory Discovery Answers

### 1. Project Mode
- **Mode:** `showcase` *(Allowed: `showcase` | `production` | `upgrade-to-production`)*
- **Mode Rationale:** Flagship portfolio build. The storefront, demo authentication, inventory reservations, checkout simulation, tracking, and admin dashboard run fully out-of-the-box through a decoupled `src/services/` adapter layer. Supabase SQL migrations and a Stripe Test Mode adapter ship alongside and remain drop-in ready for a later `upgrade-to-production` run without rebuilding any UI screen.

### 2. Project Type & Conversion Goal
- **Type:** `e-commerce`
- **Primary Conversion Goal:** A visitor browses LaLiga football jerseys (men / women / kids; fan version and player version), picks a variant and size, and completes checkout through the payment flow, producing a confirmed order with a unique `CL-YYYY-XXXX` tracking code. The demo-visible conversion path is Stripe Checkout Test Mode with an automatic MockPaymentProvider fallback when Stripe keys are absent.

### 3. Target Audience & Languages
- **Target Audience:** B2C football supporters in Turkey (Istanbul, Ankara, Izmir and all provinces) plus Arabic-speaking residents and visitors. Demographics: men, women, and children buying replica jerseys of LaLiga clubs. Prices are stored in kuruş and displayed in TRY, tax-inclusive (KDV).
- **Required Languages:** `ar`, `tr`
- **Default Language:** `ar`
- **RTL Enabled:** `yes` (Arabic is the default RTL experience; Turkish renders LTR; layout uses logical CSS properties throughout; instant language switch preserves the current route)

### 4. Art Direction & Color Architecture
- **Art Direction:** `nike-athletic-monochrome` (photography-first gallery retail: 95% pure monochrome chrome, zero-radius containers, pill controls, extreme display-to-UI scale contrast, color carried exclusively by jersey photography, authentic club crests, and semantic signals; documented in `DESIGN.md`)
- **Color System:** `DESIGN.md` monochrome token ladder (`#FFFFFF` canvas, `#F5F5F5` soft-cloud studio stage, `#111111` jet black ink/CTA)
- **Palette Tokens (Hex/OKLCH):** Canvas `#FFFFFF`, surface `#FFFFFF`, studio stage `#F5F5F5` (soft-cloud), ink-primary / dark-surface `#111111`, charcoal `#39393B`, ink-muted `#707072`, stone `#9E9EA0`, hairline `#CACACB`, hairline-soft `#E5E5E5`; semantic crimson `#D30005` (sale/error only), status success `#007D48`, warning `#B45309`, info `#1D4ED8`
- **WCAG AA Compliance Commitment:** Confirmed (body text >= 4.5:1, large text and UI >= 3:1; ink `#111111` on `#FFFFFF` = 18.8:1; muted `#707072` on `#FFFFFF` = 4.95:1; sale `#D30005` on `#FFFFFF` = 5.4:1; success `#007D48` on `#FFFFFF` = 5.1:1)
- **Whitelisted Gradients (Optional):** none

### 5. Conversion Endpoint
- **Primary Endpoint:** `payment-gateway`
- **Details:** Stripe Checkout in Test Mode with a signature-verified webhook that confirms the order, deducts stock atomically, and issues the `CL-YYYY-XXXX` tracking code. When Stripe keys are not configured, `MockPaymentProvider` runs the same order-confirmation pipeline locally. Orders, reservations, and tracking events are persisted through the `src/services/` adapter layer (Showcase Local Engine by default; Supabase PostgreSQL adapters drop-in ready).

### 6. Repository & Deployment Target
- **GitHub Repository Name:** `campo-liga`
- **Target Vercel Preview URL:** `https://campo-liga.vercel.app` (assigned at Phase 08 release)
- **Target Production Domain:** `none (showcase build; Vercel preview domain is the public demo target)`

### 7. Admin / CMS Requirements
- **Admin / CMS Scope:** `custom-admin-dashboard`
- **Details:** Protected `/[locale]/admin` dashboard with role-based access (customer / admin). KPI grid (revenue, orders, low stock), inventory management per SKU (category x version x size) with concurrency-safe edits, product management with `JerseyImage` fallback, order management, and shipment stage + current geographic location editor that updates the public tracking timeline instantly. Demo Quick Login provides one-click customer/admin sessions in showcase mode, gated by `NEXT_PUBLIC_DEMO_MODE`.

### 8. Logo Status
- **Logo Readiness:** `ready` — geometric SVG crest + Arabic/Latin wordmark, light/dark/mono lockups, favicon, Apple touch icon and OG image delivered in `public/brand/` (Phase 03)
- **Logo Assets Note:** Deliverables land in `public/brand/`: `crest.svg`, `lockup-light.svg`, `lockup-dark.svg`, `lockup-mono.svg`, `favicon.svg`, `og-image.png`. No legacy logo files exist in the repository.

---

### Product & Domain Decisions (Approved via grill-me Session)

- **Brand:** CAMPO LIGA (Arabic: كامبو ليغا).
- **Catalog:** 8-10 LaLiga clubs, home/away/third kits, categories men/women/kids, two versions (fan replica / player version). No name or number printing.
- **Sizes:** Men and women `S, M, L, XL, XXL`; kids `6-7Y, 8-9Y, 10-11Y, 12-13Y`.
- **Pricing (TRY, tax-inclusive, stored in kuruş):** Fan version 750-890; player version 1,150-1,350.
- **Shipping:** Free for orders `>= 1,000 TRY`; flat `60 TRY` below the threshold. Cart drawer shows a live progress bar toward free shipping.
- **Fan vs Player merchandising:** Product cards show "starts from" pricing plus both-version availability; the player version carries a "free shipping included" badge to encourage upgrade above 1,000 TRY.
- **Stock safety:** Live `get_available_stock` view/function subtracting active reservations; 30-minute reservation matching Stripe `expires_at`; ordered `FOR UPDATE` locking to prevent deadlocks; second buyer on the last item receives `409 Conflict` before payment; `Idempotency-Key` on order creation and checkout session; auto-release on cancellation/expiry; `needs_refund` guard with auto-refund path for late payments; `CHECK (stock_qty >= 0)`.
- **Tracking:** Unified `CL-YYYY-XXXX` codes; public `/[locale]/track` page with 5 stages and current shipment location + timestamp + bilingual note; admin updates propagate instantly.
- **Self-service cancellation:** Customer can cancel an order before it reaches `packed`; stock is restored atomically and the event is audited.
- **Guest cart:** Zustand + `localStorage`; automatically merged into the customer account on login without losing selected items.
- **Images:** Consistent studio jersey images in `public/jerseys/`; `JerseyImage` component with a clean club-colored SVG fallback (club `primary_hex` + `short_code`) so no broken image ever renders.
- **Legal pages:** `/[locale]/policies/shipping` and `/[locale]/policies/terms` linked from the footer.
- **Out of scope (v1):** name/number printing, ratings and reviews, discount coupons, real SMTP email delivery.
- **Package manager:** `pnpm` only.
- **Final deploy target:** Vercel + (optional) Supabase Free Tier + Stripe Test Mode.

---

## Phase 01 — Tech Stack & i18n Architecture
- **Frontend Framework:** Next.js 16.5.1 (App Router, Turbopack dev) + React 19.3.1 + TypeScript 5.9.3 strict; route handlers for API, server components for catalog reads, client components only for cart/checkout/admin interactions.
- **Styling & UI System:** Tailwind CSS 4.3.5 + `@tailwindcss/postcss` + CSS custom-property design tokens (60/30/10 Bernabéu Editorial); self-hosted `@fontsource` 5.3.1 packages (IBM Plex Sans Arabic, Plus Jakarta Sans, JetBrains Mono); lucide-react 1.89.0 icons; no component framework to keep the identity custom.
- **Database / Storage:** `src/services/` adapter layer. Showcase Local Engine = seeded TypeScript/JSON data + async mutex + 30-minute reservations + optional file persistence in `.data/` for local dev (in-memory on serverless). Drop-in Supabase PostgreSQL adapters (`@supabase/supabase-js` 2.120.0) with SQL migrations, RLS, and atomic RPCs in `supabase/`.
- **Auth / Payments / Email / Cache:** Auth: showcase HMAC-signed httpOnly cookie sessions (Node `crypto`) + Demo Quick Login; Supabase Auth drop-in adapter. Payments: `PaymentProvider` contract with Stripe 23.3.0 Checkout Test Mode + signed webhook, and `MockPaymentProvider` automatic fallback. Email: none (out of scope v1). Cache/rate-limit: none (showcase; in-process mutex only).
- **Analytics & Monitoring:** None in showcase mode (no Phase 00 requirement); Vercel Analytics may be enabled at release without code changes.
- **i18n Strategy & Rationale:** Next.js `[locale]` App Router segment with static typed dictionaries `messages/ar.json` and `messages/tr.json`; `proxy.ts` (Next.js 16 filename) redirects `/` to `/ar`, enforces locale prefixes, and guards `/admin` + `/account`; `dir="rtl"` for `ar` and `dir="ltr"` for `tr` with CSS logical properties; instant switch preserves the current route. `next-intl` rejected: two locales and static dictionaries do not justify an extra runtime dependency.
- **Anti-Over-Engineering Justification:** Every dependency maps to a Phase 00 requirement: Next/React/Tailwind (storefront + SEO + design system), Zustand (guest cart merge), Zod (checkout/API validation), lucide (UI icons), Stripe/Supabase (drop-in production adapters shipped in showcase), Vitest/Playwright (shipping rule + race-condition verification). No CMS, no email service, no Redis, no state framework beyond cart, no UI kit, no animation library.
- **Package Manager:** pnpm 12.4.2 (mandatory, verified). Node.js 24.19.0.
- **Testing:** Vitest 5.1.2 (domain rules: shipping 999/1000/1001, pricing in kuruş, tracking format, inventory reservation logic) + Playwright 1.65.2 (locale switching, checkout, guest-cart merge, self-cancel, admin tracking update, last-item race).

---

## Phase 02 — Reference Websites & Skill Routing

### Reference 1
- **URL:** `https://store.fcbarcelona.com` (verified live)
- **Extracted Color System:** White surfaces and white product stage; deep Barça blue `#004D98` and garnet `#A50044` used as brand accents; near-black ink for navigation and prices; gold/yellow highlight for seasonal badges. Contrast behavior: dark text on white, saturated club colors reserved for brand moments and CTAs.
- **Adopt:** Kit-first information architecture (Home / Away / Third), three audience segments (Men / Women / Kids) repeated in the navigation, compact announcement bar for shipping thresholds, product cards that lead with the shirt photograph, and clean typographic hierarchy with prices aligned in tabular figures.
- **Discard:** The very deep mega-menu with dozens of repeated links, seasonal promotional clutter, and large auto-playing promo carousels that bury the catalog.

### Reference 2
- **URL:** `https://www.classicfootballshirts.co.uk` (verified live)
- **Extracted Color System:** Off-white/white surfaces, near-black ink, red brand accent for logo and sale cues, green Trustpilot trust signals. Contrast behavior: dense black-on-white catalog text with red reserved for urgency and brand recognition.
- **Adopt:** Trust strip above the catalog (community size, review rating, shipping promise), "shop by club" discovery rail, dense but scannable product grid, editorial collection storytelling, and persistent search entry. These map directly to the CAMPO LIGA club filter and fan-vs-player education.
- **Discard:** Aggressive discount banners, pop-ups, and an overwhelming number of competing carousels; the showcase needs calm editorial confidence, not clearance-sale noise.

### Reference 3
- **URL:** `https://www.prodirectsport.com` (verified live)
- **Extracted Color System:** White/light-grey surfaces, black ink, high-energy volt/neon accent for sporting cues, red for reductions. Contrast behavior: strong black-on-white typography with saturated accents used sparingly for action and category energy.
- **Adopt:** Bold category tiles, sticky utility header, sport-editorial rhythm (large type + generous whitespace), and clear separation between discovery (categories) and conversion (search, cart).
- **Discard:** Long promotional marquees, app-download interruptions, and multi-level mega-menus unsuited to a focused two-locale storefront.

### Specialized Skill Routing Log
- **Archive / Marketplace Skills Used:** `none` — the project scope (Next.js storefront, design system, Stripe/Supabase adapters) is fully covered by the phase-whitelisted skills and official documentation; no Remotion/3D/audio/PDF capability was required.
- **Official Docs Fallback Decisions:** Next.js 16 App Router + `proxy.ts` conventions, Tailwind CSS v4 `@theme` tokens, Stripe Checkout `expires_at` semantics, and Supabase RLS/RPC patterns were validated against official documentation during implementation; no marketplace skill met the trust/install thresholds to replace them.

---

## Phase 03 — Assets, Data Layer & Compliance Checklist
- **Data Layer Pattern (`data/` or service adapter):** `Typed CatalogRepository/InventoryRepository contracts in src/lib/services with local showcase adapter (src/lib/catalog data: 10 clubs, 22 products, 616 variants); Supabase adapter is drop-in via same contracts`
- **Media Optimization (`WebP` + ratio match):** `22 jersey WebP renditions (900x1000, quality 90) generated from SVG masters with sharp, plus responsive studio imagery paths; brand lockups/crest as SVG`
- **Brand Meta Assets (`Favicon`, `Apple Touch Icon`, `OG 1200x630`):** `public/brand/favicon.svg, apple-icon.png (180x180), og-image.png (1200x630); referenced in locale generateMetadata icons/openGraph/twitter`
- **Legal Pages & Jurisdiction (`KVKK` / `Mesafeli Satis` / `GDPR` / `N/A for showcase`):** `Turkish-market showcase policies in Arabic & Turkish: /[locale]/policies/shipping (shipping, 1,000 TRY threshold, 60 TRY flat) and /[locale]/policies/terms (demo nature, payment, cancellation, IP)`
- **Env & RLS Readiness:** `.env.example documents all keys; supabase/migrations/0001_init.sql applies RLS to 8 tables + is_admin() guard + atomic RPCs (create_order/reserve, confirm_order_payment, release_expired_reservations, cancel_order, update_shipment_stage, admin_update_stock) with CHECK (stock_qty >= 0); supabase/seed.sql deterministic`

---

## Phase 04 — Foundation, Tokens, Design System & Service Engine
- **Typography & Fonts:** `Self-hosted @fontsource: IBM Plex Sans Arabic 400-700 (Arabic), Plus Jakarta Sans 400-800 (Latin), JetBrains Mono 400-600 (codes); font-display swap via fontsource; Turkish body switches to Plus Jakarta Sans through html[lang="tr"]`
- **Design Tokens:** `globals.css defines 60/30/10 colors, #E62E25 brand accent + AA-safe #B9231B interactive accent (6.3:1 on white), semantic surfaces/status colors, fluid display/h1/h2/h3 scale, radii, shadows, spacing-section, easing/duration, reduced-motion reset`
- **RTL / LTR Architecture:** `<html lang dir>` from locale config; logical utilities only (ms/me/ps/pe/start/end); zero physical ml/mr/left/right classes in src (verified by rg); icons mirror with rtl:rotate-180 where directional`
- **Branded Error States:** `/[locale]/not-found.tsx (client, locale-aware 404 with recovery links), /[locale]/error.tsx (reset boundary), global-error.tsx (self-contained inline bilingual fallback)`
- **Business Rules:** `src/lib/business: pricing.ts (kuruş integers + ar/tr formatting), shipping.ts (100,000 kuruş free / 6,000 flat + progress), tracking.ts (CL-YYYY-XXXX validation, 5 stages, cancel guard)`
- **UI Primitives:** `src/components/ui: Button, Badge, Field/Input/Textarea/Select, Alert, EmptyState, Progress, QuantityStepper, SectionHeading, Skeleton; accessible labels and logical properties`
- **Service Engine (Showcase):** `src/lib/services/local: seeded 3 demo users, 3 demo orders (CL-2026-4821 / CL-2026-9154 / CL-2026-3307), 616 stock rows, atomic 30-min reservations, idempotency replay, StockConflictError, mock confirmation, auto-release, needs_refund guard, customer cancel before packing, admin shipment/stock updates; signed httpOnly demo sessions`
- **Plug-and-Play Adapters:** `CatalogRepository/InventoryRepository contracts; StripePaymentProvider (Checkout expires_at ≈ reservation window, webhook-driven confirmation) + MockPaymentProvider; Supabase server/admin clients ready for RLS RPCs`
- **Live Design System Page:** `/[locale]/design-system documents palette, typography, components, shipping thresholds, and tracking stages (robots noindex)`
- **Verification:** `pnpm typecheck PASS; pnpm lint 0 errors; pnpm test 22/22 PASS; pnpm build PASS with /[locale], design-system, policy routes`
