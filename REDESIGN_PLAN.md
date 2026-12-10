# CAMPO LIGA — Visual Redesign & Anti-Slop Overhaul Plan

> **Target Executor:** `opencode/deepseek-v4.1-flash-free`  
> **Project Root:** `D:\Shirts website`  
> **Mode:** Showcase Portfolio Flagship (Bilingual: Arabic RTL default `/ar`, Turkish LTR `/tr`)  
> **Non-Negotiable Constraint:** Preserve all Phase A–C security controls, business logic, API contracts, E2E test contracts, and 60/30/10 Bernabéu Editorial color tokens (`#F7F6F2` canvas, `#111318` ink, `#B9231B` / `#E62E25` accent).

---

## 0. Mandatory Pre-Execution Gate: Read ALL Installed Design Skills First

Before editing a single file, the executor **MUST** read every skill below from disk and follow their rules throughout the entire build. Do not skim or skip any of them:

1. **`charles-unslop` (Core + RTL + Slop Signs):**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\charles-unslop\SKILL.md`
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\charles-unslop\references\rtl.md`
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\charles-unslop\references\signs.md`
2. **`charles-design-principles`:**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\charles-design-principles\SKILL.md`
3. **`charles-polish`:**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\charles-polish\SKILL.md`
4. **`make-interfaces-feel-better`:**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\make-interfaces-feel-better\SKILL.md`
5. **`frontend-design`:**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\frontend-design\SKILL.md`
6. **`ui-ux-pro-max`:**
   - `C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\ui-ux-pro-max\SKILL.md`

---

## 1. Visual & UX Audit (Every User-Flagged Defect + Skill Tells)

| # | Defect Observed | Exact Locations in Codebase | Required Fix |
|---|---|---|---|
| **A1** | **AI Eyebrow labels & dot-pills above headings** (`• 2026/27 SEZONU — LALİGA`, `HERKES İÇİN`, `CAMPO LIGA · 2026/27`, etc.) | `src/components/ui/section-heading.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/shop/page.tsx`, `src/app/[locale]/track/page.tsx`, `src/app/[locale]/account/page.tsx`, `src/app/[locale]/checkout/page.tsx`, `src/app/[locale]/checkout/success/page.tsx`, `src/app/[locale]/cart/page.tsx`, `src/app/[locale]/product/[slug]/page.tsx`, `src/app/[locale]/admin/page.tsx`, `src/components/auth/auth-form.tsx`, `src/app/[locale]/error.tsx`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/design-system/page.tsx`, `src/app/globals.css` | Delete `.eyebrow` class and remove ALL tracked-caps eyebrow tags/pills above headings across every page. Let headings, spacing, and hierarchy stand on their own. |
| **A2** | **Internal requirements advertised as homepage "features"** (`1.000 ₺ üzeri ücretsiz kargo`, `Her formada iki versiyon`, `Canlı takip: CL-YYYY-XXXX`) | `src/app/[locale]/page.tsx` lines 145–163 (3-col trust strip) AND lines 340–379 (redundant 2-card shipping/tracking spec strip); top announcement bar in `src/components/site-header.tsx` lines 83–93 | Delete BOTH requirement-pitch sections from the homepage. Remove the `1,000 ₺` banner from the top header bar. Keep the `1,000 TRY` free-shipping progress bar **only** where users expect it: Cart Drawer, Cart Page, Checkout, Product shipping info, and Shipping Policy. Tracking stays quietly in header nav and footer. |
| **A3** | **Excessive em-dashes (`—`), en-dashes (`–`), trailing periods on headlines, exclamation marks, and short AI parallel slogans** | `messages/ar.json`, `messages/tr.json`, `src/lib/catalog/products.ts` (lines 112–113), `src/app/[locale]/layout.tsx`, `src/app/[locale]/product/[slug]/page.tsx`, `src/app/[locale]/design-system/page.tsx`, `src/components/product/product-purchase.tsx` | Rewrite Arabic & Turkish copy in natural, direct editorial prose with **zero** em-dashes (`—`) in UI copy, zero trailing periods on titles/labels/buttons, zero exclamation marks, zero short parallel slogans (`عشر أندية. هوية واحدة.` → `عشرة أندية من الليغا`), and fix Arabic grammar (`عشر أندية` → `عشرة أندية`). Keep 100% key parity between `ar.json` and `tr.json`. |
| **A4** | **Fake flat vector SVG jersey drawings with `CAMPO LALIGA JERSEYS` printed on the chest** | `public/jerseys/*.webp` and `public/jerseys/*.svg`, `src/components/jersey-image.tsx` | Replace ALL 22 jersey images with photorealistic studio ghost-mannequin photographs processed from the 13 Nano Banana renders already prepared in `.sop/studio-renders/`, with real club crests composited cleanly onto the chest shield and photorealistic color-graded fabric variants for the remaining 9 kits. Delete `public/jerseys/*.svg`. |
| **A5** | **Generic 3-letter colored boxes (`RMA`, `FCB`, `ATM`, `BET`, ...) instead of real club crests** | `src/app/[locale]/page.tsx` lines 184–192, `src/lib/catalog/clubs.ts`, `src/lib/catalog/types.ts` | Download all 10 verified real LaLiga club crests into `public/clubs/<slug>.png` (exact verified ESPN CDN URLs below), add `crest` to `Club`, create `<ClubCrest />` rendering full-color authentic emblems with no colored box wrapper, and wire them into the Homepage Club Grid, Shop filter/cards, and Product Detail page. |
| **A6** | **Generic AI template chrome & weak design craft** | `src/app/[locale]/page.tsx` (decorative `hairline-grid`, tilted `rotate-[4deg]` floating Barça card, dark pill over hero image, 3-stat `10 / 22 / 616` row, `<Sparkles />` icon, `→` on every button/link), `src/components/product-card.tsx` (stacked badges on every card, ALL-CAPS club name), `src/app/globals.css` (negative tracking applied to Arabic RTL) | Execute all 9 `charles-unslop` passes + `charles-design-principles` + `charles-polish` + `make-interfaces-feel-better`: remove decorative grid, floating tilted sticker, `<Sparkles />`, arrow spam, stacked card badges, and negative Arabic letter-spacing. Build a signature interactive **Hero Kit Switcher Stage** as the single bold product moment. |

