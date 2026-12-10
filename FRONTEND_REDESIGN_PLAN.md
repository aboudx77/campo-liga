# CAMPO LIGA — Full Frontend Redesign Plan (Powered by `VoltAgent/awesome-design-md`)

> **Reference Methodology:** [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md)  
> **Primary Design System:** `design-md/nike/DESIGN.md` — Nike Athletic Commerce System (Photography-First, Zero-Radius Retail Architecture, Pure Monochrome Chrome + Pill Controls)  
> **Bilingual RTL Adaptation:** Arabic RTL (`/ar`, default) + Turkish LTR (`/tr`), preserving all existing backend services, Phase A–C security controls, real club crests (`public/clubs/*.png`), photorealistic studio jerseys (`public/jerseys/*.webp`), 69 Vitest unit tests, and 5 Playwright E2E tests.

---

## 1. Root-Cause Diagnosis: Why the Current Frontend Still Feels Unimpressive

Even after removing eyebrow labels and replacing SVGs, the current storefront still reads like a **generic warm-cream SaaS template** rather than an authentic global football retail flagship:

1. **Warm Beige + Rounded Card Kit (`#F7F6F2` + `rounded-2xl` + `border`):** Every product, club, price box, and hero stage sits inside a soft rounded cream box. Real flagship sportswear retailers (Nike, Adidas, Unisport) never wrap products in soft SaaS boxes.
2. **Split SaaS Hero Instead of a Full-Bleed Campaign Billboard:** Putting a headline on one side and a floating rounded product box on the other feels like a software landing page, not a football season drop.
3. **Compromise Border Radii Everywhere:** Mixing `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-[1.75rem]`, and `rounded-full` muddies the visual voice.
4. **Weak Visual Scale Contrast:** Headlines and body UI feel too close in energy; there is no unmistakable *"billboard above, precision catalog below"* jump.

### How `awesome-design-md` (`nike/DESIGN.md`) Fixes This Completely

`nike/DESIGN.md` enforces one ruthless, unmistakable retail law:
> **"Photography speaks, the chrome doesn't."**

- **Pure Monochrome Retail Chrome (~95% of UI):** Crisp `#FFFFFF` canvas, `#F5F5F5` (`soft-cloud`) studio product backdrop, and true `#111111` jet black for ink and primary pill CTAs. Color lives **exclusively** inside the jerseys, real club crests, and semantic signals (`#D30005` sale/alert, `#007D48` in-stock/free-shipping unlocked).
- **Strict Two-Shape Geometry (ZERO Compromise Radii):**
  - **Containers = `0px` (`rounded-none`):** Product cards, product images, campaign hero tiles, club rail tiles, navigation bars, filter sidebar, checkout panels, and footer have **razor-sharp `0px` corners, zero drop shadows, and zero card borders**.
  - **Interactive Controls = Pure Pill (`9999px` / `30px`):** Primary CTAs (`#111111`), secondary CTAs (`#F5F5F5`), on-image CTAs (`#FFFFFF` pill with `#111111` text), search pill (`24px`), filter chips, and circular icon buttons (`40px`).
- **Flat Architectural Depth:** Zero `box-shadow` elevation on cards. Depth comes strictly from **full-bleed photography**, **extreme display-to-UI typographic contrast (`96px` condensed display vs `16px` crisp UI)**, and **`1px` `#CACACB` / `#E5E5E5` hairline rules**.

---

## 2. Step 1 — Create Canonical Root `DESIGN.md` (Single Source of Truth)

Create `D:\Shirts website\DESIGN.md` directly following the `VoltAgent/awesome-design-md` (`design-md/nike/DESIGN.md`) schema, adapted cleanly for CAMPO LIGA's bilingual AR/TR football storefront:

