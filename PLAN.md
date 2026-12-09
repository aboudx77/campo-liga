# PLAN.md — متجر **CAMPO LIGA (كامبو ليغا)** لتيشرتات الدوري الإسباني

> **منهجية التنفيذ المعتمدة:** **Web Engineering & Design System (`web-engineering-system` — State-Machine SOP)**
> **وضع التشغيل (Operating Mode):** **`showcase`** (مشروع معرض أعمال Flagship يعمل فوراً بدون تعقيد، مبني بطبقة **Plug-and-Play Service Adapters** نظيفة وجاهزة للترقية الفورية إلى `production` عبر مسار `upgrade-to-production` دون إعادة بناء أي شاشة).
> **مدير الحزم الإلزامي:** **`pnpm`**
> **دليل حالة النظام:** `.sop/` (`.sop/PROJECT_SPEC.md` و `.sop/GATE_STATE.json` متعقّبة في Git، و `.sop/evidence/` مستبعدة في `.gitignore`).

---

## 1. حوكمة التنفيذ وقواعد الـ SOP الإلزامية

1. **معمارية اللغة الهجينة (Hybrid Language Architecture):**
   - **التنفيذ الداخلي (English):** ملفات الحالة `.sop/PROJECT_SPEC.md` و `.sop/GATE_STATE.json`، التعليقات البرمجية، رسائل Git، ومخرجات التشخيص باللغة الإنجليزية التقنية الدقيقة.
   - **الحوكمة والتقارير للمستخدم (Arabic):** جميع أسئلة الاستكشاف، **تقارير إغلاق كل مرحلة**، و**تقارير تحليل الأخطاء** باللغة العربية الدقيقة والشاملة.
2. **قفل البوابة المزدوج والتوقف الإلزامي (Dual-Key Gate Lock & Mandatory Full Stop):**
   - لا تُغلق أي مرحلة (`00` ← `08`) ولا يُنتقل للتالية إلا بتحقق **مفتاحين معاً**:
     - **المفتاح 1 (تحقق آلي `PASS`):** نجاح سكربت البوابة بـ `Exit Code 0` وتسجيله عبر `gate-manager.mjs pass <phase>`.
     - **المفتاح 2 (موافقة صريحة من المستخدم):** توقف كامل بعد كل مرحلة وتقديم **تقرير توقف عربي من 5 بنود إلزامية** (ملخص الأعمال، المخرجات الحرفية والقياسات، القرارات المعمارية، قائمة الملفات، المخاطر والمتطلبات)، ثم تنفيذ `gate-manager.mjs approve <phase> --commit` لإنشاء كوميت بوابة رسمي `gate(<phase-id>): <phase-slug> verified & approved`.
3. **بروتوكول الأخطاء التحليلي (Zero Blind Bypass):**
   - عند أي فشل في البناء أو الأنواع أو الاختبارات أو الأمان: **توقف فوري** بدون أي تجاوز صامت أو إضعاف للاختبارات، وتقديم **تقرير فشل عربي** (العرض الدقيق + السبب الجذري + خياران على الأقل للمعالجة مع الحل الموصى به).
4. **الكشف التدريجي للمراحل والمهارات (Progressive Disclosure & `ALLOWED_SKILLS`):**
   - قراءة ملف المرحلة النشطة فقط حسب `.sop/GATE_STATE.json`، وتفعيل مهارات `ALLOWED_SKILLS` المحددة لها حصراً، وتنفيذ مرحلتي `06` و `07` **بشكل تسلسلي صارم** (لا تنفيذ متوازي لمهارات التدقيق المتعارضة).

---

## 2. ملخص القرارات المعتمدة للمنتج (Product & Design Spec)

