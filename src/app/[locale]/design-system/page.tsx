import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronDown, ShoppingBag } from "lucide-react";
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
    title: "نظام التصميم",
    intro:
      "نظام أحادي اللون (أبيض نقي، رمادي الاستوديو، وأسود حالك) بقانون الشكلين الصارم: حاويات 0px دون ظلال، وأزرار كبسولية 9999px.",
    paletteTitle: "لوحة الألوان الأحادية والدلالية",
    paletteBody:
      "الواجهة أحادية اللون بنسبة 95%؛ ويعيش اللون حصراً داخل صور الأطقم وشعارات الأندية وإشارات الحالة الدلالية.",
    typographyTitle: "سلّم الخطوط",
    typographyBody:
      "Bebas Neue لعناوين الحملات اللاتينية، IBM Plex Sans Arabic للعربية، Inter لواجهة التركية، وJetBrains Mono لرموز التتبع والـ SKU فقط.",
    shapeTitle: "قانون الشكلين الصارم",
    shapeBody:
      "الحاويات والبطاقات ومنصات الصور وحقول الإدخال بزوايا 0px دون ظلال إسقاط. أما الأزرار والشارات ونقاط الألوان فبشكل كبسولي 9999px.",
    componentsTitle: "المكوّنات",
    buttonsTitle: "الأزرار الكبسولية",
    badgesTitle: "الشارات ونقاط الألوان",
    swatchesTitle: "نقاط ألوان الأطقم (12px)",
    disclosureTitle: "صفوف التفاصيل الفاصلة (1px)",
    formsTitle: "حقول الإدخال (0px)",
    feedbackTitle: "التنبيهات والحالات",
    shippingTitle: "قاعدة الشحن",
    trackingTitle: "مراحل التتبع",
    samples: {
      display: "ارتدِ الليغا",
      body: "أطقم أندية الدوري الإسباني بنسختي المشجعين واللاعبين، للرجال والنساء والأطفال.",
      mono: "CL-2026-4821",
      disclosureOne: "دليل المقاسات والتفصيل",
      disclosureOneBody: "القصّة العادية لنسخة المشجعين، والقصّة الرياضية الضيّقة لنسخة اللاعبين.",
      disclosureTwo: "الشحن المجاني والاسترجاع",
      disclosureTwoBody: "شحن مجاني للطلبات من 1,000 ليرة فأكثر، وشحن ثابت بقيمة 60 ليرة دون ذلك.",
    },
    labels: {
      primary: "رئيسي",
      secondary: "ثانوي",
      outline: "مخطط",
      onImage: "فوق الصورة",
      danger: "تحذير",
      disabled: "معطّل",
      small: "صغير",
      medium: "متوسط",
      large: "كبير",
      fan: "نسخة المشجعين",
      player: "نسخة اللاعبين",
      low: "مخزون منخفض",
      success: "مؤكد",
      warning: "بانتظار الدفع",
      containerBox: "حاوية 0px دون ظلال",
      pillControl: "زر كبسولي 9999px",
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
      unlocked: "طلبك مؤهل للشحن المجاني",
      subtotal: "مجموع {amount}",
      shipping: "الشحن: {amount}",
      free: "مجاني",
    },
  },
  tr: {
    title: "Tasarım Sistemi",
    intro:
      "Saf beyaz tuval, stüdyo grisi ve simsiyah mürekkep üzerine kurulu monokrom sistem: 0px keskin konteynerler, sıfır gölge ve 9999px kapsül kontroller.",
    paletteTitle: "Monokrom ve Anlamsal Renk Paleti",
    paletteBody:
      "Arayüz %95 monokromdur; renk yalnızca forma fotoğraflarında, kulüp armalarında ve anlamsal durum sinyallerinde yaşar.",
    typographyTitle: "Tipografi Ölçeği",
    typographyBody:
      "Kampanya başlıkları için Bebas Neue, Arapça için IBM Plex Sans Arabic, Türkçe arayüz için Inter ve yalnızca SKU/takip kodları için JetBrains Mono.",
    shapeTitle: "Katı İki-Şekil Yasası",
    shapeBody:
      "Kartlar, stüdyo kareleri, form alanları ve paneller 0px köşe yarıçapına ve 0px gölgeye sahiptir. Etkileşimli düğmeler, rozetler ve renk noktaları 9999px kapsüldür.",
    componentsTitle: "Bileşenler",
    buttonsTitle: "Kapsül Düğmeler",
    badgesTitle: "Etiketler ve Renk Noktaları",
    swatchesTitle: "Forma Renk Noktaları (12px)",
    disclosureTitle: "İnce Çizgili Açılır Satırlar (1px)",
    formsTitle: "Form Alanları (0px)",
    feedbackTitle: "Uyarılar ve Durumlar",
    shippingTitle: "Kargo Kuralı",
    trackingTitle: "Takip Aşamaları",
    samples: {
      display: "WEAR THE LEAGUE",
      body: "LaLiga kulüplerinin taraftar ve oyuncu formaları: erkek, kadın ve çocuk.",
      mono: "CL-2026-4821",
      disclosureOne: "Beden Rehberi ve Kalıp",
      disclosureOneBody: "Taraftar forması günlük rahat kalıp, oyuncu forması atletik dar kalıptır.",
      disclosureTwo: "Ücretsiz Kargo ve İade",
      disclosureTwoBody: "1.000 TL ve üzeri siparişlerde ücretsiz kargo, altında sabit 60 TL.",
    },
    labels: {
      primary: "Birincil",
      secondary: "İkincil",
      outline: "Çerçeveli",
      onImage: "Görsel Üstü",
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
      containerBox: "0px Konteyner · Gölgesiz",
      pillControl: "9999px Kapsül Düğme",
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
      unlocked: "Siparişin ücretsiz kargo kapsamında",
      subtotal: "Toplam {amount}",
      shipping: "Kargo: {amount}",
      free: "Ücretsiz",
    },
  },
} as const;