### 2.1 Color Token Ladder
| Token | Hex | Role |
|---|---|---|
| `--color-canvas` | `#FFFFFF` | Primary page background, on-image pill CTAs, inverse ink on dark surfaces |
| `--color-soft-cloud` | `#F5F5F5` | Studio jersey photo stage, secondary pill CTA, utility bar, search pill |
| `--color-ink` | `#111111` | Primary CTA pill, active filter chip, headlines, nav links, active underline, prices |
| `--color-charcoal` | `#39393B` | Softened body copy where pure black is too stark |
| `--color-mute` | `#707072` | Product subtitles (club/kit/category), footer links, secondary metadata |
| `--color-stone` | `#9E9EA0` | Secondary text on dark campaign surfaces |
| `--color-hairline` | `#CACACB` | `1px` dividers between filter groups, PDP disclosure rows, footer top border |
| `--color-hairline-soft` | `#E5E5E5` | `1px` inset bottom hairline under sticky nav and PLP sub-nav |
| `--color-sale` | `#D30005` | Semantic crimson ONLY for low-stock urgency, errors, or price highlights (never decorative chrome) |
| `--color-success` | `#007D48` | In-stock indicator, free-shipping unlocked confirmation |

### 2.2 Typography Hierarchy (Extreme Contrast + RTL Discipline)
Install `@fontsource/bebas-neue` (or `@fontsource/anton`) and `@fontsource/inter` alongside existing `@fontsource/ibm-plex-sans-arabic` and `@fontsource/jetbrains-mono`:
- **Latin/TR Campaign Display (`display-campaign`):** `Bebas Neue` (`500`, `clamp(3.25rem, 7vw, 6rem)` = up to `96px`, `line-height: 0.9`, `uppercase`, `letter-spacing: -0.005em`) — **ONLY** for full-bleed campaign hero lockups.
- **Arabic Campaign Display (`html[dir="rtl"]`):** `IBM Plex Sans Arabic` (`700`, `clamp(2.75rem, 6vw, 4.75rem)`, `line-height: 1.15`, `letter-spacing: 0 !important` — never break joined Arabic glyphs).
- **Section Headings (`heading-xl` / `heading-lg`):** `32px` / `24px`, weight `500` (TR) or `700` (AR), `line-height: 1.2` (TR) / `1.32` (AR).
- **UI & Catalog Chrome (`body-strong` / `body-md` / `caption-md`):** `Inter` (TR) / `IBM Plex Sans Arabic` (AR) at `16px` (`500` for product names, buttons, nav; `400` for descriptions) and `14px` (`500` for subtitles and footer links).
- **Technical Codes Only:** `JetBrains Mono` strictly for SKU and `CL-YYYY-XXXX` tracking codes (`tabular-nums`).

### 2.3 Strict Shape & Spacing Rules
- **Base spacing grid:** `8px` (`2 / 4 / 8 / 12 / 18 / 24 / 30 / 48px`), section rhythm `48px` desktop (`32px` tablet, `24px` mobile), PLP product grid gutters `8px` (`gap-2` / `gap-x-3 gap-y-10`).
- **Containers:** `rounded-none` (`0px`) EVERYWHERE — zero `rounded-xl` / `rounded-2xl` on cards, image boxes, hero tiles, filter rails, or footer blocks.
- **Controls:** `rounded-full` (`30px` / `9999px`) for ALL primary/secondary/on-image CTAs, filter chips, and circular icon buttons (`40px`); `rounded-[24px]` for the header search pill.
- **Button Press Feedback (Nike Signature):** Tactile press (`active:scale-[0.96] active:opacity-80` in `150ms`, `motion-reduce:active:scale-100`).

---

## 3. Step 2 — Studio Photography & Campaign Visuals Upgrade

1. **Neutralize All 22 Studio Jersey Backdrops to Pure Nike `#F5F5F5` (`scripts/build-studio-jerseys.mjs`):**
   - Currently the 22 WebPs sit on a warm cream/beige `#F0ECE4` studio tone. Update `scripts/build-studio-jerseys.mjs` to shift only the neutral studio backdrop pixels cleanly to `#F5F5F5` (`soft-cloud`), preserving 100% of the woven fabric, shadows, micro-mesh folds, and calibrated real club crests (`SHIELDS`).
   - Result: Every single jersey photograph melts seamlessly into Nike's `#F5F5F5` zero-radius product tile with **zero visible box seam**.
