# CAMPO LIGA — Design System (`DESIGN.md`)

> **Methodology:** `VoltAgent/awesome-design-md` (`design-md/nike/DESIGN.md` adapted for bilingual Arabic RTL `/ar` & Turkish LTR `/tr` LaLiga kit commerce)  
> **Core Principle:** *"Photography speaks, the chrome doesn't."*

---

## 1. Visual Theme & Atmosphere

CAMPO LIGA is a gallery-quiet, high-contrast football kit flagship built on an unambiguous architectural rule: **the chrome is ~95% monochrome, and color lives strictly inside the jersey photography, authentic club crests, and semantic signals.**

- **Gallery Stage & Crisp Canvas:** Pages sit on pure gallery white (`#FFFFFF`) paired with soft neutral studio grey (`#F5F5F5`) for seamless ghost-mannequin jersey photography.
- **Extreme Scale Contrast:** Towering full-bleed dark editorial campaign billboards (`#111111` stage with condensed display typography up to `96px`) drop cleanly into razor-sharp, borderless catalog grids (`16px` UI copy, `14px` metadata).
- **Strict Two-Shape Geometry:** Containers, cards, studio image stages, inputs, alerts, and skeletons have **`0px` border radius (`rounded-none`)** and **zero drop shadows**. Interactive buttons, pill CTAs, badges, filter chips, and circular icon buttons are **pure pills (`9999px` / `rounded-full`)**.
- **Flat Architectural Depth:** Hierarchy comes from spatial whitespace, `1px` `#CACACB` / `#E5E5E5` hairline rules, and photographic contrast—never from decorative gradients, warm beige card boxes, or multi-layer elevation shadows.

---

## 2. Color Palette & Roles

All colors are defined once as CSS custom properties and Tailwind v4 `@theme inline` tokens in `src/app/globals.css`. Raw inline hex values (`bg-[#...]`, `style={{ color: '#...' }}`) are forbidden in `.tsx`/`.jsx` files.

| Role | Hex | CSS Variable | Tailwind Class(es) | Usage |
|---|---|---|---|---|
| **Canvas** | `#FFFFFF` | `--bg-canvas` / `--bg-surface` | `bg-canvas`, `bg-surface`, `text-canvas` | Primary page background, on-image pill CTAs, inverse ink on dark campaign stages |
| **Soft Cloud (Stage)** | `#F5F5F5` | `--bg-stage` / `--accent-soft` | `bg-stage`, `bg-soft-cloud`, `bg-accent-soft` | Seamless studio jersey photo stage, secondary pill CTA, utility bar, search pill |
| **Ink (Jet Black)** | `#111111` | `--ink-primary` / `--surface-dark` / `--accent-primary` | `text-ink`, `bg-ink`, `bg-dark`, `bg-accent`, `border-ink` | Primary CTA pill, active filter chip, headlines, nav links, active 2px underline, prices |
| **Charcoal** | `#39393B` | `--ink-charcoal` / `--accent-hover` | `text-charcoal`, `bg-charcoal`, `bg-accent-hover` | Softened body copy and primary pill hover state |
| **Mute** | `#707072` | `--ink-muted` | `text-muted` | Product subtitles (club/kit/category), footer links, secondary metadata (`>= 4.5:1` on `#FFFFFF`) |
| **Stone** | `#9E9EA0` | `--ink-stone` | `text-stone` | Secondary metadata and muted captions on dark `#111111` campaign surfaces |
| **Hairline** | `#CACACB` | `--hairline` / `--border-subtle` | `border-line`, `border-hairline` | `1px` dividers between filter groups, PDP disclosure rows, form inputs, footer top hairline |
| **Hairline Soft** | `#E5E5E5` | `--hairline-soft` | `border-hairline-soft`, `bg-hairline-soft` | `1px` inset bottom hairline under sticky nav, PLP sub-nav, progress track, item dividers |
| **Sale / Alert** | `#D30005` | `--brand-accent` / `--status-error` | `text-sale`, `bg-sale`, `text-error`, `bg-error` | Semantic crimson ONLY for low-stock urgency, form/validation errors, or price highlights (never decorative chrome) |
| **Success** | `#007D48` | `--status-success` | `text-success`, `bg-success` | In-stock confirmation, free-shipping unlocked indicator |

*Status support tokens:* `--status-warning: #B45309` (`text-warning`, `bg-warning`) and `--status-info: #1D4ED8` (`text-info`, `bg-info`) for operational alerts and admin badges.

---

## 3. Typography Rules