const COLORS = [
  { name: "Canvas", token: "bg-canvas", hex: "#FFFFFF", className: "bg-canvas text-ink border-b border-hairline-soft" },
  { name: "Soft Cloud (Stage)", token: "bg-stage", hex: "#F5F5F5", className: "bg-stage text-ink" },
  { name: "Ink (Jet Black)", token: "bg-ink", hex: "#111111", className: "bg-ink text-white" },
  { name: "Charcoal", token: "bg-charcoal", hex: "#39393B", className: "bg-charcoal text-white" },
  { name: "Mute", token: "bg-muted", hex: "#707072", className: "bg-muted text-white" },
  { name: "Stone", token: "bg-stone", hex: "#9E9EA0", className: "bg-stone text-ink" },
  { name: "Hairline", token: "bg-line", hex: "#CACACB", className: "bg-line text-ink" },
  { name: "Hairline Soft", token: "bg-hairline-soft", hex: "#E5E5E5", className: "bg-hairline-soft text-ink" },
  { name: "Sale / Alert", token: "bg-sale", hex: "#D30005", className: "bg-sale text-white" },
  { name: "Success", token: "bg-success", hex: "#007D48", className: "bg-success text-white" },
  { name: "Warning", token: "bg-warning", hex: "#B45309", className: "bg-warning text-white" },
  { name: "Info", token: "bg-info", hex: "#1D4ED8", className: "bg-info text-white" },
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
    <div className="bg-canvas pb-16">
      <section className="border-b border-line bg-stage">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <h1 className="display-campaign text-ink">{copy.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-charcoal sm:text-base">{copy.intro}</p>
          <p className="mt-6 inline-flex rounded-full border border-line bg-canvas px-4 py-2 text-xs font-medium text-muted">
            {dictionary.designSystem.demoOnly}
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] space-y-16 px-4 pt-12 sm:px-6 lg:px-10">
        <section aria-labelledby="palette-title">
          <SectionHeading title={copy.paletteTitle} description={copy.paletteBody} />
          <div id="palette-title" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLORS.map((color) => (
              <div key={color.hex} className="rounded-none border border-line bg-canvas">
                <div className={`flex h-24 items-end justify-between p-4 ${color.className}`}>
                  <span dir="ltr" className="font-mono text-xs font-medium">{color.hex}</span>
                  <span dir="ltr" className="font-mono text-[11px] opacity-80">{color.token}</span>
                </div>
                <p className="px-4 py-3 text-sm font-medium text-ink">{color.name}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="type-title">
          <SectionHeading title={copy.typographyTitle} description={copy.typographyBody} />
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-8 rounded-none border border-line bg-canvas p-6 sm:p-10">
              <div>
                <p className="text-xs font-medium text-muted">
                  Campaign Display · Bebas Neue / IBM Plex Sans Arabic
                </p>
                <p className="display-campaign mt-2 text-ink">{copy.samples.display}</p>
              </div>
              <div className="border-t border-hairline-soft pt-6">
                <p className="text-xs font-medium text-muted">H1 / 32–44px</p>
                <p className="mt-2 text-h1 font-semibold text-ink">{copy.samples.display}</p>
              </div>
              <div className="border-t border-hairline-soft pt-6">
                <p className="text-xs font-medium text-muted">Body / 16px · Inter / IBM Plex Sans Arabic</p>
                <p className="mt-2 max-w-xl text-base leading-7 text-charcoal">{copy.samples.body}</p>
              </div>
              <div className="border-t border-hairline-soft pt-6">
                <p className="text-xs font-medium text-muted">Technical Code · JetBrains Mono</p>
                <p className="tracking-code mt-2 text-base font-medium text-ink">{copy.samples.mono}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-none bg-ink p-6 text-white sm:p-8">
              <div>
                <p className="text-xs font-medium text-stone">Bilingual RTL / LTR Lockup</p>
                <p className="mt-4 font-campaign text-5xl leading-none tracking-tight text-white">
                  WEAR THE LEAGUE
                </p>
                <p className="mt-4 text-3xl font-bold text-white" dir="rtl">
                  ارتدِ الليغا
                </p>
              </div>
              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="text-xs leading-6 text-stone">
                  Bebas Neue · IBM Plex Sans Arabic · Inter
                </p>
                <p className="tracking-code mt-1 text-xs text-stone">
                  JetBrains Mono · CL-2026-4821
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="shape-title">
          <SectionHeading title={copy.shapeTitle} description={copy.shapeBody} />
          <div id="shape-title" className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="flex h-36 items-center justify-center rounded-none border border-line bg-stage p-6 text-sm font-medium text-ink">
              {copy.labels.containerBox}
            </div>
            <div className="flex h-36 items-center justify-center rounded-none border border-line bg-canvas p-6">
              <Button variant="primary" size="md">
                {copy.labels.pillControl}
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="components-title">
          <SectionHeading title={copy.componentsTitle} description={copy.shapeBody} />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-none border border-line bg-canvas p-6 sm:p-8">
              <h3 className="text-lg font-medium text-ink">{copy.buttonsTitle}</h3>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button variant="primary">{copy.labels.primary}</Button>
                <Button variant="secondary">{copy.labels.secondary}</Button>
                <Button variant="outline">{copy.labels.outline}</Button>
                <Button variant="danger">{copy.labels.danger}</Button>
                <Button disabled>{copy.labels.disabled}</Button>
              </div>
              <div className="mt-5 rounded-none bg-ink p-4">
                <Button variant="onImage">{copy.labels.onImage}</Button>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button size="sm">{copy.labels.small}</Button>
                <Button size="md">{copy.labels.medium}</Button>
                <Button size="lg">{copy.labels.large}</Button>
              </div>
            </div>

            <div className="rounded-none border border-line bg-canvas p-6 sm:p-8">
              <h3 className="text-lg font-medium text-ink">{copy.badgesTitle}</h3>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Badge variant="muted">{copy.labels.fan}</Badge>
                <Badge variant="dark">{copy.labels.player}</Badge>
                <Badge variant="success">{copy.labels.success}</Badge>
                <Badge variant="warning">{copy.labels.warning}</Badge>
                <Badge variant="sale">{copy.labels.low}</Badge>
                <Badge variant="outline">{copy.labels.outline}</Badge>
              </div>

              <div className="mt-6 border-t border-hairline-soft pt-5">
                <p className="text-sm font-medium text-ink">{copy.swatchesTitle}</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="size-3 rounded-full bg-canvas ring-2 ring-ink ring-offset-2 ring-offset-canvas" />
                  <span className="size-3 rounded-full border border-line bg-stage" />
                  <span className="size-3 rounded-full bg-ink" />
                  <span className="size-3 rounded-full bg-sale" />
                  <span className="size-3 rounded-full bg-info" />
                </div>
              </div>

              <div className="mt-6 rounded-none bg-stage p-5">
                <p className="text-xs font-semibold text-ink">{dictionary.designSystem.shippingRule}</p>
                <p className="mt-2 text-sm font-medium tabular-nums text-ink">
                  {formatKurus(normalized, FREE_SHIPPING_THRESHOLD_KURUS)} = {copy.labels.free}
                </p>
                <p className="mt-1 text-sm tabular-nums text-muted">
                  &lt; {formatKurus(normalized, FREE_SHIPPING_THRESHOLD_KURUS)} ={" "}
                  {formatKurus(normalized, FLAT_SHIPPING_KURUS)}
                </p>
              </div>
            </div>

            <div className="space-y-5 rounded-none border border-line bg-canvas p-6 sm:p-8">
              <h3 className="text-lg font-medium text-ink">{copy.formsTitle}</h3>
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

            <div className="space-y-4 rounded-none border border-line bg-canvas p-6 sm:p-8">
              <h3 className="text-lg font-medium text-ink">{copy.feedbackTitle}</h3>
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
                <Skeleton className="h-24 rounded-none" />
                <Skeleton className="h-24 rounded-none" />
              </div>
              <EmptyState
                icon={<ShoppingBag className="size-5" />}
                title={copy.labels.emptyTitle}
                description={copy.labels.emptyBody}
                action={<Button size="sm">{copy.labels.emptyAction}</Button>}
              />
            </div>
          </div>

          <div className="mt-6 rounded-none border border-line bg-canvas p-6 sm:p-8">
            <h3 className="text-lg font-medium text-ink">{copy.disclosureTitle}</h3>
            <div className="mt-4 border-b border-line">
              <details className="group border-t border-line py-6" open>
                <summary className="flex cursor-pointer list-none items-center justify-between text-base font-medium text-ink">
                  {copy.samples.disclosureOne}
                  <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                  {copy.samples.disclosureOneBody}
                </p>
              </details>
              <details className="group border-t border-line py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between text-base font-medium text-ink">
                  {copy.samples.disclosureTwo}
                  <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                  {copy.samples.disclosureTwoBody}
                </p>
              </details>
            </div>
          </div>
        </section>

        <section aria-labelledby="shipping-title">
          <SectionHeading title={copy.shippingTitle} description={copy.paletteBody} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_SUBTOTALS.map((subtotal) => {
              const shipping = getShippingKurus(subtotal);
              const remaining = getFreeShippingRemainingKurus(subtotal);
              return (
                <div key={subtotal} className="rounded-none border border-line bg-canvas p-5">
                  <p className="text-xs font-medium text-muted">
                    {copy.labels.subtotal.replace("{amount}", formatKurus(normalized, subtotal))}
                  </p>
                  <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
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
          <SectionHeading title={copy.trackingTitle} description={dictionary.track.subtitle} />
          <div className="mt-8 rounded-none border border-line bg-canvas p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="tracking-code text-2xl font-semibold text-ink">CL-2026-4821</p>
              <Badge variant="dark">{dictionary.track.stages.inTransit}</Badge>
            </div>
            <ol className="mt-8 grid gap-4 sm:grid-cols-5">
              {TRACKING_STAGES.map((stage, index) => {
                const isCurrent = stage === "in_transit";
                return (
                  <li key={stage} className="relative rounded-none border border-line bg-stage p-4">
                    <span
                      className={`font-mono text-xs font-medium tabular-nums ${isCurrent ? "text-ink" : "text-muted"}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className={`mt-2 text-sm font-medium ${isCurrent ? "text-ink" : "text-muted"}`}>
                      {dictionary.track.stages[STAGE_KEYS[stage]]}
                    </p>
                    {isCurrent ? <span className="mt-3 block h-0.5 w-8 rounded-none bg-ink" /> : null}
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
