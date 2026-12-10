"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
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
    <div className="bg-canvas">
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-none border-t border-b border-line py-12">
          <div className="flex size-14 items-center justify-center rounded-full bg-stage text-sale">
            <AlertTriangle aria-hidden="true" className="size-6" />
          </div>
          <h1 className="mt-6 text-h1 font-semibold text-ink">{dictionary.errors.serverErrorTitle}</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
            {dictionary.errors.serverErrorBody}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={reset}>
              <RotateCcw aria-hidden="true" className="size-4" />
              {dictionary.common.tryAgain}
            </Button>
            <a href={`/${locale}`} className={buttonStyles({ variant: "outline", size: "md" })}>
              {dictionary.common.backHome}
            </a>
          </div>
          {error.digest ? (
            <p className="mt-8 font-mono text-xs text-muted">
              {error.digest}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