| المحور | القرار المعتمد |
| :--- | :--- |
| **العلامة والشعار** | **CAMPO LIGA** (بالعربية: **كامبو ليغا**) — شعار درع هندسي متجهي (`SVG Crest`) + `Wordmark` عربي ولاتيني + نسخ فاتح/داكن/أحادي + `favicon.svg` + `og-image`. |
| **نظام الألوان (60/30/10)** | **الاتجاه #1 — Bernabéu Editorial** (مُعاين في [color-directions.html](docs/color-directions.html)): **60%** طباشيري دافئ `#F7F6F2`، **30%** أسود فحمي `#111318`، **10%** مرجاني لا ليغا `#E62E25` (تباين WCAG AA `4.6:1` مع الأبيض). |
| **الخطوط واللغات** | العربية افتراضياً (`/ar` — `RTL`) بخط `IBM Plex Sans Arabic` + زر تبديل فوري للتركية (`/tr` — `LTR`) بخط `Plus Jakarta Sans` + `JetBrains Mono` لأكواد التتبع، مع `tabular-nums` للأسعار. |
| **الكتالوج والتصنيفات** | 8–10 أندية رئيسية في الدوري الإسباني (أطقم أساسي/احتياطي/ثالث) × 3 فئات (**رجالي / نسائي / أطفال**) × نسختين (**نسخة المشجعين / نسخة اللاعبين**). **بدون تخصيص اسم أو رقم**. |
| **المقاسات** | الرجالي والنسائي: `S, M, L, XL, XXL` — الأطفال: `6-7Y, 8-9Y, 10-11Y, 12-13Y`. |
| **التسعير والشحن والضريبة** | الأسعار شاملة الضريبة (KDV) ومخزنة بالـ **قروش (`kuruş`)**: نسخة المشجعين `750–890 TRY`، نسخة اللاعبين `1,150–1,350 TRY`. الشحن داخل تركيا: **مجاني للطلبات `>= 1,000 TRY`** و **`60 TRY` للأقل**. |
| **إبراز Fan vs Player** | تعرض بطاقة المنتج «يبدأ من 790 ₺» + شارة توفر النسختين، وتعرض صفحة المنتج وسم **«شحن مجاني مشمول»** على خيار نسخة اللاعبين لتشجيع الترقية لتجاوز `1,000 TRY`. |
| **البيانات والمصادقة (Showcase Plug-and-Play)** | معمارية **Service Adapters (`src/services/`)** مفصولة بالكامل: تعمل فوراً في وضع **`showcase`** عبر محرك بيانات محلي كامل (مع تسجيل دخول + Demo Quick Login عميل/مدير + دمج سلة الزائر `localStorage` + حجز مخزون ذري)، مع محوّل **Drop-in Supabase + Stripe Test Mode** + ملفات SQL Migrations جاهزة للتشغيل الفوري أو الترقية عبر `upgrade-to-production`. |
| **حماية التزامن والمخزون** | View/دالة `get_available_stock` الحية + حجز مؤقت ذري لمدة **30 دقيقة** متطابق مع Stripe `expires_at` + قفل `FOR UPDATE` مرتب لمنع Deadlocks + رفض `409 Conflict` للعميل الثاني على آخر قطعة + `Idempotency-Key` + مؤقت عد تنازلي في صفحة الدفع + تحرير فوري عند الإلغاء. |
| **التتبع والإلغاء الذاتي** | رمز تتبع موحّد **`CL-YYYY-XXXX`** (مثل `CL-2026-4821`) + صفحة تتبع عامة `/[locale]/track` بـ 5 مراحل وموقع الشحنة الجغرافي + لوحة `/admin` لمتابعة المخزون والطلبات وتحديث الموقع لحظياً + **زر إلغاء الطلب من العميل قبل مرحلة `packed`** مع إرجاع المخزون تلقائياً. |
| **الصور والصفحات القانونية** | صور استوديو متناسقة في `public/jerseys/` + مكون **`JerseyImage`** مع **Fallback SVG بألوان النادي وشعاره** لمنع أي صورة مكسورة + صفحتا `/[locale]/policies/shipping` و `/[locale]/policies/terms` في الفوتر. |
| **خارج النطاق (v1)** | طباعة الاسم/الرقم، التقييمات والمراجعات، كوبونات الخصم، وإرسال رسائل SMTP فعلية. |

---