2. **Create High-Contrast Editorial Campaign Composites (`scripts/build-campaign-banners.mjs`):**
   - Compose sharp, dark stadium-lit editorial hero & campaign banners (`public/campaigns/hero-main.webp`, `campaign-player.webp`, `campaign-fan.webp`, `campaign-men.webp`, `campaign-women.webp`, `campaign-kids.webp`) using `sharp` from our photorealistic studio jerseys staged dramatically on deep obsidian `#111111` / architectural slate backdrops with subtle directional spotlighting and crisp high-contrast framing (16:9 desktop + 4:5 mobile-friendly focal composition) so the full-bleed campaign tiles feel genuinely theatrical and editorial!

---

## 4. Step 3 — Navigation & Footer Rebuild (`site-header.tsx`, `site-footer.tsx`)

### 4.1 Two-Tier Nike Retail Header (`src/components/site-header.tsx`)
1. **Top Utility Bar (`utility-bar`, `h-9` = `36px`, `bg-[#F5F5F5]`, `rounded-none`):**
   - Quiet utility cluster aligned to the end:
     - Language toggle (`العربية` / `Türkçe`)
     - `Track Order` link (`/{locale}/track`)
     - `Sign In` or user's first name / `Admin` link (`/{locale}/login` or `/{locale}/account`)
   - Clean vertical hairline dividers (`|`) between utility items; **zero promotional shipping banners**!
2. **Primary Navigation (`primary-nav`, `h-[60px]`, `bg-white`, `box-shadow: inset 0 -1px 0 #E5E5E5`, `rounded-none`):**
   - **Start:** CAMPO LIGA crest + crisp wordmark (single-line in TR, dual AR/Latin only in AR).
   - **Center (Desktop):** `Shop`, `Men`, `Women`, `Kids`, `Clubs` — `16px` Medium `#111111`, active route shows a crisp `2px` bottom `#111111` underline (no background pill!).
   - **End:**
     - Nike `search-pill` (`h-10`, `bg-[#F5F5F5]`, `rounded-[24px]`, magnifier icon, submits directly to `/{locale}/shop?q=...`; expands cleanly on focus with `2px solid #111111` border).
     - Circular `40px` Bag button (`rounded-full`, live item count badge in `#111111` or `#D30005` when non-empty).
     - Mobile (`< lg`): hamburger button triggers a full-height off-canvas slide-in drawer (`0px` radius, `24px` vertical row padding).

### 4.2 Architectural Hairline Footer (`src/components/site-footer.tsx`)
- Pure `#FFFFFF` background, single `1px solid #CACACB` top hairline, `rounded-none`.
- 4 crisp columns (`Shop`, `Clubs`, `Help`, `Legal`): `16px` Medium `#111111` column titles, `14px` `#707072` links that darken to `#111111` on hover.
- Bottom legal bar separated by `1px solid #E5E5E5`: quiet showcase disclosure, copyright, and inline `AR / TR` locale switch in `12px` `#707072`.

---

## 5. Step 4 — Homepage Complete Rebuild (`src/app/[locale]/page.tsx`)

Follow Nike's exact *"Billboard Above → Editorial 2-Up → Club Rail → Catalog Grid → Audience Tiles → Craft Accordions"* retail rhythm (`48px` vertical section rhythm, `max-w-[1440px]` container, zero rounded card shells, zero decorative badges):

