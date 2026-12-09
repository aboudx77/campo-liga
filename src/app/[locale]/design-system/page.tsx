import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKurus } from "@/lib/business/pricing";
import {
  FLAT_SHIPPING_KURUS,
  FREE_SHIPPING_THRESHOLD_KURUS,
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
  getShippingKurus,
} from "@/lib/business/shipping";
import { TRACKING_STAGES } from "@/lib/business/tracking";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).meta.designSystemTitle, robots: { index: false } };
}

const COPY = {
  ar: {
    eyebrow: "مرجع داخلي · CAMPO LIGA",
    title: "نظام التصميم",
    intro:
      "توكنز 60/30/10، سلّم الخطوط، ومكوّنات المتجر. صفحة مرجعية للمعرض فقط — كل عنصر هنا مستخدم فعلياً في الواجهة.",
    paletteTitle: "لوحة برنابيو التحريرية",
    paletteBody:
      "الكانفس الفاتح يحمل 60% من المساحة، الحبر الداكن 30%، والأحمر لعلامات العلامة فقط. لون الأزرار التفاعلي أغمق قليلاً من أحمر العلامة ليحقق تباين AA.",
    typographyTitle: "الخطوط",
    typographyBody:
      "IBM Plex Sans Arabic للعربية، Plus Jakarta Sans للاتينية، وJetBrains Mono للأرقام ورموز التتبع.",
    componentsTitle: "المكوّنات",
    buttonsTitle: "الأزرار",
    badgesTitle: "الشارات",
    formsTitle: "النماذج",
    feedbackTitle: "التنبيهات والحالات",
    shippingTitle: "قاعدة الشحن",
    trackingTitle: "مراحل التتبع",
    samples: {
      display: "ارتدِ الليغا.",
      body: "أطقم أندية الدوري الإسباني بنسختي المشجعين واللاعبين — رجالي، نسائي، وأطفال.",
      mono: "CL-2026-4821",
    },
    labels: {
      primary: "رئيسي",
      secondary: "ثانوي",
      ghost: "شفاف",
      dark: "داكن",
      danger: "خطر",
      disabled: "معطّل",
      small: "صغير",
      medium: "متوسط",
      large: "كبير",
      fan: "نسخة المشجعين",
      player: "نسخة اللاعبين",
      low: "مخزون منخفض",
      success: "مؤكد",
      warning: "بانتظار الدفع",
      outline: "مخطط",
      fullName: "الاسم الكامل",
      fullNameHint: "كما سيظهر على بوليصة الشحن.",
      email: "البريد الإلكتروني",
      emailError: "أدخل بريداً صحيحاً.",
      city: "المدينة",
      notes: "ملاحظات التوصيل",
      optional: "اختياري",
      info: "معلومة",
      successTitle: "تم تحديث الشحنة",
      warningTitle: "مهلة الحجز تقترب",
      errorTitle: "آخر قطعة محجوزة",
      emptyTitle: "سلتك فارغة",
      emptyBody: "ابدأ باختيار طقمك المفضل من المتجر.",
      emptyAction: "تسوّق الأطقم",
      progress: "أضف {amount} للحصول على شحن مجاني",
      unlocked: "حصلت على شحن مجاني",
      subtotal: "مجموع {amount}",
      shipping: "الشحن: {amount}",
      free: "مجاني",
      notFoundTitle: "404 — خارج الملعب",
      notFoundBody: "الرابط الذي فتحته غير صحيح أو أن الصفحة انتقلت.",
      backHome: "العودة للرئيسية",
    },
  },
  tr: {
    eyebrow: "İç referans · CAMPO LIGA",
    title: "Tasarım Sistemi",
    intro:
      "60/30/10 token'ları, tipografi ölçeği ve mağaza bileşenleri. Yalnızca portfolyo referansı — buradaki her öğe arayüzde gerçekten kullanılır.",
    paletteTitle: "Bernabéu Editoryal Paleti",
    paletteBody:
      "Açık kanvas alanın %60'ını, koyu mürekkep %30'unu taşır; kırmızı yalnızca marka anlarına ayrılır. Etkileşim vurgusu, AA kontrastı için marka kırmızısından biraz daha koyudur.",
    typographyTitle: "Tipografi",
    typographyBody:
      "Arapça için IBM Plex Sans Arabic, Latin için Plus Jakarta Sans, sayılar ve takip kodları için JetBrains Mono.",
    componentsTitle: "Bileşenler",
    buttonsTitle: "Düğmeler",
    badgesTitle: "Etiketler",
    formsTitle: "Formlar",
    feedbackTitle: "Uyarılar ve Durumlar",
    shippingTitle: "Kargo Kuralı",
    trackingTitle: "Takip Aşamaları",
    samples: {
      display: "Ligayı giy.",
      body: "LaLiga kulüplerinin taraftar ve oyuncu formaları — erkek, kadın ve çocuk.",
      mono: "CL-2026-4821",
    },
    labels: {
      primary: "Birincil",
      secondary: "İkincil",
      ghost: "Hayalet",
      dark: "Koyu",
      danger: "Tehlike",
      disabled: "Devre dışı",
      small: "Küçük",
      medium: "Orta",
      large: "Büyük",
      fan: "Taraftar",
      player: "Oyuncu",
      low: "Düşük stok",
      success: "Onaylandı",
      warning: "Ödeme bekliyor",
      outline: "Ana hat",
      fullName: "Ad Soyad",
      fullNameHint: "Kargo etiketinde görüneceği gibi.",
      email: "E-posta",
      emailError: "Geçerli bir e-posta gir.",
      city: "Şehir",
      notes: "Teslimat notu",
      optional: "İsteğe bağlı",
      info: "Bilgi",
      successTitle: "Kargo güncellendi",
      warningTitle: "Rezervasyon süresi yaklaşıyor",
      errorTitle: "Son ürün rezerve edildi",
      emptyTitle: "Sepetin boş",
      emptyBody: "Mağazadan favori formanı seçerek başla.",
      emptyAction: "Formaları keşfet",
      progress: "Ücretsiz kargo için {amount} daha ekle",
      unlocked: "Ücretsiz kargo kazandın",
      subtotal: "Toplam {amount}",
      shipping: "Kargo: {amount}",
      free: "Ücretsiz",
      notFoundTitle: "404 — saha dışı",
      notFoundBody: "Açtığın bağlantı yanlış veya sayfa taşınmış olabilir.",
      backHome: "Ana sayfaya dön",
    },
  },
} as const;