## 3. نظام التصميم 60 / 30 / 10 (Bernabéu Editorial Tokens)

| النسبة | الدور | Token CSS | القيمة (Hex) | الاستخدام |
| :---: | :--- | :--- | :--- | :--- |
| **60%** | الخلفية السائدة | `--bg-canvas` | `#F7F6F2` | خلفية الصفحات الرئيسية (طباشيري دافئ يبرز الأبيض والملوّن) |
| **60%** | سطح البطاقات | `--bg-surface` | `#FFFFFF` | البطاقات، النماذج، السلة، لوحة التحكم |
| **60%** | مسرح عرض التيشرت | `--bg-stage` | `#EFEDE6` | الخلفية خلف صورة التيشرت لفصل التيشرتات البيضاء |
| **60%** | الحدود الفاصلة | `--border-subtle` | `#E4E1D8` | الفواصل الدقيقة وحدود البطاقات |
| **30%** | الهيكل والنص الأساسي | `--ink-primary` | `#111318` | العناوين، النصوص، الهيدر/الفوتر الداكن |
| **30%** | سطح داكن ثانوي | `--surface-dark` | `#1E222B` | قسم مقارنة نسخة اللاعبين vs المشجعين |
| **30%** | النص الثانوي | `--ink-muted` | `#5B616E` | الأوصاف والتواريخ والمسميات الفرعية (`>= 5.8:1`) |
| **10%** | **اللون اللافت (Accent)** | `--accent-primary` | `#E62E25` | أزرار CTA، شريط الشحن المجاني، نقاط التتبع النشطة (`4.6:1` WCAG AA) |
| **10%** | حالة التحويم | `--accent-hover` | `#C9231B` | `:hover` و `:active` للأزرار الرئيسية |
| **10%** | سطح Accent ناعم | `--accent-soft` | `#FFF0EF` | شارات التمييز وشريط التقدم النشط |
| — | حالات دلالية | `--status-success / warn / error / info` | `#15803D` / `#B45309` / `#B91C1C` / `#1D4ED8` | حالات المخزون ومراحل الشحن |

---

## 4. المعمارية المفصولة (Plug-and-Play `showcase` Architecture)

لتحقيق معايير وضع **`showcase`** في `web-engineering-system` دون التضحية بقوة المعمارية الحقيقية لمتجر إلكتروني متكامل:

```text
UI Pages & Route Handlers (Next.js App Router)
        │  تعتمد حصراً على عقود TypeScript نقية
        ▼
┌────────────────────────────────────────────────────────┐
│         Service Adapter Layer (src/services/)          │
│  • CatalogService      • InventoryService (Lock/30m)   │
│  • AuthService         • OrderTrackingService          │
│  • PaymentProvider (Stripe Test / Mock Checkout)       │
└──────────────┬───────────────────────────┬─────────────┘
               │ (الافتراضي في Showcase)    │ (Drop-in عند توفر المفاتيح / upgrade-to-production)
               ▼                           ▼
┌────────────────────────────┐  ┌─────────────────────────────────────┐
│ Showcase Local Engine      │  │ Supabase + Stripe Live Adapters     │
│ • Seed Store + Mutex Lock  │  │ • PostgreSQL + RLS + Atomic RPCs    │
│ • 30m Reservation Expiry   │  │ • View product_variants_availability│
│ • Demo Auth (Customer/Admin)│ │ • Supabase Auth & Storage           │
│ • Mock Checkout UI         │  │ • Stripe Checkout (expires_at=30m)  │
└────────────────────────────┘  └─────────────────────────────────────┘
```