1. **Band 1 — Full-Bleed Campaign Hero (`campaign-tile`, `rounded-none`):**
   - Full-bleed dark theatrical stage (`min-h-[72vh] lg:min-h-[82vh]`, `bg-[#111111]`) showcasing the photorealistic flagship jerseys dramatically lit at center-end, with a subtle gradient scrim only where text sits.
   - Bottom-start editorial lockup: towering condensed display headline (`ارتدِ الليغا` / `WEAR THE LEAGUE` or `LİGAYI GİY`), 1 short sharp subtitle in `#FFFFFF/85`, and a single crisp `#FFFFFF` pill CTA (`button-outline-on-image`: `Shop Kits` / `تسوّق الأطقم`) + quiet interactive 4-club crest switcher dots/pills to preview Real Madrid, Barcelona, Atlético Madrid, and Real Betis right inside the campaign stage!
2. **Band 2 — 2-Up Full-Bleed Matchday Editorial Tiles (`grid-cols-1 md:grid-cols-2 gap-3`):**
   - Two sharp `0px`-radius `4:5` photographic campaign tiles side-by-side:
     - **Tile A — Player Match Edition:** Dramatic dark-staged technical jersey tile with white heading (`نسخة اللاعبين` / `Oyuncu Forması`), 1-line fabric spec, and a `#FFFFFF` pill CTA anchored bottom-start (`Shop Player` → `/shop?version=player`).
     - **Tile B — Fan Stadium Edition:** Clean architectural-staged jersey tile with heading (`نسخة المشجعين` / `Taraftar Forması`), 1-line everyday comfort spec, and a `#FFFFFF` pill CTA anchored bottom-start (`Shop Fan` → `/shop?version=fan`).
3. **Band 3 — Horizontal "Shop by Club" Rail (`category-icon-card`):**
   - Section header (`أندية الليغا العشرة` / `LaLiga Kulüpleri`) + circular `40px` `#F5F5F5` left/right scroll paddles (`button-icon-circular`) aligned at the end.
   - Horizontal scroll rail (`snap-x`, zero box borders, zero shadows) showing all 10 LaLiga clubs with large `64×64px` full-color authentic club crests on flat `#F5F5F5` square stages (`rounded-none`) and clean club name + city below.
4. **Band 4 — "Featured Kits" Edge-to-Edge Product Grid (`product-card`):**
   - Section header (`أطقم الموسم` / `Sezonun Öne Çıkanları`) + underlined `View All` link (`link-md`).
   - 3-up desktop (`gap-x-3 gap-y-10`), 2-up tablet, 1-up mobile using the new **Nike-style `<ProductCard />`** (see §6).
5. **Band 5 — 3-Up Full-Bleed Audience Strip (`Men / Women / Kids`):**
   - Three sharp `0px`-radius `4:5` tiles (`gap-3`) featuring full-bleed studio/editorial jerseys for Men, Women, and Kids with ONLY a crisp `#FFFFFF` pill button anchored bottom-start (`رجالي` / `Erkek`, `نسائي` / `Kadın`, `أطفال` / `Çocuk`) — zero bulky white boxes glued beneath the photo!
6. **Band 6 — Quiet Craft & Version Specs Band (`pdp-disclosure-row` grammar):**
   - Clean asymmetric 2-column band (`#FFFFFF` canvas, `1px solid #CACACB` hairline rows) comparing Fan vs Player fabric/fit details and answers to common kit questions (no marketing fluff, no requirement-as-feature strips!).

---

## 6. Step 5 — Nike-Grade `<ProductCard />` (`src/components/product-card.tsx`)