const COLORS = [
  { name: "Canvas · 60%", hex: "#F7F6F2", className: "bg-canvas" },
  { name: "Ink · 30%", hex: "#111318", className: "bg-ink text-white" },
  { name: "Brand · 10%", hex: "#E62E25", className: "bg-brand text-white" },
  { name: "Action · AA", hex: "#B9231B", className: "bg-accent text-white" },
  { name: "Surface", hex: "#FFFFFF", className: "bg-surface" },
  { name: "Stage", hex: "#EFEDE6", className: "bg-stage" },
  { name: "Muted", hex: "#5B616E", className: "bg-muted text-white" },
  { name: "Line", hex: "#E4E1D8", className: "bg-line" },
  { name: "Success", hex: "#15803D", className: "bg-success text-white" },
  { name: "Warning", hex: "#B45309", className: "bg-warning text-white" },
  { name: "Error", hex: "#B91C1C", className: "bg-error text-white" },
  { name: "Info", hex: "#1D4ED8", className: "bg-info text-white" },
] as const;

const SAMPLE_SUBTOTALS = [0, 65000, 100000, 150000];

const STAGE_KEYS = {
  confirmed: "confirmed",
  processing: "processing",
  shipped: "shipped",
  in_transit: "inTransit",
  delivered: "delivered",
} as const;

