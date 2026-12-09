import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: `${dictionary.brand.name} — ${dictionary.home.title}`,
    description: dictionary.home.subtitle,
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const dictionary = getDictionary(locale);

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at 50% 35%, black 20%, transparent 72%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
        <div className="max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            <span className="size-1.5 rounded-full bg-accent" />
            {dictionary.home.eyebrow}
          </p>
          <h1 className="text-balance text-6xl font-extrabold leading-[0.95] tracking-[-0.04em] text-ink sm:text-7xl lg:text-8xl">
            {dictionary.home.title}
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted">
            {dictionary.home.subtitle}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={`/${locale}/shop`}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              {dictionary.home.cta}
              <span aria-hidden="true">←</span>
            </a>
            <a
              href={`/${locale}/track`}
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-7 py-3.5 text-sm font-bold text-ink transition-colors hover:border-ink"
            >
              {dictionary.home.secondaryCta}
            </a>
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs font-medium text-muted">
            <span className="size-2 rounded-full bg-success" />
            {dictionary.common.freeShipping}
          </p>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border border-line bg-stage">
          <div
            aria-hidden="true"
            className="absolute inset-x-10 bottom-0 top-16 rounded-t-[45%] bg-[radial-gradient(circle_at_50%_20%,#ffffff_0%,#ffffff_38%,transparent_72%)]"
          />
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                Bernabéu Editorial
              </span>
              <span className="mt-3 text-[92px] font-extrabold leading-none tracking-[-0.06em] text-ink/90">
                10
              </span>
              <span className="mt-1 text-sm font-semibold text-ink">LaLiga Clubs</span>
            </div>
          </div>
          <div className="absolute inset-x-6 bottom-6 flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-5 py-4 backdrop-blur">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Fan / Player
              </p>
              <p className="mt-1 text-sm font-bold text-ink">790 ₺ — 1.350 ₺</p>
            </div>
            <span className="rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              8–10 Clubs
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
