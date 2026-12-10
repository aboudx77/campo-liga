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
    <div className="bg-canvas">
      <article className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,48rem)_320px] lg:justify-between">
          <div>
            <h1 className="max-w-2xl text-h1 font-semibold text-ink">{title}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{intro}</p>

            <div className="mt-10 space-y-10 border-t border-line pt-10">
              {sections.map((section, index) => (
                <section
                  key={section.title}
                  className="grid gap-3 border-b border-hairline-soft pb-8 last:border-b-0 last:pb-0 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-5"
                >
                  <span className="font-mono text-sm font-medium tabular-nums text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="text-xl font-medium text-ink">{section.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-charcoal">{section.body}</p>
                  </div>
                </section>
              ))}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-none border border-line bg-stage p-6">
              <p className="text-xs font-semibold text-ink">{asideTitle}</p>
              <p className="mt-2 text-xs leading-6 text-muted">{lastUpdated}</p>
              <nav
                aria-label={asideTitle}
                className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-sm font-medium"
              >
                <a className="text-ink transition-colors duration-150 hover:text-charcoal hover:underline underline-offset-4" href={otherHref}>
                  {otherLabel}
                </a>
                <a className="text-ink transition-colors duration-150 hover:text-charcoal hover:underline underline-offset-4" href={backHref}>
                  {backToShop}
                </a>
              </nav>
            </div>

            <div className="rounded-none bg-ink p-6 text-white">
              <p className="text-xs font-semibold text-white">{helpTitle}</p>
              <p className="mt-3 text-sm leading-7 text-stone">{helpBody}</p>
              <a
                className="mt-4 inline-block text-sm font-medium text-white underline underline-offset-4 hover:text-stage"
                href="mailto:support@campoliga.example"
              >
                support@campoliga.example
              </a>
            </div>

            <p className="text-center text-xs text-muted">
              {locale === "ar" ? "نسخة عرض تجريبي" : "Portfolyo demosu"}
            </p>
          </aside>
        </div>
      </article>
    </div>
  );
}