### هيكلة المجلدات المستهدفة
```text
D:\Shirts website\
├── PLAN.md
├── .sop/
│   ├── PROJECT_SPEC.md              # المواصفة التقنية الرسمية (English)
│   ├── GATE_STATE.json              # سجل البوابات 00-08 (Tracked in Git)
│   └── evidence/                    # لقطات وتقارير التدقيق (في .gitignore)
├── docs/
│   └── color-directions.html
├── public/
│   ├── brand/                       # الشعار SVG (Crest + Lockups) + favicon + og-image
│   └── jerseys/                     # صور الاستوديو المولدة لأندية الدوري الإسباني
├── supabase/                        # جاهز للتشغيل الفوري أو upgrade-to-production
│   ├── migrations/
│   │   ├── 001_initial_schema.sql   # الجداول + stock_reservations + View المتاح الحي
│   │   ├── 002_rls_policies.sql     # سياسات الأمان RLS
│   │   └── 003_inventory_rpc.sql    # get_available_stock، الحجز الذري، الخصم، التحرير، الإلغاء، CL-YYYY-XXXX
│   └── seed.ts
├── messages/
│   ├── ar.json                      # القاموس العربي الكامل
│   └── tr.json                      # القاموس التركي الكامل
├── src/
│   ├── middleware.ts                # توجيه /ar افتراضياً + حماية /admin و /account
│   ├── lib/domain/                  # shipping.ts, pricing.ts, tracking.ts, types.ts
│   ├── services/
│   │   ├── contracts.ts             # واجهات Service Adapters النقية
│   │   ├── showcase/                # محرك Showcase الكامل (Mutex Lock + Demo Auth + Seed + Mock Pay)
│   │   ├── supabase/                # محوّلات Supabase الجاهزة للتوصيل الفوري
│   │   ├── payments/                # PaymentProvider + StripeProvider + MockProvider
│   │   └── index.ts                 # Resolver يختار المحوّل حسب env تلقائياً
│   ├── store/cart-store.ts          # Zustand + localStorage + دمج سلة الزائر عند الدخول
│   ├── components/
│   │   ├── brand/                   # LogoMark, LogoLockup
│   │   ├── ui/                      # مكونات الـ Design System
│   │   ├── layout/                  # Header, Footer, LanguageSwitcher, CartDrawer
│   │   ├── catalog/                 # JerseyImage (مع Fallback SVG), ProductCard, Filters, VariantSelector, SizeChartModal
│   │   ├── tracking/                # TrackingTimeline, TrackingLookupForm
│   │   └── admin/                   # KpiGrid, StockTable, OrderShipmentEditor
│   └── app/
│       ├── api/                     # checkout, orders/[id]/cancel, webhooks/stripe, mock-checkout, track/[code], admin/*
│       └── [locale]/                # page, design-system, shop, product/[slug], checkout/*, track, policies/*, auth/*, account, admin/*
└── tests/
    ├── unit/                        # اختبارات الشحن، التسعير، التتبع، التزامن (Vitest)
    └── e2e/                         # اختبارات المسارات الكاملة و Last-Item Race Test (Playwright)
```

---

## 5. خارطة البوابات الـ 9 الرسمية (`web-engineering-system` — Mode: `showcase`)

تُنفّذ كل بوابة بالترتيب الصارم، ولا تُفتح المرحلة التالية إلا بتحقق **المفتاح 1 (سكربت `PASS`)** + **المفتاح 2 (تقرير التوقف العربي وموافقتك الصريحة + Git Gate Commit)**.

### البوابة `00` — الاستكشاف وتثبيت المواصفات (`00-discovery`)
- **الأعمال:** تهيئة `.sop/` عبر `init-sop.mjs --mode showcase` + قراءة `phases/00-discovery.md` فقط + تفريغ جميع قرارات جلسة `grill-me` في `.sop/PROJECT_SPEC.md` (بالإنجليزية التقنية) + استكمال أي بند إضافي تطلبه بوابة `00` بأسئلة عربية دقيقة.
- **سكربت التحقق:** `node "<SKILL_ROOT>/scripts/check-gate-0.mjs"` + `gate-manager.mjs pass 00`.
- **بوابة التوقف:** تقرير توقف عربي كامل ← موافقتك ← `gate-manager.mjs approve 00 --commit`.

