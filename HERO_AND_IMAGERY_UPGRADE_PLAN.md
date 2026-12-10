# CAMPO LIGA — Hero Section & Photography Quality Upgrade Plan

> **Author / Primary Architect & Auditor:** Gemini 4 Neon  
> **Executive Implementation Agent:** Gemini 4 Hydrogen  
> **Trigger:** Direct visual review of production screenshots identifying (1) jagged white cutout fringes & low visual sharpness on dark campaign tiles and studio images, and (2) an underwhelming Hero layout with an empty dead black void between a small floating cutout jersey and the text column.

---

## 1. Root-Cause Diagnosis

1. **Programmatic Cutouts on Dark Backgrounds Destroy Edge Quality (Image 1):**
   - `scripts/build-campaign-banners.mjs` previously extracted light-studio jerseys (`#F5F5F5`) using a binary RGB flood-fill threshold (`dr <= 11...`) and pasted them onto dark `#111111` stages.
   - Anti-aliased collar, sleeve cuff, and armpit boundary pixels natively blended into light `#F5F5F5` studio lighting inevitably produce **visible white jagged pixel fringes** when placed over black.
   - **Rule:** **ZERO programmatic cutouts onto black anywhere in the repository.** Studio jerseys photographed on light studio grey MUST live strictly on native `#F5F5F5` light surfaces!

2. **Image Softness & Shadow-Edge Speckles (`build-studio-jerseys.mjs` + `next.config.ts`):**
   - `build-studio-jerseys.mjs` encoded at `900×1200` with WebP `quality: 86` (default 4:2:0 chroma subsampling, which visibly softens red/orange/navy trims and embroidered crests) and used a hard perimeter flood-fill that created slight speckled edges around the soft bottom floor shadow oval.
   - Next.js `<Image>` defaulted to `quality={75}`, further softening fabric weave and club crests at render time.

3. **Hero Layout Had a Giant Empty Dead Black Void & Disembodied Cutout Box (Image 2):**
   - Placing a small floating cutout shirt on the far end and typography on the far start left ~35% empty flat black void in the center of the viewport, plus a slightly lighter rectangular box visible around the shirt.
   - A flagship LaLiga football jersey store should open with **genuine stadium matchday atmosphere** and **tight, high-impact architectural framing** with zero dead space and zero cutout artifacts.

---

## 2. Step-by-Step Implementation Specification (For Gemini 4 Hydrogen)

### Step A — Upgrade All 22 Native Studio Product Jerseys (`scripts/build-studio-jerseys.mjs`)
1. **Smooth Continuous Color-Temperature Neutralization (NO Hard Threshold Clipping):**
   - Replace hard-edge shadow clipping in `neutralizeStudioBackdrop()` with a continuous smooth warm-cast neutralization on edge-connected neutral pixels (`chroma <= 18`): smoothly map the warm studio tone `(backdropR, backdropG, backdropB)` to exact neutral `#F5F5F5` (`245, 245, 245`) while preserving natural smooth luminosity gradients in the soft floor shadow oval (zero speckled halos around the shadow, zero washed-out white shirts).
2. **True High-Definition Studio Output (`1200×1600`, WebP `q=93`, 4:4:4 Chroma):**
   - Resize source renders cleanly to **`1200×1600`** (`3:4`) using `kernel: sharp.kernel.lanczos3`.
   - Apply calibrated micro-texture sharpening (`sharpen({ sigma: 0.7, m1: 0.9, m2: 1.6 })`) so jersey knit texture and collar stitching look razor-sharp.
   - Composite authentic full-color club crests from `public/clubs/*.png` scaled proportionally to `1200×1600` with a soft organic fabric contact shadow.
   - Encode with `webp({ quality: 93, smartSubsample: false, effort: 6 })` (4:4:4 full chroma sharpness — zero red/orange edge blur!).
3. Run `node scripts/build-studio-jerseys.mjs` to regenerate all 22 `public/jerseys/*.webp`.

### Step B — Rebuild Campaign Visuals with ZERO Cutouts (`scripts/build-campaign-banners.mjs`)
Completely remove the old alpha-extraction / black-paste cutout pipeline and replace it with **100% native, zero-cutout photography**:

1. **`public/campaigns/hero-stadium.webp` (`1920×1080`, WebP `q=92`, `smartSubsample: false`):**
   - Source: Verified high-resolution real night Santiago Bernabéu match photograph staged at `.sop/editorial-campaigns/hero-stadium-source.jpg` (`1920×1280`).
   - Crop cleanly to `1920×1080` aligned **top-center** (`top: 0`, trimming off the bottom 15% railing & spectator heads completely!) so the frame shows **pure packed illuminated stadium tiers, dramatic floodlights, and glowing green night pitch**.
   - Apply subtle architectural editorial grading (slight desaturation `saturation: 0.78`, `brightness: 0.72`, mild contrast boost) so white typography & the crisp `#F5F5F5` studio jersey gallery pop with dramatic contrast while keeping authentic stadium electricity!
2. **Band 2 — 2-Up Native Macro Editorial Studio Tiles (`1200×1500`, WebP `q=93`, `smartSubsample: false`):**
   - **`public/campaigns/campaign-player.webp`:** Built directly from our freshly generated `public/jerseys/real-madrid-away.webp` (`1200×1600`) with a **bold, editorial macro crop** centered high on the black-trimmed collar, woven terracotta micro-mesh fabric, and authentic crest on **its native `#F5F5F5` studio surface** (zoom ~1.22×, shifted slightly upward so the bottom 26% has calm neutral `#F5F5F5` breathing room for dark typography & black pill CTA). **ZERO cutout. ZERO white fringe.**
   - **`public/campaigns/campaign-fan.webp`:** Built directly from `public/jerseys/real-betis-home.webp` (`1200×1600`) with matching bold macro editorial crop on **its native `#F5F5F5` studio surface** — crisp emerald-and-white stripes, woven texture, real crest, zero cutout, zero fringe!
3. **Band 5 — 3-Up Native Studio Collection Tiles (`1080×1350`, WebP `q=93`, `smartSubsample: false`):**
   - **`public/campaigns/campaign-men.webp`:** Native `#F5F5F5` full-bleed studio framing of `public/jerseys/real-madrid-home.webp` (shifted slightly upward for bottom pill CTA clearance).
   - **`public/campaigns/campaign-women.webp`:** Native `#F5F5F5` full-bleed studio framing of `public/jerseys/barcelona-home.webp`.
   - **`public/campaigns/campaign-kids.webp`:** Native `#F5F5F5` full-bleed studio framing of `public/jerseys/atletico-madrid-home.webp`.
   - Remove unused obsolete `public/campaigns/hero-main.webp` if superseded by `hero-stadium.webp`.
4. Run `node scripts/build-campaign-banners.mjs` and inspect every generated WebP.

### Step C — Enable Crisp High-Quality Next.js Image Delivery (`next.config.ts` & `<Image>` Components)
1. In `next.config.ts`, add `qualities: [75, 90, 95]` inside `images: { ... }` (keeping `formats: ["image/avif", "image/webp"]` and all security headers untouched).
2. In `src/components/jersey-image.tsx`, pass `quality={90}` to `<Image>` so every product card, PDP hero, and gallery thumbnail renders at full sharp detail instead of Next.js's soft default `q=75`.
3. Pass `quality={90}` on campaign `<Image>` components in `HeroKitShowcase` and `src/app/[locale]/page.tsx`.

### Step D — Redesign Hero Section & 2-Up / 3-Up Bands (`hero-kit-showcase.tsx`, `src/app/[locale]/page.tsx`)

#### 1. Flagship Stadium-Backdrop + Native Studio Gallery Hero (`src/components/home/hero-kit-showcase.tsx`)
Replace the old empty-black-void hero with a **high-impact, zero-dead-space flagship Hero**:
- **Full-Bleed Stadium Atmosphere (`relative overflow-hidden rounded-none bg-ink text-white`):**
  - Edge-to-edge `<Image src="/campaigns/hero-stadium.webp" fill priority quality={90} sizes="100vw" className="object-cover object-top" />` showing the glowing night Santiago Bernabéu tiers and floodlit pitch!
  - Multi-stop cinematic directional scrim (`bg-gradient-to-t from-ink/95 via-ink/65 to-ink/45`) ensuring guaranteed WCAG AA+ contrast for all white text in both Arabic RTL and Turkish LTR.
