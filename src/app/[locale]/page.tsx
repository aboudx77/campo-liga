import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { HeroKitShowcase, type HeroKitItem } from "@/components/home/hero-kit-showcase";
import { ClubCrest } from "@/components/club-crest";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { getFeaturedProducts, getProduct, lowestPrice } from "@/lib/catalog/products";
import { getClub, CLUBS } from "@/lib/catalog/clubs";
import { kitLabel } from "@/lib/catalog/labels";
import type { Product } from "@/lib/catalog/types";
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

const HERO_SLUGS = [
  "real-madrid-home",
  "barcelona-home",
  "atletico-madrid-home",
  "real-betis-home",
] as const;

const CATEGORY_CARDS = [
  { key: "men", image: "/jerseys/real-betis-home.webp" },
  { key: "women", image: "/jerseys/barcelona-home.webp" },
  { key: "kids", image: "/jerseys/girona-home.webp" },
] as const;

const CLOSING_IMAGE = "/jerseys/atletico-madrid-home.webp";

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);
  const featured = getFeaturedProducts().slice(0, 6);

  const heroItems: HeroKitItem[] = HERO_SLUGS.map((slug) => getProduct(slug))
    .filter((product): product is Product => Boolean(product))
    .map((product) => {
      const club = getClub(product.clubSlug);
      return {
        productSlug: product.slug,
        clubSlug: product.clubSlug,
        clubName: club ? club.name[normalized] : product.name[normalized],
        kitLabel: kitLabel(dictionary, product.kit),
        image: product.image,
        fanPrice: lowestPrice(product, "fan"),
        playerPrice: lowestPrice(product, "player"),
      };
    });

  return (
    <div>
      <HeroKitShowcase
        locale={normalized}
        items={heroItems}
        copy={{
          title: dictionary.home.title,
          subtitle: dictionary.home.subtitle,
          cta: dictionary.home.cta,
          secondaryCta: dictionary.home.secondaryCta,
          switcherLabel: dictionary.home.kitSwitcherLabel,
          viewKit: dictionary.home.viewKit,
          fanLabel: dictionary.common.versions.fan,
          playerLabel: dictionary.common.versions.player,
        }}
      />

      <section className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
        <SectionHeading
          title={dictionary.home.clubsTitle}
          description={dictionary.home.clubsSubtitle}
          action={
            <Link href={`/${normalized}/shop`} className={buttonStyles({ variant: "ghost", size: "sm" })}>
              {dictionary.common.viewAll}
            </Link>
          }
        />
        <ul className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CLUBS.map((club) => (
            <li key={club.slug}>
              <Link
                href={`/${normalized}/shop?club=${club.slug}`}
                className="group flex h-full items-center gap-3.5 rounded-2xl border border-line bg-surface px-4 py-4 transition-colors duration-200 hover:border-ink"
              >
                <ClubCrest club={club} size={44} decorative />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink transition-colors duration-200 group-hover:text-accent">
                    {club.name[normalized]}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted">
                    {club.city[normalized]}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-stage/50">
        <div className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
          <SectionHeading
            title={dictionary.home.featuredTitle}
            description={dictionary.home.featuredSubtitle}
            action={
              <Link
                href={`/${normalized}/shop`}
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                {dictionary.common.viewAll}
              </Link>
            }
          />
          <div className="mt-9 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
        <SectionHeading
          title={dictionary.home.categoriesTitle}
          description={dictionary.home.categoriesSubtitle}
        />
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {CATEGORY_CARDS.map((card) => (
            <Link
              key={card.key}
              href={`/${normalized}/shop?category=${card.key}`}
              className="group overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-200 hover:border-ink"
            >
              <div className="studio-frame relative aspect-[4/5] overflow-hidden">
                <Image
                  src={card.image}
                  alt={dictionary.home[`${card.key}Title`]}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                />
              </div>
              <div className="border-t border-line p-5">
                <h3 className="text-lg font-semibold text-ink">
                  {dictionary.home[`${card.key}Title`]}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {dictionary.home[`${card.key}Body`]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto w-full max-w-7xl px-5 py-section sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <h2 className="text-h2 font-bold tracking-tight">{dictionary.home.compareTitle}</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
                {dictionary.home.compareSubtitle}
              </p>
              <Link
                href={`/${normalized}/shop`}
                className={buttonStyles({ variant: "primary", size: "lg", className: "mt-7" })}
              >
                {dictionary.home.compareCta}
              </Link>
            </div>

            <div className="grid gap-px overflow-hidden rounded-2xl border border-white/12 bg-white/12 sm:grid-cols-2">
              <div className="bg-ink p-6">
                <h3 className="text-lg font-semibold">{dictionary.home.fanTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{dictionary.home.fanBody}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-white/75">
                  {[dictionary.home.fanPoint1, dictionary.home.fanPoint2, dictionary.home.fanPoint3].map(
                    (point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/40" />
                        {point}
                      </li>
                    ),
                  )}
                </ul>
                <p className="mt-6 border-t border-white/12 pt-4 text-sm font-semibold tabular text-white">
                  {dictionary.home.fanPrice}
                </p>
              </div>

              <div className="bg-white/[0.04] p-6">
                <h3 className="text-lg font-semibold">{dictionary.home.playerTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{dictionary.home.playerBody}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-white/75">
                  {[
                    dictionary.home.playerPoint1,
                    dictionary.home.playerPoint2,
                    dictionary.home.playerPoint3,
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/40" />
                      {point}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-white/12 pt-4 text-sm font-semibold tabular text-white">
                  {dictionary.home.playerPrice}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-section sm:px-8 lg:grid-cols-2 lg:items-center">
          <div className="max-w-lg">
            <h2 className="text-h2 font-bold tracking-tight text-ink">
              {dictionary.home.editorialTitle}
            </h2>
            <p className="mt-4 text-sm leading-8 text-muted">{dictionary.home.editorialBody}</p>
            <Link
              href={`/${normalized}/shop`}
              className={buttonStyles({ variant: "dark", size: "md", className: "mt-7" })}
            >
              {dictionary.home.editorialCta}
            </Link>
          </div>
          <div className="studio-frame relative mx-auto aspect-[4/5] w-full max-w-lg overflow-hidden rounded-2xl">
            <Image
              src={CLOSING_IMAGE}
              alt={dictionary.home.editorialTitle}
              fill
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