### البوابة `01` — حسم المكدس التقني والمعمارية (`01-tech-stack`)
- **الأعمال:** قراءة `phases/01-tech-stack.md` وتوثيق المكدس النهائي في `.sop/PROJECT_SPEC.md`: Next.js App Router + TypeScript strict + Tailwind CSS v4 + `pnpm` + i18n (`/ar` RTL افتراضي، `/tr` LTR) + طبقة `src/services/` (Showcase Engine + Drop-in Supabase/Stripe Adapters) + `Vitest` و `Playwright`، وتهيئة المشروع الأساسية و `.gitignore` (شاملة `.sop/evidence/`).
- **سكربت التحقق:** `gate-manager.mjs pass 01`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 01 --commit`.

### البوابة `02` — المراجع التصميمية وخريطة المهارات (`02-reference-skills`)
- **الأعمال:** قراءة `phases/02-reference-skills.md` وتثبيت مراجع التصميم المعتمدة (نظام 60/30/10 **Bernabéu Editorial** المعاين في [color-directions.html](docs/color-directions.html)، هندسة التخطيط الثنائي RTL/LTR، هيكلية `CAMPO LIGA`، وقواعد `ALLOWED_SKILLS` لكل مرحلة لاحقة).
- **سكربت التحقق:** `gate-manager.mjs pass 02`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 02 --commit`.

### البوابة `03` — الأصول البصرية، الهوية، والمحتوى (`03-assets-compliance`)
- **الأعمال:** قراءة `phases/03-assets-compliance.md` وتنفيذ:
  - تصميم **Brand Kit الكامل لـ CAMPO LIGA** (`LogoMark` درع SVG، `LogoLockup` عربي/تركي فاتح/داكن/أحادي، `favicon.svg`، `og-image`).
  - توليد **صور استوديو متناسقة وعالية الجودة** لأطقم 8–10 أندية إسبانية في `public/jerseys/`.
  - بناء مكون **`JerseyImage`** مع **Fallback SVG نظيف بألوان النادي (`primary_hex`) واختصاره (`short_code`)**.
  - كتابة القواميس الكاملة `messages/ar.json` و `messages/tr.json` ومحتوى الصفحات القانونية (`/policies/shipping` و `/policies/terms`) خالية تماماً من النصوص التجريبية أو الحشو اللاتيني الوهمي.
- **سكربت التحقق:** `node "<SKILL_ROOT>/scripts/check-assets-content.mjs"` + `gate-manager.mjs pass 03`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 03 --commit`.

### البوابة `04` — الأساس البرمجي، التوكنز، والـ Design System (`04-foundation-tokens`)
- **الأعمال:** قراءة `phases/04-foundation-tokens.md` وتنفيذ:
  - تأسيس **60/30/10 Design Tokens** في `globals.css` وإعداد الخطوط (`IBM Plex Sans Arabic`, `Plus Jakarta Sans`, `JetBrains Mono`) وخصائص RTL/LTR المنطقية.
  - بناء مكتبة مكونات `components/ui/` وصفحة المعاينة الحية **`/[locale]/design-system`**.
  - بناء طبقة قواعد الأعمال النقية (`shipping.ts`: `>= 1,000 TRY` مجاني / `60 TRY` أقل، `pricing.ts` بالقروش، `tracking.ts`: مراحل الشحن الـ 5 ورموز `CL-YYYY-XXXX`).
  - بناء **طبقة `src/services/` المفصولة** (محرك `showcase` كامل مع حجز ذري لمدة 30 دقيقة + `getAvailableStock` الحي + رفض `409 Conflict` على آخر قطعة + `Idempotency-Key` + إلغاء ذاتي قبل `packed` + دمج سلة الزائر `localStorage` + `MockPaymentProvider`، بالإضافة إلى محوّلات `supabase/` و `StripeProvider` بـ `expires_at = 30m` وملفات `supabase/migrations/` الجاهزة للترقية).
  - كتابة وتشغيل اختبارات الوحدة `Vitest` (`pnpm test`).
- **سكربت التحقق:** `pnpm typecheck` + `pnpm build` + `gate-manager.mjs pass 04`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 04 --commit`.

