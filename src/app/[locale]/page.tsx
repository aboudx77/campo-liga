import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ClubRail } from "@/components/home/club-rail";
import { HeroKitShowcase, type HeroKitItem } from "@/components/home/hero-kit-showcase";
import { ProductCard } from "@/components/product-card";
import { buttonStyles } from "@/components/ui/button";
import { getFeaturedProducts, getProduct, lowestPrice } from "@/lib/catalog/products";
import { getClub, CLUBS } from "@/lib/catalog/clubs";
import { kitLabel, versionLabel } from "@/lib/catalog/labels";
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

const HERO_CLUB_SLOTS = [
  { slug: "real-madrid-home", campaignImage: "/campaigns/campaign-men.webp" },
  { slug: "barcelona-home", campaignImage: "/campaigns/campaign-women.webp" },
  { slug: "atletico-madrid-home", campaignImage: "/campaigns/campaign-kids.webp" },
  { slug: "real-betis-home", campaignImage: "/campaigns/campaign-fan.webp" },
] as const;

const AUDIENCE_TILES = [
  { key: "men", image: "/campaigns/campaign-men.webp" },
  { key: "women", image: "/campaigns/campaign-women.webp" },
  { key: "kids", image: "/campaigns/campaign-kids.webp" },
] as const;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);
  const featured = getFeaturedProducts().slice(0, 6);

  const heroItems: HeroKitItem[] = HERO_CLUB_SLOTS.flatMap((slot) => {
    const product = getProduct(slot.slug);
    if (!product) return [];
    const club = getClub(product.clubSlug);
    return [
      {
        productSlug: product.slug,
        clubSlug: product.clubSlug,
        clubName: club ? club.name[normalized] : product.name[normalized],
        kitLabel: kitLabel(dictionary, product.kit),
        image: product.image,
        campaignImage: slot.campaignImage,
        fanPrice: lowestPrice(product, "fan"),
        playerPrice: lowestPrice(product, "player"),
      },
    ];
  });

  const editorialTiles = [
    {
      href: `/${normalized}/shop?version=player`,
      image: "/campaigns/campaign-player.webp",
      title: dictionary.home.playerTitle,
      body: dictionary.home.playerBody,
      cta: dictionary.home.shopPlayer,
    },
    {
      href: `/${normalized}/shop?version=fan`,
      image: "/campaigns/campaign-fan.webp",
      title: dictionary.home.fanTitle,
      body: dictionary.home.fanBody,
      cta: dictionary.home.shopFan,
    },
  ];

  const disclosureRows = [
    {
      title: dictionary.home.fanTitle,
      body: `${dictionary.home.fanBody} ${dictionary.home.fanPoint1}. ${dictionary.home.fanPoint2}. ${dictionary.home.fanPrice}.`,
      defaultOpen: true,
    },
    {
      title: dictionary.home.playerTitle,
      body: `${dictionary.home.playerBody} ${dictionary.home.playerPoint1}. ${dictionary.home.playerPoint2}. ${dictionary.home.playerPrice}.`,
      defaultOpen: false,
    },
    {
      title: dictionary.home.specSizingTitle,
      body: dictionary.home.specSizingBody,
      defaultOpen: false,
    },
    {
      title: dictionary.home.specCareTitle,
      body: dictionary.home.specCareBody,
      defaultOpen: false,
    },
  ];

  return (
    <div className="space-y-12 md:space-y-16">
      <HeroKitShowcase
        locale={normalized}
        items={heroItems}
        copy={{
          title: dictionary.home.title,
          subtitle: dictionary.home.subtitle,
          cta: dictionary.home.cta,
          switcherLabel: dictionary.home.kitSwitcherLabel,
          viewKit: dictionary.home.viewKit,
          playerLabel: versionLabel(dictionary, "player"),
        }}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {editorialTiles.map((tile) => (
            <div
              key={tile.href}
              className="group relative aspect-[4/5] overflow-hidden rounded-none bg-stage"
            >
              <Image
                src={tile.image}
                alt={tile.title}
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-stage via-stage/85 to-transparent p-6 pt-20 sm:p-8 sm:pt-24 lg:p-10">
                <h2 className="text-h2 font-medium text-ink">{tile.title}</h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal">{tile.body}</p>
                <div className="mt-5">
                  <Link href={tile.href} className={buttonStyles({ variant: "primary", size: "md" })}>
                    {tile.cta}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ClubRail
        locale={normalized}
        clubs={CLUBS}
        title={dictionary.home.clubsTitle}
        prevLabel={dictionary.home.prevClubs}
        nextLabel={dictionary.home.nextClubs}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-h2 font-medium text-ink">{dictionary.home.featuredTitle}</h2>
          <Link
            href={`/${normalized}/shop`}
            className="shrink-0 border-b border-ink pb-0.5 text-sm font-medium text-ink transition-colors duration-150 hover:text-charcoal"
          >
            {dictionary.common.viewAll}
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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

      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {AUDIENCE_TILES.map((tile) => {
            const label = dictionary.home[`${tile.key}Title`];
            return (
              <Link
                key={tile.key}
                href={`/${normalized}/shop?category=${tile.key}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-none bg-stage"
              >
                <Image
                  src={tile.image}
                  alt={label}
                  fill
                  quality={90}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-stage/90 via-transparent to-transparent p-6 pt-20">
                  <span className={buttonStyles({ variant: "primary", size: "md" })}>{label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] bg-canvas px-4 pb-16 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <h2 className="text-h2 font-medium text-ink">{dictionary.home.compareTitle}</h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
              {dictionary.home.compareSubtitle}
            </p>
            <div className="mt-6">
              <Link
                href={`/${normalized}/shop`}
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                {dictionary.home.compareCta}
              </Link>
            </div>
          </div>

          <div>
            {disclosureRows.map((row) => (
              <details
                key={row.title}
                open={row.defaultOpen || undefined}
                className="group border-t border-line py-5 last:border-b"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink [&::-webkit-details-marker]:hidden">
                  <span>{row.title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-ink transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{row.body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