Rebuild `ProductCard` to match `nike/DESIGN.md` pixel-for-pixel:
- **Outer container:** `bg-white rounded-none border-0 shadow-none p-0`.
- **Image stage (`aspect-[4/5]`):** Full-bleed `#F5F5F5` (`soft-cloud`), `rounded-none`, `0px` padding; displays the active kit's photorealistic `.webp` jersey seamlessly. Only show a subtle top-start white pill (`badge-promo`) if `Out of Stock`.
- **Metadata stack directly below (`mt-3 space-y-1.5`):**
  1. **Interactive Club Kit Swatch Dots (`12px` circular `swatch-dot`):** If the club has Home / Away / Third kits, render small `12px` circular color swatch dots representing each kit (with Nike's signature concentric `2px #111111` outer ring + `2px` white gap on the active kit) so shoppers can hover/click to preview the club's Away & Third jerseys right from the catalog grid!
  2. **Product Title:** `16px` Medium `#111111` (`body-strong`).
  3. **Club + Subtitle:** Inline `16px` full-color `<ClubCrest />` + `14px` `#707072` (`caption-md`) club & version hint.
  4. **Price Row:** Clean `16px` Medium `#111111` (`tabular-nums`) showing Fan starting price and Player price clearly without noisy badges.

---

## 7. Step 6 — Shop / PLP Overhaul (`src/app/[locale]/shop/page.tsx`, `shop-browser.tsx`)

Match Nike's iconic Product Listing Page:
1. **Sticky Sub-Nav Strip (`bg-white`, `box-shadow: inset 0 -1px 0 #E5E5E5`):**
   - Start: `<h1>` (`المتجر` / `Mağaza`) + live count `(22)` in `24px` Medium `#111111`.
   - End: **`Hide Filters` / `Show Filters`** toggle button (collapses the left/start rail cleanly on desktop, opens full-screen drawer on mobile!) + **`Sort By`** dropdown.
2. **Borderless Hairline Filter Rail (`240px` fixed width on desktop, `bg-white`, `rounded-none`, NO card border/shadow):**
   - Filter groups (`Club`, `Category`, `Version`, `Size`, `Price`, `Availability`) separated strictly by `1px solid #CACACB` horizontal dividers (`18px` vertical rhythm).
   - Club filter displays compact real `<ClubCrest />` icons beside club names.
   - Active filter chips at top of grid use Nike `filter-chip-active` (`bg-[#111111] text-white rounded-full px-4 py-2`).
3. **Edge-to-Edge Product Grid:**
   - 3-up desktop (expands to 4-up when `Hide Filters` is toggled!), 2-up tablet (`<=1023px`), 1-up mobile (`<=599px`) with tight `12px` gutters (`gap-x-3 gap-y-10`).

---

## 8. Step 7 — Product Detail / PDP Overhaul (`src/app/[locale]/product/[slug]/page.tsx`, `product-purchase.tsx`)

Match Nike's clean two-column PDP:
1. **Start Column (Sticky Studio Gallery):**
   - Vertical thumbnail rail beside the main `0px`-radius `#F5F5F5` studio hero image allowing instant switching between the club's Home / Away / Third kits (links cleanly to sibling kit pages so shoppers browse the full club collection effortlessly).
   - Zero floating pills or SKU overlay bars stamped over the jersey photo.
2. **End Column (Purchase Rail):**
   - Breadcrumb (`14px` `#707072`), Club Crest + Club Name, `<h1>` (`28px–32px` Medium `#111111`), single crisp price readout (`24px` Medium `tabular-nums`) + KDV note.
   - **Category selector** (`Men / Women / Kids`) and **Version selector** (`Fan` vs `Player`) styled as sharp `0px` / `4px` clean hairline grid tiles (`1px solid #CACACB`, turning `2px solid #111111` when selected — zero tinted pink/red boxes!).
   - **Size matrix:** Crisp equal-height `48px` tiles (`S / M / L / XL / XXL` or kids sizes), `1px solid #CACACB` default, `border-[#111111] bg-[#111111] text-white` selected, muted strikethrough when sold out.
   - **Actions:** Full-width `48px` tall `#111111` pill **`Add to Bag`** (`button-primary`, `rounded-full`) stacked above a full-width `48px` `#F5F5F5` pill **`Buy Now`** (`button-secondary`, `rounded-full`).
   - **Contextual Free Shipping Indicator:** Clean `#F5F5F5` flat strip showing remaining amount toward `1,000 TRY` free shipping (or `#007D48` unlocked message) + thin `2px` `#111111` progress bar.
   - **Nike `pdp-disclosure-row` Hairline Accordions:** Stacked `details` rows separated by `1px solid #CACACB` (`24px` vertical padding, `16px` Medium `#111111` + chevron) for **Size Guide**, **Product Details & SKU**, **Shipping & Returns**, and **Kit Care**.

---

## 9. Step 8 — Secondary Pages Consistency Pass

Apply the exact same `DESIGN.md` monochrome + `0px` container + `9999px` pill + `1px` hairline language to every remaining route (preserving all security, auth, checkout, tracking, and admin functionality):
- **Cart Page & Cart Drawer (`cart/page.tsx`, `cart-page-view.tsx`, `cart-drawer.tsx`):** Pure `#FFFFFF` drawer (`rounded-none`), `1px solid #E5E5E5` item dividers, `#F5F5F5` `0px`-radius thumbnails, contextual `1,000 TRY` free-shipping bar, solid `#111111` `48px` pill Checkout CTA.
- **Checkout & Success (`checkout/page.tsx`, `checkout-view.tsx`, `checkout/success/page.tsx`):** Clean architectural 2-column form with `#FFFFFF` inputs (`1px solid #CACACB`, `2px solid #111111` focus), zero rounded card wrappers, `48px` `#111111` pill Submit button, clean reservation countdown, and crisp receipt summary.
- **Track Order (`track/page.tsx`, `track-view.tsx`):** Search pill input + `#111111` pill Track button, linear `1px` hairline 5-stage progress timeline, keeping the `CL-2026-4821` quick-demo pill for E2E compatibility.
- **Auth (`auth-form.tsx`):** Centered clean Nike-style sign-in / register form (`max-w-md`, `#FFFFFF` canvas, crisp inputs, `#111111` pill submit, quiet `#F5F5F5` demo customer/admin quick-entry block when `demoMode` is true).
- **Account & Admin (`account/page.tsx`, `admin/page.tsx`, `admin-orders.tsx`):** Pure `#FFFFFF` / `#F5F5F5` flat hairline tables and KPI cells (zero rounded SaaS cards, zero drop shadows).
- **Policies, Error, Not Found & Design System (`/policies/*`, `error.tsx`, `not-found.tsx`, `design-system/page.tsx`):** Update `/design-system` to document the new Nike-adapted `DESIGN.md` monochrome tokens and component showcase accurately; update `.sop/PROJECT_SPEC.md` color palette record so SOP checks remain 100% aligned.

---

## 10. Verification & Acceptance Checklist (Mandatory Before Completion)

1. **Zero Regressions:**
   - `pnpm typecheck` → Exit `0`
   - `pnpm lint` → Exit `0`
   - `pnpm test` → **69/69 Vitest tests pass**
   - `pnpm build` → Clean Next.js production build; `demo1234` count in `.next/static` = `0`
   - `pnpm test:e2e` → **5/5 Playwright E2E tests pass**
2. **SOP & Design Compliance:**
   - `check-assets-content.mjs --stage full` → **PASS** (`ar.json`/`tr.json` 100% key parity, all assets verified)
   - `check-antislop-static.mjs` → **PASS** (logical RTL properties only, zero inline raw hex in components)
   - `check-env-security.mjs` → **PASS**
   - Static check confirming **0** `.eyebrow`, **0** `rounded-2xl` / `rounded-[1.75rem]` on cards, **0** card drop shadows, **0** em-dashes in `messages/*.json`.
3. **Visual Audit (Playwright Screenshots at `1440×900` & `390×844` for `/ar`, `/tr`, `/ar/shop`, `/ar/product/real-madrid-home`, `/ar/cart`):**
   - Full-bleed campaign hero fills the viewport cleanly in both AR (RTL) and TR (LTR).
   - Pure `#FFFFFF` canvas, `#F5F5F5` seamless studio jersey tiles (`0px` radius), `#111111` pill CTAs, crisp `1px` hairlines.
   - Real full-color club crests across Hero switcher, Club Rail, Product Cards, Shop Filters, and PDP.
   - Zero console errors, zero horizontal overflow (`overflowPx === 0`), crisp Arabic RTL and Turkish LTR typography.