---

## 2. Product Direction (`charles-unslop` Spec)

- **Product:** CAMPO LIGA (كامبو ليغا) — bilingual Arabic/Turkish storefront for 10 LaLiga clubs' Fan and Player football kits across Men, Women, and Kids sizes.
- **Character:** Athletic, editorial, tactile, unhurried.
- **World:** Matchday kit archive and woven athletic jersey cloth resting on warm limestone (`#F7F6F2` / `#EFEDE6`), deep stadium ink (`#111318`), and LaLiga crimson (`#B9231B`).
- **Moment:** **Interactive Matchday Hero Stage** — an asymmetric editorial hero where a large, crisp, photorealistic studio jersey occupies the primary visual stage with a quiet tactile club-switcher strip (4 flagship kits: Real Madrid Home, Barcelona Home, Atlético Madrid Home, Real Betis Home) displaying each club's real crest, swapping the displayed photorealistic kit, Fan/Player starting prices, and direct product link smoothly without layout shift.
- **Signature:** Real club crests paired directly with studio-lit woven jerseys and honest Fan vs Player fabric/fit comparison — zero decorative eyebrows, zero fake marketing strips.
- **Concept:** *"Every screen reads like inspecting a freshly folded matchday shirt on a quiet limestone counter."*
  - Survives empty, browsing, cart, checkout, and tracking states.
  - Explicitly rules out: SaaS feature-trust grids, tracked-caps eyebrow labels, tilted sticker cards, decorative background grids, sparkle icons, and hype slogans.