### البوابة `05` — بناء واجهات المتجر ولوحة التحكم (`05-ui-construction`)
- **الأعمال:** قراءة `phases/05-ui-construction.md` وبناء جميع الشاشات المعتمدة على توكنز البوابة `04` وطبقة `src/services/`:
  - `Header` + `Footer` (مع روابط السياسات) + `CartDrawer` (سلة الزائر + شريط التقدم الحي للشحن المجاني `1,000 TRY`).
  - **الصفحة الرئيسية (`/[locale]`):** Hero تحريري، أندية الليغا، الفئات الثلاث (رجالي/نسائي/أطفال)، قسم المقارنة الداكن **نسخة المشجعين vs نسخة اللاعبين**، وإبراز الشحن والتتبع.
  - **المتجر (`/[locale]/shop`):** فلاتر متعددة + بحث + ترتيب + بطاقات `ProductCard` تُبرز «يبدأ من ... ₺» وتوفر نسختي المشجعين واللاعبين عبر `JerseyImage`.
  - **صفحة المنتج (`/[locale]/product/[slug]`):** تبديل حي (الفئة × النسخة × المقاس) مع وسم «شحن مجاني مشمول» لنسخة اللاعبين، مؤشر المخزون الحي (`available_qty`)، وجدول المقاسات.
  - **المصادقة والدفع:** `/auth/login` و `/auth/register` (مع **دمج سلة الزائر تلقائياً** + شريط **Demo Quick Login**)، `/checkout` (مع **مؤقت عد تنازلي 30 دقيقة** + معالجة `409 Conflict` + Stripe Test / Mock Fallback)، و `/checkout/success` ببطاقة رمز التتبع `CL-YYYY-XXXX`.
  - **التتبع والحساب والسياسات:** `/track` (5 مراحل + الموقع الجغرافي الحالي + سجل المحطات)، `/account` (الطلبات + **زر الإلغاء الذاتي قبل `packed` مع إرجاع المخزون** + العناوين)، و `/policies/shipping` و `/policies/terms`.
  - **لوحة التحكم (`/admin`):** KPIs + `/admin/inventory` (تعديل سريع للـ SKU محمي بالتزامن + إضافة منتج بـ `JerseyImage` Fallback) + `/admin/orders` (تحديث مرحلة وموقع الشحنة الجغرافي ليظهر فوراً في `/track`).
- **سكربت التحقق:** `node "<SKILL_ROOT>/scripts/check-assets-content.mjs"` + `pnpm build` + `gate-manager.mjs pass 05`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 05 --commit`.

### البوابة `06` — التدقيق البصري وتجربة المستخدم التسلسلي (`06-visual-audit`)
- **الأعمال (تسلسلياً بالكامل — ممنوع التوازي):** قراءة `phases/06-visual-audit.md`، تشغيل الفحص الثابت لمكافحة التصاميم النمطية، ثم تنفيذ مراجعات التصميم والألوان (`60/30/10`) واللمسات الحركية و `RTL/LTR` على ديسكتوب وموبايل وتوثيق الأدلة في `.sop/evidence/`.
- **سكربت التحقق:** `node "<SKILL_ROOT>/scripts/check-antislop-static.mjs"` + تدقيق `charles-*` التسلسلي + `gate-manager.mjs pass 06`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 06 --commit`.

### البوابة `07` — الجودة والأداء والأمان التسلسلي (`07-qa-perf-security`)
- **الأعمال (تسلسلياً بالكامل):** قراءة `phases/07-qa-perf-security.md` وتشغيل حزمة الاختبارات والتحقق:
  - اختبارات الوحدة `Vitest` (حدود الشحن `999 / 1000 / 1001 TRY`، التسعير بالقروش، تنسيق `CL-YYYY-XXXX`).
  - اختبارات `Playwright E2E`: التبديل AR/TR + السياسات، الترقية لنسخة اللاعبين وتفعيل الشحن المجاني، **دمج سلة الزائر عند الدخول**، إتمام الطلب واستلام `CL-YYYY-XXXX`، **الإلغاء الذاتي قبل `packed` وعودة المخزون**، تحديث موقع الشحنة من `/admin` وظهوره في `/track`، و**اختبار السباق على آخر قطعة (`Last-Item Race Test`)** بـ `Promise.all` للتحقق من نجاح واحد ورفض الثاني بـ `409 Conflict` وعودة `get_available_stock` عند انتهاء/إلغاء الحجز.
  - فحص الأداء (Lighthouse/CWV) وفحص أمان المتغيرات والأسرار.