- **Tight, Balanced 12-Column Editorial Grid (`relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-8 px-4 py-12 sm:px-6 lg:min-h-[78vh] lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-16`):**
  - **Start Column (`lg:col-span-7`):**
    - Monumental `.display-campaign` `<h1>` (`ارتدِ الليغا` / `LİGAYI GİY`)
    - Tight, sharp 1-line/2-line subtitle (`text-base sm:text-lg text-white/85 max-w-xl`)
    - Primary crisp `#FFFFFF` pill CTA (`variant="onImage"`, `size="lg"` → `/${locale}/shop`) + secondary crisp frosted glass pill (`border border-white/40 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20` → `/${locale}/product/${current.productSlug}`)
    - Quiet interactive 4-club crest switcher (`rounded-full` pills with authentic `24px` `<ClubCrest />` + club name) right beneath the actions.
  - **End Column (`lg:col-span-5 flex justify-center lg:justify-end`):**
    - **Architectural Native Studio Showcase Frame (`w-full max-w-[430px] rounded-none bg-stage`):**
      - Top photographic stage (`relative aspect-[4/5] w-full overflow-hidden bg-stage`): cross-fades cleanly between the 4 clubs' **native `#F5F5F5` studio jerseys** (`item.image` = `/jerseys/real-madrid-home.webp`, `/jerseys/barcelona-home.webp`, `/jerseys/atletico-madrid-home.webp`, `/jerseys/real-betis-home.webp`, `quality={90}`) — **ZERO cutout, ZERO white fringe, razor-sharp crisp fabric!**
      - Attached bottom architectural spec bar (`bg-canvas text-ink px-5 py-4 border-t border-hairline-soft flex items-center justify-between gap-3`): authentic `32px` `<ClubCrest />` + club name & kit label + crisp tabular Fan/Player starting price + subtle arrow/link to PDP (`/${locale}/product/${current.productSlug}`).
    - Visually: the bright `#F5F5F5` / `#FFFFFF` gallery card creates bold architectural tension against the floodlit dark Bernabéu night backdrop — **ZERO dead black gap, ZERO floating cutout box, 100% flagship editorial energy!**

#### 2. Band 2 (2-Up Player vs Fan) & Band 5 (3-Up Men / Women / Kids) (`src/app/[locale]/page.tsx`)
Because `campaign-player.webp`, `campaign-fan.webp`, `campaign-men.webp`, `campaign-women.webp`, and `campaign-kids.webp` are now **pure, razor-sharp native `#F5F5F5` studio photography (zero cutout!)**:
- **Band 2 (`2-Up` Editorial Tiles):**
  - Container: `group relative aspect-[4/5] overflow-hidden rounded-none bg-stage`
  - Image: `<Image src={tile.image} alt={tile.title} fill quality={90} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none" />`
  - Bottom readability fade on native light studio: `bg-gradient-to-t from-stage via-stage/85 to-transparent` (seamless, soft, zero harsh box!)
  - Editorial lockup: crisp `#111111` `text-h2 font-medium text-ink` title + `text-sm text-charcoal` 1-line fabric spec + bold `#111111` primary pill CTA (`buttonStyles({ variant: "primary", size: "md" })`)!
- **Band 5 (`3-Up` Audience Tiles — Men / Women / Kids):**
  - Container: `group relative block aspect-[4/5] overflow-hidden rounded-none bg-stage`
  - Image: `<Image src={tile.image} alt={label} fill quality={90} sizes="(max-width: 768px) 100vw, 33vw" className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none" />`
  - Bottom-start anchor: subtle bottom light fade (`from-stage/90 via-transparent to-transparent`) + **ONLY** a crisp `#111111` primary pill button (`buttonStyles({ variant: "primary", size: "md" })`: `رجالي` / `نسائي` / `أطفال` or `Erkek` / `Kadın` / `Çocuk`)!

---

## 3. Hard Constraints & Mandatory Verification

- **ZERO inline hex colors** in `.tsx` (`check-antislop-static.mjs` MUST stay 0 failures).
- **ZERO physical LTR classes** (`ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`).
- **ZERO `rounded-lg/xl/2xl/3xl` or `shadow-card/lift`** anywhere in `src/**/*.tsx`.
- **ZERO programmatic black cutouts** anywhere in `scripts/` or `public/campaigns/`.
- **Verification before handback (DO NOT run `git commit` or `vercel`):**
  1. Inspect dimensions & file sizes of regenerated `public/jerseys/*.webp` (`1200×1600`) and `public/campaigns/*.webp`.
  2. `pnpm typecheck` → Exit `0`
  3. `pnpm lint` → Exit `0`
  4. `pnpm test` → `69/69 PASS`
  5. `pnpm build` → Exit `0`
  6. `pnpm test:e2e` → `5/5 PASS`
  7. `check-antislop-static.mjs` & `check-assets-content.mjs --stage full` → `0` failures.
- **Independent Audit by Gemini 4 Neon:** After execution, Gemini 4 Neon will inspect zoomed crops of the regenerated jersey & campaign images + full Playwright screenshots of `/ar` and `/tr` (desktop & mobile) before committing and deploying to Vercel Production.