---

## 3. Step-by-Step Execution Plan

### Step 1 — Fetch Official Real LaLiga Club Crests (`public/clubs/*.png`)

Create `scripts/fetch-club-assets.mjs` and run it to download all 10 verified 500×500 transparent PNG official club crests locally into `public/clubs/<slug>.png` (zero external hotlinking at runtime, instant load, compliant with `check-assets-content.mjs`):

| Club Slug | Official Verified Source URL | Local Destination |
|---|---|---|
| `real-madrid` | `https://a.espncdn.com/i/teamlogos/soccer/500/86.png` | `public/clubs/real-madrid.png` |
| `barcelona` | `https://a.espncdn.com/i/teamlogos/soccer/500/83.png` | `public/clubs/barcelona.png` |
| `atletico-madrid` | `https://a.espncdn.com/i/teamlogos/soccer/500/1068.png` | `public/clubs/atletico-madrid.png` |
| `sevilla` | `https://a.espncdn.com/i/teamlogos/soccer/500/243.png` | `public/clubs/sevilla.png` |
| `real-betis` | `https://a.espncdn.com/i/teamlogos/soccer/500/244.png` | `public/clubs/real-betis.png` |
| `valencia` | `https://a.espncdn.com/i/teamlogos/soccer/500/94.png` | `public/clubs/valencia.png` |
| `villarreal` | `https://a.espncdn.com/i/teamlogos/soccer/500/102.png` | `public/clubs/villarreal.png` |
| `athletic-club` | `https://a.espncdn.com/i/teamlogos/soccer/500/93.png` | `public/clubs/athletic-club.png` |
| `real-sociedad` | `https://a.espncdn.com/i/teamlogos/soccer/500/89.png` | `public/clubs/real-sociedad.png` |
| `girona` | `https://a.espncdn.com/i/teamlogos/soccer/500/9812.png` | `public/clubs/girona.png` |

- Optimize each crest with `sharp` (trim excess transparent padding, resize cleanly to `160×160` PNG with `fit: "contain"` on transparent background) so every crest aligns visually at the exact same optical weight.
- Update `Club` in `src/lib/catalog/types.ts` to add `crest: string;` and populate `crest: "/clubs/<slug>.png"` for every club in `src/lib/catalog/clubs.ts`.
- Create `src/components/club-crest.tsx`: renders the authentic full-color club crest via `next/image` with clean `object-contain` and an accessible `alt` (or `aria-hidden` when paired with visible club name). Never wrap it in a colored square or circle tile.

---

### Step 2 — Build All 22 Photorealistic Studio Jersey WebPs (`public/jerseys/*.webp`)

Thirteen authentic Nano Banana photorealistic 3:4 ghost-mannequin studio photographs are **already generated and saved** in `.sop/studio-renders/`:
- `real_madrid_home.jpg`, `real_madrid_away.jpg`, `real_madrid_third.jpg`
- `barcelona_home.jpg`
- `atletico_madrid_home.jpg`
- `valencia_home.jpg`, `valencia_away.jpg`
- `villarreal_home.jpg`, `villarreal_away.jpg`
- `real_sociedad_home.jpg`, `real_sociedad_away.jpg`
- `girona_home.jpg`, `girona_away.jpg`

Create `scripts/build-studio-jerseys.mjs` using `sharp` (already installed in `devDependencies`) to produce ALL 22 `public/jerseys/<slug>.webp` files (`900×1200`, WebP quality `86`) with **100% photorealistic woven fabric, real micro-mesh texture, natural ghost-mannequin drape, and the club's authentic official crest composited neatly onto the left-chest shield**:

1. **Direct Nano Banana renders (13 kits):** Resize to `900×1200` (`fit: "cover"`), calibrate and composite the corresponding `public/clubs/<clubSlug>.png` crest cleanly onto the left-chest woven shield area (measure exact pixel bounding box of the shield in the renders — around `x ≈ 58%–62%`, `y ≈ 31%–35%`, width `~74px` on `900×1200` — and visually verify via rendered preview!).
2. **Photorealistic color-graded fabric derivatives (9 remaining kits — ZERO flat SVGs!):**
   - `barcelona-away`: Base `real_sociedad_away.jpg` (obsidian matte black woven fabric), subtle Blaugrana collar/piping hue shift + `barcelona.png` crest.
   - `barcelona-third`: Base `real_madrid_home.jpg` (crisp white jacquard knit), luminance-preserving mint-teal multiply tint (`#B4ECE0`) on the shirt region (keeping `#EFEDE6` studio background untouched via neutral-background mask!) + `barcelona.png` crest.
   - `atletico-madrid-away`: Base `girona_away.jpg` (deep midnight navy with crimson trim) + `atletico-madrid.png` crest.
   - `sevilla-home`: Base `valencia_home.jpg` (crisp white with dark collar/cuffs), remap dark collar/piping accent to Sevilla crimson (`#D81920`) + `sevilla.png` crest.
   - `sevilla-away`: Base `real_madrid_away.jpg` (terracotta woven fabric), hue-rotate (`-22°`) and saturate slightly into rich Sevilla crimson (`#C8102E`) while preserving background `#EFEDE6` + `sevilla.png` crest.
   - `real-betis-home`: Base `real_sociedad_home.jpg` (crisp blue & white vertical stripes), mask the blue pixels and hue-rotate them cleanly to Betis emerald green (`#00954C`) while keeping the crisp white stripes, folds, and `#EFEDE6` studio backdrop untouched + `real-betis.png` crest.
   - `real-betis-away`: Base `girona_away.jpg` (deep dark jersey with gold collar trim), hue-rotate dark navy fabric to Betis forest emerald (`#0F5E38`) keeping gold trim and `#EFEDE6` backdrop + `real-betis.png` crest.
   - `athletic-club-home`: Base `girona_home.jpg` (red & white vertical stripes), tint collar/cuffs toward dark charcoal/black + `athletic-club.png` crest.
   - `athletic-club-away`: Base `real_madrid_third.jpg` (dark charcoal-slate knit) + `athletic-club.png` crest.
3. **Delete all 22 legacy flat SVG files** (`public/jerseys/*.svg`) so no cartoonish flat vector remains anywhere.
4. Add `.sop/studio-renders/` to `.gitignore` so raw source JPGs stay local while `public/jerseys/*.webp` and `public/clubs/*.png` are committed cleanly.
5. **Visual inspection requirement:** Open at least 6 processed WebPs (including `real-madrid-home.webp`, `barcelona-home.webp`, `real-betis-home.webp`, `sevilla-away.webp`, `atletico-madrid-home.webp`, `barcelona-third.webp`) to verify crest placement, realistic fabric weave, clean `#EFEDE6` background continuity, and zero color bleed onto the background.

---

### Step 3 — Pass 1 (`charles-unslop`): Copy Overhaul (`messages/ar.json`, `messages/tr.json`, `products.ts`, Metadata)

Audit and clean **every single string** across `messages/ar.json`, `messages/tr.json`, and `src/lib/catalog/products.ts`:

1. **Zero em-dashes (`—`) and zero unnecessary en-dashes (`–`) in UI copy:**
   - Replace `—` in `brand.description`, `common.showcaseNotice`, `home.subtitle`, `home.clubsSubtitle`, `home.featuredSubtitle`, `home.fanBody`, `home.playerShipping`, `home.shippingBody`, `home.editorialBody`, `product.fanDescription`, `product.playerDescription`, `product.modelInfo`, `cart.freeShippingUnlocked`, `auth.demoBody`, `checkout.emptyCart`, `checkout.mockNotice`, `admin.inventorySubtitle`, `admin.saveError`, `meta.homeTitle`, `designSystem.subtitle`, `designSystem.demoOnly`, `errors.notFoundTitle`.
   - Replace `–` in running prose (`2–5 أيام عمل` → `من 2 إلى 5 أيام عمل`, `6–13 yaş` → `6 ile 13 yaş`, `2–3 iş günü` → `2 ila 3 iş günü`).
   - Update `src/lib/catalog/products.ts` lines 112–113:
     - `ar: \`${club.name.ar} ${kitName.ar} ${SEASON}\`` (or `طقم ريال مدريد الأساسي 2026/27` — zero `—`!)
     - `tr: \`${club.name.tr} ${SEASON} ${kitName.tr}\`` (zero `—`!)
   - Update `src/app/[locale]/layout.tsx` title/OG strings to use `|` or clean spacing instead of `—`.
   - Update `src/lib/services/payments/stripe.ts` shipping label to remove `—`.
2. **Eliminate AI copy tells (`signs.md` + `rtl.md`):**
   - Remove trailing periods on all headlines, labels, and buttons (`ارتدِ الليغا` not `ارتدِ الليغا.`, `Ligayı giy` not `Ligayı giy.`, `رجالي، نسائي، وأطفال` not `رجالي، نسائي، أطفال.`).
   - Replace short parallel AI slogans (`عشر أندية. هوية واحدة.` → `أندية الليغا العشرة`, `On kulüp. Tek kimlik.` → `LaLiga'nın on kulübü`; `شحن واضح. بلا مفاجآت.` → `سياسة الشحن`).
   - Remove all exclamation marks (`مبروك — حصلت على شحن مجاني!` → `طلبك مؤهل للشحن المجاني`, `Tebrikler — ücretsiz kargo kazandın!` → `Siparişin ücretsiz kargo kapsamında`, `شكراً لك!` → `تم استلام طلبك بنجاح`).
   - Fix Arabic grammar (`عشر أندية` → `عشرة أندية`).
   - Keep **100% key parity** between `messages/ar.json` and `messages/tr.json` (do not break keys referenced by any component or test; verify with `node scripts/check-assets-content.mjs --stage full`).

---

### Step 4 — Pass 2–7 (`charles-unslop` + `charles-design-principles` + `make-interfaces-feel-better`): Architecture, Layout, Typography, Color & Surface Craft

#### 4.1 `src/app/globals.css` (Typography, RTL, Depth, Motion)
- **Remove** `.eyebrow` and `.hairline-grid` entirely.
- **Fix Arabic RTL Typography (`rtl.md`):**
  ```css
  html[dir="rtl"] h1,
  html[dir="rtl"] h2,
  html[dir="rtl"] h3,
  html[dir="rtl"] .text-display,
  html[dir="rtl"] .text-h1,
  html[dir="rtl"] .text-h2 {
    letter-spacing: 0 !important;
  }
  html[dir="rtl"] .text-display {
    line-height: 1.2;
  }
  html[dir="rtl"] .text-h1,
  html[dir="rtl"] .text-h2 {
    line-height: 1.32;
  }
  ```
- **Apply `charles-polish` / `make-interfaces-feel-better` defaults:**
  - `h1, h2, h3 { text-wrap: balance; }` and `p { text-wrap: pretty; }`.
  - Translucent borders (`rgba(17, 19, 24, 0.08)` hairline rings) and subtle multi-layered shadow tokens (`0 1px 1px`, `0 2px 2px`, `0 4px 4px`, `0 8px 8px` at low alpha) — never one muddy drop-shadow blur.
  - Studio surface `.stage-spotlight` matched seamlessly to `#EFEDE6` with a subtle soft top studio key-light gradient only (no hard edge against the `#EFEDE6` studio jersey photos).
  - Add `@media (hover: hover) and (pointer: fine)` discipline and explicit transition properties (never `transition-all`).

