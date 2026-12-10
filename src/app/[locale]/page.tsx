import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  MapPin,
  PackageSearch,
  Shirt,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { getFeaturedProducts, lowestPrice } from "@/lib/catalog/products";
import { CLUBS } from "@/lib/catalog/clubs";
import { formatKurus } from "@/lib/business/pricing";
import { FREE_SHIPPING_THRESHOLD_KURUS } from "@/lib/business/shipping";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.meta.homeTitle,
    description: dictionary.meta.homeDescription,
  };
}

const HERO_FEATURED = "/jerseys/real-madrid-home.webp";
const HERO_SECONDARY = "/jerseys/barcelona-away.webp";
const HERO_EDITORIAL = "/jerseys/atletico-madrid-home.webp";

const CATEGORY_CARDS = [
  { key: "men", image: "/jerseys/real-betis-home.webp", href: "men" },
  { key: "women", image: "/jerseys/barcelona-home.webp", href: "women" },
  { key: "kids", image: "/jerseys/girona-home.webp", href: "kids" },
] as const;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);
  const featured = getFeaturedProducts().slice(0, 6);
  const heroProduct = featured[0];
  const Arrow = normalized === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="hairline-grid absolute inset-0 opacity-70" />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              {dictionary.home.eyebrow}
            </p>
            <h1 className="mt-6 text-balance text-display font-extrabold text-ink">
              {dictionary.home.title}
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-8 text-muted">
              {dictionary.home.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={`/${normalized}/shop`} className={buttonStyles({ size: "lg" })}>
                {dictionary.home.cta}
                <Arrow aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href={`/${normalized}/track`}
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                <PackageSearch aria-hidden="true" className="size-4" />
                {dictionary.home.secondaryCta}
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                { value: "10", label: dictionary.home.clubsEyebrow },
                { value: "22", label: dictionary.home.categoriesEyebrow },
                { value: "616", label: dictionary.shop.allSizes },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold tabular text-ink">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="stage-spotlight relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line sm:aspect-[5/5]">
              <span className="absolute start-6 top-6 z-10 rounded-full bg-ink px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white">
                {dictionary.home.eyebrow}
              </span>
              <Image
                src={HERO_FEATURED}
                alt={dictionary.home.featuredTitle}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-contain p-10 drop-shadow-[0_30px_45px_rgba(17,19,24,0.18)]"
              />
              <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 rounded-2xl border border-white/70 bg-surface/85 px-5 py-4 backdrop-blur">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    {dictionary.common.versions.fan} / {dictionary.common.versions.player}
                  </p>
                  <p className="mt-1 text-sm font-bold tabular text-ink">
                    {formatKurus(normalized, heroProduct ? lowestPrice(heroProduct, "fan") : 79_000)} —{" "}
                    {formatKurus(normalized, heroProduct ? lowestPrice(heroProduct, "player") : 119_000)}
                  </p>
                </div>
                <Badge variant="accent">{dictionary.product.freeShippingIncluded}</Badge>
              </div>
            </div>

            <div className="absolute -bottom-6 start-4 hidden w-40 rotate-[-4deg] overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-card sm:block">
              <Image
                src={HERO_SECONDARY}
                alt=""
                width={160}
                height={180}
                className="h-32 w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-label={dictionary.home.trust1Title} className="border-b border-line bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-8 sm:grid-cols-3 sm:px-8">
          {[
            { icon: Truck, title: dictionary.home.trust1Title, body: dictionary.home.trust1Body },
            { icon: Shirt, title: dictionary.home.trust2Title, body: dictionary.home.trust2Body },
            { icon: MapPin, title: dictionary.home.trust3Title, body: dictionary.home.trust3Body },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-stage text-ink">
                <item.icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
                <p className="mt-1 text-xs leading-6 text-muted">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
        <SectionHeading
          eyebrow={dictionary.home.clubsEyebrow}
          title={dictionary.home.clubsTitle}
          description={dictionary.home.clubsSubtitle}
          action={
            <Link href={`/${normalized}/shop`} className={buttonStyles({ variant: "ghost", size: "sm" })}>
              {dictionary.common.viewAll}
              <Arrow aria-hidden="true" className="size-4" />
            </Link>
          }
        />
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CLUBS.map((club) => (
            <li key={club.slug}>
              <Link
                href={`/${normalized}/shop?club=${club.slug}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-ink"
              >
                <span
                  aria-hidden="true"
                  className="grid size-11 place-items-center rounded-xl font-mono text-[11px] font-bold tracking-wider text-white"
                  style={{ backgroundColor: club.primaryHex, color: club.slug === "villarreal" ? "#111318" : "#fff" }}
                >
                  {club.shortCode}
                </span>
                <span className="mt-6 block">
                  <span className="block text-sm font-semibold leading-6 text-ink transition-colors group-hover:text-accent">
                    {club.name[normalized]}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">{club.city[normalized]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-stage/60">
        <div className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
          <SectionHeading
            eyebrow={dictionary.home.categoriesEyebrow}
            title={dictionary.home.categoriesTitle}
            description={dictionary.home.categoriesSubtitle}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {CATEGORY_CARDS.map((card) => (
              <Link
                key={card.key}
                href={`/${normalized}/shop?category=${card.href}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={card.image}
                    alt={dictionary.home[`${card.key}Title`]}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-6 transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-line p-5">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-ink">
                      {dictionary.home[`${card.key}Title`]}
                    </h3>
                    <p className="mt-1 text-xs leading-6 text-muted">
                      {dictionary.home[`${card.key}Body`]}
                    </p>
                  </div>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                    <Arrow aria-hidden="true" className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
        <SectionHeading
          eyebrow={dictionary.home.featuredEyebrow}
          title={dictionary.home.featuredTitle}
          description={dictionary.home.featuredSubtitle}
          action={
            <Link href={`/${normalized}/shop`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              {dictionary.common.viewAll}
            </Link>
          }
        />
        <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product, index) => (
            <ProductCard
              key={product.slug}
              product={product}
              locale={normalized}
              dictionary={dictionary}
              priority={index < 3}
            />
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-ink text-white">
        <div className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
                {dictionary.home.compareEyebrow}
              </p>
              <h2 className="mt-3 text-h2 font-bold tracking-tight">{dictionary.home.compareTitle}</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/65">{dictionary.home.compareSubtitle}</p>
              <Link
                href={`/${normalized}/shop`}
                className={buttonStyles({ variant: "primary", size: "lg", className: "mt-7" })}
              >
                {dictionary.home.compareCta}
                <Arrow aria-hidden="true" className="size-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{dictionary.home.fanTitle}</h3>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/70">
                    {dictionary.home.fanBadge}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-6 text-white/60">{dictionary.home.fanBody}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-white/75">
                  {[dictionary.home.fanPoint1, dictionary.home.fanPoint2, dictionary.home.fanPoint3].map(
                    (point) => (
                      <li key={point} className="flex items-start gap-2">
                        <BadgeCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-white/45" />
                        {point}
                      </li>
                    ),
                  )}
                </ul>
                <p className="mt-6 border-t border-white/10 pt-4 font-mono text-sm tabular text-white">
                  {formatKurus(normalized, 79_000)}+
                </p>
              </div>

              <div className="rounded-2xl border border-accent/40 bg-accent/10 p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{dictionary.home.playerTitle}</h3>
                  <Sparkles aria-hidden="true" className="size-4 text-white/70" />
                </div>
                <p className="mt-3 text-xs leading-6 text-white/60">{dictionary.home.playerBody}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-white/75">
                  {[
                    dictionary.home.playerPoint1,
                    dictionary.home.playerPoint2,
                    dictionary.home.playerPoint3,
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <BadgeCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-white/45" />
                      {point}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-white/10 pt-4 font-mono text-sm tabular text-white">
                  {formatKurus(normalized, 119_000)}+
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-4 px-5 py-section sm:px-8 lg:grid-cols-2">
        <div className="card-surface flex flex-col justify-between overflow-hidden p-6 sm:p-8">
          <div>
            <p className="eyebrow">{dictionary.home.shippingTitle}</p>
            <h2 className="mt-3 text-h3 font-bold tracking-tight text-ink">
              {formatKurus(normalized, FREE_SHIPPING_THRESHOLD_KURUS)}+ = {dictionary.common.free}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-muted">{dictionary.home.shippingBody}</p>
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Truck aria-hidden="true" className="size-4 text-accent" />
              {dictionary.home.trust1Title}
            </div>
            <Link href={`/${normalized}/policies/shipping`} className="text-xs font-semibold text-accent hover:underline">
              {dictionary.home.shippingCta}
            </Link>
          </div>
        </div>

        <div className="card-surface flex flex-col justify-between overflow-hidden p-6 sm:p-8">
          <div>
            <p className="eyebrow">{dictionary.home.trackingTitle}</p>
            <h2 className="mt-3 text-h3 font-bold tracking-tight text-ink">{dictionary.track.title}</h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-muted">{dictionary.home.trackingBody}</p>
            <p className="mt-5 inline-flex rounded-full border border-line bg-stage px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-ink">
              CL-2026-4821
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <PackageSearch aria-hidden="true" className="size-4 text-accent" />
              {dictionary.home.trackingCta}
            </div>
            <Link href={`/${normalized}/track`} className="text-xs font-semibold text-accent hover:underline">
              {dictionary.track.button}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-section sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="max-w-lg">
            <p className="eyebrow">{dictionary.home.editorialEyebrow}</p>
            <h2 className="mt-3 text-h2 font-bold tracking-tight text-ink">{dictionary.home.editorialTitle}</h2>
            <p className="mt-4 text-sm leading-8 text-muted">{dictionary.home.editorialBody}</p>
            <Link href={`/${normalized}/shop`} className={buttonStyles({ variant: "dark", size: "md", className: "mt-7" })}>
              {dictionary.home.editorialCta}
              <Arrow aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-line bg-stage">
            <Image
              src={HERO_EDITORIAL}
              alt={dictionary.home.editorialTitle}
              width={720}
              height={540}
              className="h-full w-full object-contain p-8"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