Typography pairs extreme editorial impact in hero billboards with disciplined, legible retail clarity in catalogs and checkout flows.

### Font Families
- **Campaign Display (LTR / Turkish):** `Bebas Neue` (`@fontsource/bebas-neue` weight `400`, `--font-stack-campaign`). Used strictly for full-bleed campaign lockups (`.display-campaign`).
- **Arabic RTL Display & UI:** `IBM Plex Sans Arabic` (`@fontsource/ibm-plex-sans-arabic` weights `400`, `500`, `600`, `700`, `--font-stack-ar`). Default document font for `/ar`.
- **Latin LTR UI:** `Inter` (`@fontsource/inter` weights `400`, `500`, `600`, `700`, `--font-stack-latin`). Applied via `html[lang="tr"]` for `/tr`.
- **Technical Codes Only:** `JetBrains Mono` (`@fontsource/jetbrains-mono` weights `400`, `500`, `600`, `--font-stack-mono`). Restricted strictly to SKUs, prices where tabular alignment is explicit, and `CL-YYYY-XXXX` order tracking codes.

### Scale & Hierarchy
| Token / Class | LTR Spec | Arabic RTL Spec | Usage |
|---|---|---|---|
| `.display-campaign` | `Bebas Neue`, `clamp(3.25rem, 7vw, 6rem)` (`52px–96px`), weight `400`, `line-height: 0.9`, `uppercase`, `letter-spacing: -0.005em` | `IBM Plex Sans Arabic`, `clamp(2.75rem, 6vw, 4.75rem)`, weight `700`, `line-height: 1.15`, `text-transform: none`, `letter-spacing: 0 !important` | Full-bleed campaign hero titles ONLY |
| `--text-h1` (`heading-xl`) | `clamp(2rem, 3.5vw, 2.75rem)`, weight `600`, `line-height: 1.12`, `letter-spacing: -0.02em` | Weight `700`, `line-height: 1.28`, `letter-spacing: 0 !important` | Page titles (PLP, PDP, Cart, Checkout) |
| `--text-h2` (`heading-lg`) | `clamp(1.5rem, 2.5vw, 2rem)`, weight `500`, `line-height: 1.2`, `letter-spacing: -0.015em` | Weight `700`, `line-height: 1.32`, `letter-spacing: 0 !important` | Band headings ("Featured Kits", "Shop by Club") |
| `--text-h3` | `clamp(1.125rem, 1.5vw, 1.375rem)`, weight `600`, `line-height: 1.3` | Weight `700`, `line-height: 1.38`, `letter-spacing: 0 !important` | Subsections, panel titles |
| Body / UI (`body-strong` / `body-md`) | `16px` (`500` nav/product titles/buttons, `400` descriptions), `line-height: 1.5` | `16px`, `line-height: 1.65` | Navigation, product cards, checkout copy |
| Caption (`caption-md`) | `14px`, weight `500` | `14px`, `line-height: 1.55` | Club/kit subtitles, footer links, helper hints |
| `.tracking-code` | `JetBrains Mono`, `tabular-nums`, `letter-spacing: 0.06em` | Same (never Arabic) | `CL-YYYY-XXXX` & SKU identifiers |

---

## 4. Component Stylings

### Buttons & Controls (`rounded-full`)
- **Primary Pill (`variant="primary"` / `variant="dark"`):** `h-12` (`48px`), `px-6`, `bg-ink text-white hover:bg-charcoal`, `rounded-full`.
- **Secondary Pill (`variant="secondary"`):** `h-12` (`48px`), `px-6`, `bg-stage text-ink hover:bg-hairline-soft`, `rounded-full`.
- **Outline Pill (`variant="outline"`):** `h-12` (`48px`), `px-6`, `border border-line bg-canvas text-ink hover:border-ink`, `rounded-full`.
- **On-Image Pill (`variant="onImage"`):** `h-12` (`48px`), `px-6`, `bg-canvas text-ink hover:bg-stage`, `rounded-full`. Used on dark `#111111` editorial campaign tiles.
- **Ghost (`variant="ghost"`):** `bg-transparent text-ink hover:bg-stage`, `rounded-full`.
- **Danger (`variant="danger"`):** `bg-sale text-white hover:opacity-90`, `rounded-full`.
- **Tactile Press Signature (`.press-tactile`):** `active:scale-[0.96] active:opacity-80` in `150ms ease`, disabled cleanly via `motion-reduce:active:scale-100`.
- **Header Search Pill:** `h-10` (`40px`), `bg-stage`, `rounded-[24px]`, crisp `2px solid #111111` focus ring.
- **Circular Icon Buttons:** `size-10` (`40px`), `rounded-full`, `bg-stage` or `bg-canvas` (rail paddles, header bag button).