#### 4.2 `src/components/ui/section-heading.tsx`
- Remove the `eyebrow` visual pill/mono tag completely (if `eyebrow` prop is removed or deprecated, clean all call sites so NO heading anywhere renders an uppercase mono eyebrow above it).
- Use `font-semibold` / `font-bold` with disciplined spacing (`text-h2 text-ink`, quiet `mt-2.5 text-[15px] leading-7 text-muted`).

#### 4.3 `src/components/site-header.tsx` & `src/components/site-footer.tsx`
- **Header (`site-header.tsx`):**
  - **Remove** the dark top announcement bar (`1,000 ₺ üzeri ücretsiz kargo` / `showcaseNotice` / `İstanbul · 2026/27`). That removes both the unprompted `1,000 ₺` rule on the homepage and the meta-dot chrome (`İstanbul · 2026/27`).
  - Keep a crisp, spacious single-row 72px sticky header: Logo (start), 3 clean nav links (`Shop`, `Clubs` → `/shop#clubs` or `/shop`, `Track Order`), Language switch (`AR` / `TR`), quiet text-link `Login / Account`, and the Cart button with live badge.
  - Remove `—` from the Cart button `aria-label`.
- **Footer (`site-footer.tsx`):**
  - Replace uppercase mono `FooterColumn` headings (`font-mono text-[10px] uppercase tracking-[0.2em]`) with clean sentence-case `text-xs font-semibold text-ink`.
  - Remove the glowing-dot demo pill (`• Demo · 2026/27`) and monospace payment note with middle dot; display a single honest, quiet showcase disclosure sentence in body text at the bottom of the footer.

#### 4.4 Homepage Redesign (`src/app/[locale]/page.tsx` + new `src/components/home/hero-kit-showcase.tsx`)
Subtract first, then compose with strong visual rhythm and zero AI template clutter:
1. **Section 1 — Editorial Asymmetric Hero with Interactive Kit Showcase (The Moment):**
   - **No** eyebrow pill above `<h1>`. **No** `hairline-grid`. **No** 3-stat counter row (`10 / 22 / 616`). **No** tilted floating Barça sticker card. **No** dark pill over the jersey image.
   - Left/Start column: Bold, concise `<h1>` (`ارتدِ الليغا` / `Ligayı giy`), natural 2-line subtitle without em-dashes, one primary CTA (`تسوّق الأطقم` / `Formaları Keşfet` — no unnecessary arrow icon) and one quiet secondary text/outline CTA (`تتبّع طلبك` / `Siparişini Takip Et`). Below the CTAs, a subtle club-selector rail showing 4 real full-color club crests (Real Madrid, Barcelona, Atlético Madrid, Real Betis) that interactively switch the featured jersey on the hero stage.
   - Right/End column: `HeroKitShowcase` client island displaying the selected club's high-resolution photorealistic studio jersey seamlessly integrated into a warm `#EFEDE6` studio frame (`outline: 1px solid rgb(17 19 24 / 0.08); outline-offset: -1px`), with a clean bottom caption strip showing the real club crest, kit title, Fan vs Player price (`tabular-nums`), and a direct link to that product page. Cross-fades smoothly (`220ms cubic-bezier(0.32, 0.72, 0, 1)`, respecting `prefers-reduced-motion`).
2. **DELETED:** The 3-column requirement-as-feature trust strip (`1,000 ₺`, `Her formada iki versiyon`, `Canlı takip: CL-YYYY-XXXX`).
3. **Section 2 — Real Club Crests Showcase (10 LaLiga Clubs):**
   - Clean section heading (`أندية الليغا العشرة` / `LaLiga'nın on kulübü`) + natural subtitle (no eyebrow, no em-dash, no trailing period).
   - 2×5 (desktop) / 2-col (mobile) grid of refined, airy club cards displaying each club's **real official full-color crest** (`<ClubCrest />`, 48×48px, crisp transparent PNG — NO colored square boxes, NO `RMA/FCB` monogram tiles!), club name, and city. Hover gently shifts surface and border without layout jump.