- **سكربت التحقق:** `node "<SKILL_ROOT>/scripts/run-phase7-sequential.mjs"` + `node "<SKILL_ROOT>/scripts/check-env-security.mjs"` + `gate-manager.mjs pass 07`.
- **بوابة التوقف:** تقرير توقف عربي ← موافقتك ← `gate-manager.mjs approve 07 --commit`.

### البوابة `08` — الإطلاق والتحقق الحي (`08-release`)
- **الأعمال:** قراءة `phases/08-release.md`، كتابة `README.md` + `.env.example` (يوضح تشغيل وضع `showcase` الفوري + خطوات التوصيل بـ Supabase و Stripe Test Mode أو تشغيل `upgrade-to-production` لاحقاً)، النشر الحي على **Vercel**، وتشغيل فحص `canary` / التحقق بعد النشر.
- **سكربت التحقق:** التحقق الحي بعد النشر + `gate-manager.mjs pass 08`.
- **بوابة التوقف:** تقرير الإطلاق النهائي بالعربية ← موافقتك ← `gate-manager.mjs approve 08 --commit`.

---

## 6. متغيرات البيئة (`.env.example`)

```env
# Operating Mode: يعمل المشروع فوراً في وضع showcase بدون الحاجة لأي مفاتيح خارجية
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_DATA_ADAPTER=showcase # أو supabase عند تفعيل قاعدة البيانات الحية

# Drop-in Supabase Adapter (اختياري في Showcase — إلزامي عند upgrade-to-production)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Drop-in Stripe Test Mode (إن تُركت فارغة يعمل MockPaymentProvider تلقائياً)
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
```

---

## 7. معايير القبول النهائية (Definition of Done)

- [ ] جميع البوابات **`00` ← `08`** مسجّلة `PASS` ومعتمدة بموافقة صريحة وكوميتات Git رسمية في `.sop/GATE_STATE.json`.
- [ ] وضع **`showcase`** يعمل فوراً out-of-the-box ببيانات غنية عبر طبقة `src/services/` المفصولة (Plug-and-Play)، مع جاهزية كاملة لـ Supabase + Stripe و `upgrade-to-production`.
- [ ] هوية **CAMPO LIGA** (شعار SVG + نظام ألوان 60/30/10 Bernabéu Editorial) موثقة وحية في `/[locale]/design-system`، وجميع صور التيشرتات محمية بمكون `JerseyImage` (Fallback SVG بألوان النادي).
- [ ] التبديل الكامل بين **العربية (RTL افتراضياً)** و**التركية (LTR)** بلا أخطاء اتجاه أو نصوص مفقودة، مع الصفحات القانونية (`/policies/shipping` و `/policies/terms`).
- [ ] قاعدة الشحن (**مجاني `>= 1,000 TRY`** و **`60 TRY` للأقل**) وإبراز فرق **المشجعين vs اللاعبين** و**دمج سلة الزائر** تعمل بدقة 100%.
- [ ] حماية التزامن الكاملة (**`get_available_stock` الحي + حجز 30 دقيقة + `409 Conflict` على آخر قطعة + `Idempotency-Key` + إلغاء ذاتي قبل `packed` مع إرجاع المخزون**) مثبتة بالاختبارات.
- [ ] نظام التتبع الموحّد (**`CL-YYYY-XXXX`**) ولوحة `/admin` يعرضان ويحدّثان موقع الشحنة الجغرافي لحظياً.
- [ ] نجاح `pnpm typecheck` + `pnpm lint` + `pnpm test` + `pnpm build` وجميع سكربتات `web-engineering-system`.
