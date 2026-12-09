"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

function resolveLocale(pathname: string | null): Locale {
  const candidate = pathname?.split("/")[1];
  return candidate === "tr" ? "tr" : "ar";
}

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const locale = resolveLocale(pathname);
  const dictionary = getDictionary(locale);

  useEffect(() => {
    console.error("CAMPO LIGA route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-7xl items-center px-5 py-16 sm:px-8">
      <div className="max-w-2xl">
        <p className="eyebrow">CAMPO LIGA · 500</p>
        <div className="mt-6 flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent">
          <AlertTriangle aria-hidden="true" className="size-6" />
        </div>
        <h1 className="mt-6 text-h1 font-bold text-ink">{dictionary.errors.serverErrorTitle}</h1>
        <p className="mt-4 text-[15px] leading-8 text-muted">
          {dictionary.errors.serverErrorBody}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset}>
            <RotateCcw aria-hidden="true" className="size-4" />
            {dictionary.common.tryAgain}
          </Button>
          <a
            href={`/${locale}`}
            className="inline-flex h-11 items-center justify-center rounded-full border border-ink/25 px-5 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
          >
            {dictionary.common.backHome}
          </a>
        </div>
        {error.digest ? (
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            DIGEST · {error.digest}
          </p>
        ) : null}
      </div>
    </div>
  );
}