4. **Section 3 — Featured Kits (6 Curated Photorealistic Jerseys):**
   - Move Featured Kits higher (right after Clubs!) so shoppers immediately see the real photorealistic product catalog.
   - Uses upgraded `<ProductCard />` (see §4.5).
5. **Section 4 — Shop by Fit / Audience (Men, Women, Kids):**
   - No `HERKES İÇİN` / `لكل الجماهير` eyebrow! Clean heading (`رجالي، نسائي، وأطفال` / `Erkek, Kadın ve Çocuk`) and natural subtitle (`مقاسات من S إلى XXL وللأطفال من 6 إلى 13 سنة` / `S bedenden XXL bedene ve 6 ile 13 yaş arası çocuk bedenleri`).
   - 3 editorial category cards showcasing distinct photorealistic studio jerseys (`real-betis-home.webp`, `barcelona-home.webp`, `girona-home.webp`) framed cleanly on `#EFEDE6` with crisp bottom copy and subtle hover surface change.
6. **Section 5 — Fan Edition vs Player Edition Comparison (Dark Stadium Slate Band):**
   - No uppercase mono eyebrow. **Remove `<Sparkles />` icon** completely.
   - Clean 2-column comparison inside the dark `#111318` editorial band comparing Fan (daily wear, classic relaxed cut, starting price) vs Player (lightweight engineered mesh, athletic slim cut, starting price) with crisp hairline borders, honest typography, and one primary CTA to the shop.
7. **DELETED:** The redundant 2-card shipping (`1,000 ₺+ = Ücretsiz`) & tracking (`CL-2026-4821`) strip (lines 340–379).
8. **Section 6 — Closing Editorial Story Band:**
   - No `من إسطنبول` / `İSTANBUL'DAN` eyebrow! Clean heading, concise editorial copy (no em-dash), single button, paired with the photorealistic Atlético Madrid studio jersey.

#### 4.5 Product Card (`src/components/product-card.tsx`) & `JerseyImage` (`src/components/jersey-image.tsx`)
- **`JerseyImage`:** Remove heavy inner padding that shrinks the jersey inside a mismatched box; let the `#EFEDE6` studio jersey fill the `aspect-[4/5]` or `aspect-[9/10]` frame seamlessly (`object-cover` with subtle `outline: 1px solid rgb(17 19 24 / 0.08); outline-offset: -1px`), keeping the graceful SVG fallback only if an image ever fails to load.
- **`ProductCard`:**
  - Remove badge clutter (remove the red `مختارات الموسم` badge on every card and remove the green monospace `FREE SHIPPING INCLUDED` line under every card — remember: shipping threshold belongs in Cart/Checkout, NOT stamped onto every catalog tile!).
  - Keep at most ONE subtle top-start kit tag (`الأساسي` / `İç Saha`) or sold-out indicator when out of stock.
  - Show the club's mini **real crest** (`18×18px`) beside the club name in sentence case (NO `uppercase tracking-[0.14em]`!).
  - Show clean, aligned Fan & Player starting prices with `tabular-nums` so shoppers clearly see both versions without marketing clutter.

