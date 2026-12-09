import type { Locale } from "@/lib/i18n/config";

type PolicySection = {
  title: string;
  body: string;
};

type PolicyLayoutProps = {
  locale: Locale;
  title: string;
  intro: string;
  sections: readonly PolicySection[];
  lastUpdated: string;
  backToShop: string;
  backHref: string;
  otherLabel: string;
  otherHref: string;
  helpTitle: string;
  helpBody: string;
  asideTitle: string;
};

export function PolicyLayout({
  locale,
  title,
  intro,
  sections,
  lastUpdated,
  backToShop,
  backHref,
  otherLabel,
  otherHref,
  helpTitle,
  helpBody,
  asideTitle,
}: PolicyLayoutProps) {
  return (
    <article className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
            CAMPO LIGA · {lastUpdated}
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted">{intro}</p>

          <div className="mt-12 space-y-10 border-t border-line pt-10">
            {sections.map((section, index) => (
              <section
                key={section.title}
                className="grid gap-3 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-5"
              >
                <span className="font-mono text-sm font-medium tabular-nums text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-ink">{section.title}</h2>
                  <p className="mt-2 max-w-2xl text-[15px] leading-8 text-muted">{section.body}</p>
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              {asideTitle}
            </p>
            <p className="mt-3 text-sm leading-7 text-muted">{lastUpdated}</p>
            <nav
              aria-label={asideTitle}
              className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-sm font-semibold"
            >
              <a className="text-ink transition-colors hover:text-accent" href={otherHref}>
                {otherLabel}
              </a>
              <a className="text-ink transition-colors hover:text-accent" href={backHref}>
                {backToShop}
              </a>
            </nav>
          </div>

          <div className="mt-4 rounded-2xl bg-ink p-6 text-white">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">
              {helpTitle}
            </p>
            <p className="mt-3 text-sm leading-7 text-white/75">{helpBody}</p>
            <a
              className="mt-4 inline-block text-sm font-semibold text-white underline decoration-accent decoration-2 underline-offset-4"
              href="mailto:support@campoliga.example"
            >
              support@campoliga.example
            </a>
          </div>

          <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {locale === "ar" ? "عرض تجريبي · CAMPO LIGA" : "DEMO · CAMPO LIGA"}
          </p>
        </aside>
      </div>
    </article>
  );
}
