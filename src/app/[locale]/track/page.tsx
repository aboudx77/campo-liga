import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/track/track-view";
import { Skeleton } from "@/components/ui/skeleton";
import { isValidTrackingCode } from "@/lib/business/tracking";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getTrackedOrder } from "@/lib/services/local/tracking";

type TrackPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ code?: string }>;
};

export async function generateMetadata({ params }: TrackPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.meta.trackTitle,
    description: dictionary.meta.trackDescription,
  };
}

export default async function TrackPage({ params, searchParams }: TrackPageProps) {
  const { locale } = await params;
  const { code } = await searchParams;
  if (!isLocale(locale)) return null;
  const dictionary = getDictionary(locale);

  const normalized = code?.trim().toUpperCase() ?? "";
  const initialTracking = isValidTrackingCode(normalized) ? getTrackedOrder(normalized) : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="eyebrow">CAMPO LIGA · CL-YYYY-XXXX</p>
      <h1 className="mt-3 text-h1 font-bold tracking-tight text-ink">{dictionary.track.title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{dictionary.track.subtitle}</p>
      <div className="mt-10">
        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
              <Skeleton className="h-72 rounded-2xl" />
              <Skeleton className="h-72 rounded-2xl" />
            </div>
          }
        >
          <TrackView
            locale={locale}
            initialCode={normalized}
            initialTracking={initialTracking}
          />
        </Suspense>
      </div>
    </div>
  );
}