#### 4.6 Secondary Pages Polish (Eliminate ALL Remaining Eyebrows & AI Tells)
Clean every remaining page consistently:
- `src/app/[locale]/shop/page.tsx` & `src/components/shop/shop-browser.tsx`: remove `CAMPO LIGA · 2026/27` eyebrow; add optional visual club-crest filter pills or clean club selector; change `FilterGroup` legend from tracked uppercase mono to crisp sentence-case `text-xs font-semibold text-ink`.
- `src/app/[locale]/product/[slug]/page.tsx` & `src/components/product/product-purchase.tsx`: remove `.eyebrow` and `—`; show real `<ClubCrest />` beside club name in the product header; remove the redundant `freeShippingIncluded` badge on the image (the contextual shipping progress bar below Add to Cart handles shipping clarity cleanly!); remove the unnecessary 3-tile size/price thumbnail row below the image if it just repeats the same price 3 times.
- `src/app/[locale]/cart/page.tsx` & `src/components/cart-drawer.tsx`: remove `CAMPO LIGA` eyebrow; keep the contextual `1,000 TRY` free-shipping progress bar prominent and crisp here (exactly as requested by the user!).
- `src/app/[locale]/checkout/page.tsx` & `src/app/[locale]/checkout/success/page.tsx`: remove `CAMPO LIGA · ...` eyebrows.
- `src/app/[locale]/track/page.tsx`: remove `CAMPO LIGA · CL-YYYY-XXXX` eyebrow; keep seeded `CL-2026-4821` quick-test button intact for E2E test compatibility.
- `src/app/[locale]/account/page.tsx`: remove `CAMPO LIGA · ...` eyebrow; change greeting headline if needed to clean title (`حسابي` / `Hesabım` with user's name quietly beside it, per `rtl.md` / `signs.md`).
- `src/app/[locale]/admin/page.tsx`: remove `.eyebrow` above heading.
- `src/components/auth/auth-form.tsx`: remove `.eyebrow`, remove `CAMPO LIGA · CAMPO LIGA` repetition, remove `Zap` icon bullet, keep demo customer/admin login buttons intact for E2E tests and `demoMode` gating.
- `src/app/[locale]/error.tsx`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/design-system/page.tsx`: remove all `.eyebrow`, `.hairline-grid`, and em-dashes.

---

## 4. Verification & Quality Gates (Mandatory Before Finishing)

After implementation, the executor MUST run and verify ALL of the following and report exact results:

1. **Static & Build Checks:**
   - `pnpm typecheck` (Exit 0)
   - `pnpm lint` (Exit 0)
   - `pnpm test` (All Vitest unit/integration tests pass)
   - `pnpm build` (Clean Next.js production build; zero `demo1234` in `.next/static`)
2. **SOP & Anti-Slop Checks:**
   - `node C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\web-engineering-system\scripts\check-assets-content.mjs --stage full` (PASS — 100% `ar.json`/`tr.json` key parity & all asset paths exist)
   - `node C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\web-engineering-system\scripts\check-antislop-static.mjs` (PASS)
   - `node C:\Users\mrm07\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\config\skills\web-engineering-system\scripts\check-env-security.mjs` (PASS)
   - Grep check confirming **0** `.eyebrow` usages, **0** `Sparkles` icons, **0** `hairline-grid`, **0** `public/jerseys/*.svg`, and **0** em-dashes (`—`) in `messages/ar.json` and `messages/tr.json`.
3. **End-to-End Tests:**
   - `pnpm test:e2e` (All 5 Playwright E2E tests pass: AR/TR switching, shop→product→cart 60 TRY vs Free + login cart preservation, unauth redirects, `/ar/track` `CL-2026-4821`, and concurrent 409 last-item race).
4. **Visual Inspection (Mandatory per `charles-unslop` & `charles-polish`):**
   - Start production server (`pnpm start -p 3106`) and capture full-page & viewport Playwright screenshots into `.sop/evidence/redesign/` for:
     - `/ar` (1440×900 & 390×844)
     - `/tr` (1440×900 & 390×844)
     - `/ar/shop` (1440×900)
     - `/ar/product/real-madrid-home` (1440×900)
     - `/ar/cart` (1440×900 with item showing the contextual `1,000 TRY` free-shipping progress bar)
   - Inspect every screenshot directly and verify:
     - Zero eyebrow labels above headings
     - Zero excessive dashes (`—`, `–`)
     - Zero requirement-as-feature sections on homepage
     - Real photorealistic studio jerseys with authentic club crests on chests
     - Real full-color club crests on all 10 club cards (no colored monogram boxes)
     - Zero RTL clipping, zero horizontal overflow, crisp Arabic & Turkish typography, zero console errors.
