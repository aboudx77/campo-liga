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
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-h1 font-semibold text-ink">{dictionary.track.title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{dictionary.track.subtitle}</p>
        </header>
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="space-y-6">
                <Skeleton className="mx-auto h-36 max-w-2xl rounded-none" />
                <Skeleton className="h-72 rounded-none" />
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
    </div>
  );
}