export default async function DesignSystemPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);
  const copy = COPY[normalized];

  return (
    <div className="pb-section">
      <section className="hairline-grid border-b border-line">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-4 text-display font-bold text-ink">{copy.title}</h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-8 text-muted">{copy.intro}</p>
          <p className="mt-6 inline-flex rounded-full border border-line bg-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            {dictionary.designSystem.demoOnly}
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl space-y-20 px-5 pt-16 sm:px-8">
        <section aria-labelledby="palette-title">
          <SectionHeading
            eyebrow={dictionary.designSystem.colors}
            title={copy.paletteTitle}
            description={copy.paletteBody}
          />
          <div id="palette-title" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {COLORS.map((color) => (
              <div key={color.hex} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <div className={`flex h-24 items-end p-4 ${color.className}`}>
                  <span className="font-mono text-xs font-medium">{color.hex}</span>
                </div>
                <p className="px-4 py-3 text-sm font-medium text-ink">{color.name}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="type-title">
          <SectionHeading
            eyebrow={dictionary.designSystem.typography}
            title={copy.typographyTitle}
            description={copy.typographyBody}
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="card-surface space-y-8 p-6 sm:p-10">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Display / 84</p>
                <p className="mt-2 text-display font-bold text-ink">{copy.samples.display}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">H2 / 40</p>
                <p className="mt-2 text-h2 font-bold text-ink">{copy.samples.display}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Body / 15</p>
                <p className="mt-2 max-w-xl text-[15px] leading-8 text-muted">{copy.samples.body}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Mono / 14</p>
                <p className="mt-2 tracking-code text-base font-medium text-ink">{copy.samples.mono}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">Latin / Arabic</p>
              <p className="mt-4 text-3xl font-semibold tracking-tight">Wear the league.</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight" dir="rtl">
                ارتدِ الليغا.
              </p>
              <p className="mt-6 text-sm leading-7 text-white/65">
                Plus Jakarta Sans · IBM Plex Sans Arabic
              </p>
              <p className="mt-1 tracking-code text-xs text-white/45">JetBrains Mono · CL-2026-4821</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="components-title">
          <SectionHeading
            eyebrow={dictionary.designSystem.components}
            title={copy.componentsTitle}
            description={copy.paletteBody}
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="card-surface p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-ink">{copy.buttonsTitle}</h3>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button>{copy.labels.primary}</Button>
                <Button variant="secondary">{copy.labels.secondary}</Button>
                <Button variant="ghost">{copy.labels.ghost}</Button>
                <Button variant="dark">{copy.labels.dark}</Button>
                <Button variant="danger">{copy.labels.danger}</Button>
                <Button disabled>{copy.labels.disabled}</Button>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button size="sm">{copy.labels.small}</Button>
                <Button size="md">{copy.labels.medium}</Button>
                <Button size="lg">{copy.labels.large}</Button>
              </div>
            </div>

            <div className="card-surface p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-ink">{copy.badgesTitle}</h3>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Badge variant="accent">{copy.labels.fan}</Badge>
                <Badge variant="dark">{copy.labels.player}</Badge>
                <Badge variant="success">{copy.labels.success}</Badge>
                <Badge variant="warning">{copy.labels.warning}</Badge>
                <Badge variant="muted">{copy.labels.low}</Badge>
                <Badge variant="outline">{copy.labels.outline}</Badge>
              </div>
              <div className="mt-8 rounded-xl bg-stage p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  {dictionary.designSystem.shippingRule}
                </p>
                <p className="mt-2 text-sm font-medium text-ink">
                  {formatKurus(normalized, FREE_SHIPPING_THRESHOLD_KURUS)} → {copy.labels.free}
                </p>
                <p className="mt-1 text-sm text-muted">
                  &lt; {formatKurus(normalized, FREE_SHIPPING_THRESHOLD_KURUS)} →{" "}
                  {formatKurus(normalized, FLAT_SHIPPING_KURUS)}
                </p>
              </div>
            </div>

            <div className="card-surface space-y-5 p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-ink">{copy.formsTitle}</h3>
              <Field label={copy.labels.fullName} htmlFor="demo-name" hint={copy.labels.fullNameHint} required>
                <Input id="demo-name" placeholder="Yusuf Demir" autoComplete="name" />
              </Field>
              <Field label={copy.labels.email} htmlFor="demo-email" error={copy.labels.emailError} required>
                <Input id="demo-email" defaultValue="name@example" autoComplete="email" aria-invalid />
              </Field>
              <Field label={copy.labels.city} htmlFor="demo-city" optionalLabel={copy.labels.optional}>
                <Select id="demo-city" defaultValue="istanbul">
                  <option value="istanbul">İstanbul</option>
                  <option value="ankara">Ankara</option>
                  <option value="izmir">İzmir</option>
                </Select>
              </Field>
              <Field label={copy.labels.notes} htmlFor="demo-notes" optionalLabel={copy.labels.optional}>
                <Textarea id="demo-notes" placeholder={copy.labels.notes} />
              </Field>
            </div>

            <div className="card-surface space-y-4 p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-ink">{copy.feedbackTitle}</h3>
              <Alert variant="info" title={copy.labels.info}>
                {dictionary.common.showcaseNotice}
              </Alert>
              <Alert variant="success" title={copy.labels.successTitle}>
                {dictionary.admin.shipmentUpdated}
              </Alert>
              <Alert variant="warning" title={copy.labels.warningTitle}>
                {dictionary.checkout.countdownLabel.replace("{time}", "04:58")}
              </Alert>
              <Alert variant="error" title={copy.labels.errorTitle}>
                {dictionary.checkout.stockConflictBody}
              </Alert>
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
              </div>
              <EmptyState
                icon={<ShoppingBag className="size-5" />}
                title={copy.labels.emptyTitle}
                description={copy.labels.emptyBody}
                action={<Button size="sm">{copy.labels.emptyAction}</Button>}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="shipping-title">
          <SectionHeading
            eyebrow={dictionary.designSystem.shippingRule}
            title={copy.shippingTitle}
            description={copy.paletteBody}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_SUBTOTALS.map((subtotal) => {
              const shipping = getShippingKurus(subtotal);
              const remaining = getFreeShippingRemainingKurus(subtotal);
              return (
                <div key={subtotal} className="card-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    {copy.labels.subtotal.replace("{amount}", formatKurus(normalized, subtotal))}
                  </p>
                  <p className="mt-2 text-xl font-semibold text-ink">
                    {copy.labels.shipping.replace(
                      "{amount}",
                      shipping === 0 ? copy.labels.free : formatKurus(normalized, shipping),
                    )}
                  </p>
                  <Progress
                    className="mt-5"
                    value={getFreeShippingProgress(subtotal)}
                    label={dictionary.designSystem.shippingRule}
                    showTrackLabel={
                      remaining === 0
                        ? copy.labels.unlocked
                        : copy.labels.progress.replace("{amount}", formatKurus(normalized, remaining))
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="tracking-title">
          <SectionHeading
            eyebrow={dictionary.designSystem.trackingCode}
            title={copy.trackingTitle}
            description={dictionary.track.subtitle}
          />
          <div className="card-surface mt-8 p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="tracking-code text-2xl font-semibold text-ink">CL-2026-4821</p>
              <Badge variant="accent">{dictionary.track.stages.inTransit}</Badge>
            </div>
            <ol className="mt-8 grid gap-4 sm:grid-cols-5">
              {TRACKING_STAGES.map((stage, index) => {
                const isCurrent = stage === "in_transit";
                return (
                  <li key={stage} className="relative rounded-xl border border-line p-4">
                    <span
                      className={`font-mono text-xs ${isCurrent ? "text-accent" : "text-muted"}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className={`mt-2 text-sm font-semibold ${isCurrent ? "text-ink" : "text-muted"}`}>
                      {dictionary.track.stages[STAGE_KEYS[stage]]}
                    </p>
                    {isCurrent ? <span className="mt-3 block h-1 w-8 rounded-full bg-accent" /> : null}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