### Product & Catalog Primitives (`rounded-none`)
- **Studio Image Stage (`.studio-frame`):** `bg-stage` (`#F5F5F5`), `rounded-none`, **zero** outline, border, or shadow. All 22 studio jersey `.webp` backdrops match `#F5F5F5` seamlessly.
- **Swatch Dots:** `12px` (`size-3`) circular kit dots with an active concentric `2px #111111` outer ring separated by a `2px` `#FFFFFF` gap (`ring-2 ring-ink ring-offset-2 ring-offset-canvas`).
- **Disclosure Rows (`pdp-disclosure-row`):** Stacked rows separated by `1px` `border-line` (`#CACACB`), `py-6`, `text-base font-medium text-ink`.
- **Form Inputs (`Field`, `Input`, `Select`, `Textarea`):** `rounded-none`, `bg-canvas`, `border border-line`, `focus:border-ink focus:ring-1 focus:ring-ink`, `14px` labels.
- **Alerts, Empty States & Skeletons:** `rounded-none`, flat `bg-stage` or `bg-canvas`, `1px` `border-line`, zero drop shadows.
- **Progress Bar:** `h-0.5` (`2px`), `rounded-none`, `bg-hairline-soft` track, `bg-ink` (or `bg-success` when 100%) fill.

---

## 5. Layout Principles

- **Base Spacing Grid:** `8px` scale (`2 / 4 / 8 / 12 / 18 / 24 / 30 / 48px`).
- **Section Rhythm:** `48px` vertical cadence on desktop (`32px` tablet, `24px` mobile).
- **Container Max Width:** `1440px` (`max-w-[1440px]`) with responsive horizontal padding (`px-4 sm:px-6 lg:px-10`).
- **PLP Product Grid:** `3-up` on desktop (`4-up` when filter rail is collapsed), `2-up` on tablet (`<=1023px`), `1-up` on mobile (`<=599px`) with tight `12px` horizontal gutters (`gap-x-3 gap-y-10`).
- **Unified Single-Row Header:** `64px` (`h-16`) `#FFFFFF` sticky navigation bar with `.nav-inset-hairline` (`box-shadow: inset 0 -1px 0 var(--hairline-soft)`), combining brand mark, centered category nav, inline search pill, quiet utility links (`Track Order`, locale switch, `Account`), and circular bag icon with zero extra top strip.

---

## 6. Depth & Elevation

CAMPO LIGA uses **flat architectural depth**:
- **Zero drop shadows (`0px`)** on cards, product stages, tiles, alerts, and navigation bars (`--shadow-card: none`, `--shadow-lift: none`).
- **Hairline Separation:** Depth and boundaries are expressed via `#FFFFFF` vs `#F5F5F5` surface contrast and `1px` `#CACACB` / `#E5E5E5` hairlines.
- **Editorial Scrims Only on Photography:** Dark campaign banners may use subtle directional `#111111` scrims solely behind white lockup text to guarantee WCAG AA contrast.

---

## 7. Do's, Don'ts & Bilingual RTL/LTR Discipline

### Do
- **DO** use CSS logical properties exclusively in `.tsx` files: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `rounded-s`, `rounded-e`, `border-s`, `border-e`.
- **DO** preserve `letter-spacing: 0 !important` on all Arabic (`html[dir="rtl"]`) headings, display text, and `.tracking-tight*` classes so connected Arabic glyphs never break.
- **DO** let authentic full-color club crests (`public/clubs/*.png`) and studio jersey photography (`public/jerseys/*.webp`) carry the brand's color energy.
- **DO** keep buttons pill-shaped (`rounded-full`) and containers razor-sharp (`rounded-none`).

### Don't
- **DON'T** introduce inline hex values (`bg-[#...]`, `text-[#...]`, `style={{ ... #... }}`) in components.
- **DON'T** use physical directional classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `rounded-l`, `rounded-r`, `border-l`, `border-r`) — except symmetric `left-1/2` / `right-1/2`.
- **DON'T** use `.eyebrow` uppercase kickers, `.hairline-grid` decorative wrappers, rounded card shells (`rounded-xl`, `rounded-2xl`), or multi-layer box shadows.
- **DON'T** apply `text-transform: uppercase` or negative letter-spacing to Arabic text.
