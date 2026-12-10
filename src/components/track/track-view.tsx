"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  Circle,
  Clock,
  MapPin,
  PackageSearch,
  Search,
  Truck,
} from "lucide-react";
import { JerseyImage } from "@/components/jersey-image";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DEMO_TRACKING_CODES,
  TRACKING_STAGES,
  isValidTrackingCode,
  normalizeTrackingCode,
  statusToStage,
  type OrderLifecycleStatus,
} from "@/lib/business/tracking";
import { formatDate, formatDateTime } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { TrackedOrder } from "@/lib/services/local/tracking";
import { cn } from "@/lib/utils/cn";

type TrackViewProps = {
  locale: Locale;
  initialCode?: string;
  initialTracking?: TrackedOrder | null;
};

export function TrackView({ locale, initialCode = "", initialTracking = null }: TrackViewProps) {
  const dictionary = getDictionary(locale);

  const [code, setCode] = useState(initialCode);
  const [tracked, setTracked] = useState<TrackedOrder | null>(initialTracking);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<"notFound" | "invalid" | "server" | null>(
    initialCode && isValidTrackingCode(initialCode) && !initialTracking ? "notFound" : null,
  );

  const lookup = useCallback(async (rawCode: string) => {
    const normalized = normalizeTrackingCode(rawCode);
    setError(null);
    setTracked(null);

    if (!isValidTrackingCode(normalized)) {
      setError("invalid");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/track?code=${encodeURIComponent(normalized)}`, {
        cache: "no-store",
      });
      if (response.status === 404) {
        setError("notFound");
        return;
      }
      if (!response.ok) {
        setError("server");
        return;
      }
      const data = (await response.json()) as { tracking: TrackedOrder };
      setTracked(data.tracking);
    } catch {
      setError("server");
    } finally {
      setLoading(false);
    }
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void lookup(code);
  };

  const currentStage = tracked ? statusToStage(tracked.status as OrderLifecycleStatus) : null;
  const currentIndex = currentStage ? TRACKING_STAGES.indexOf(currentStage) : -1;
  const currentStageKey = currentStage === "in_transit" ? "inTransit" : currentStage;

  return (
    <div className="space-y-10">
      <form
        onSubmit={submit}
        className="mx-auto max-w-2xl border-b border-hairline-soft pb-8"
      >
        <label htmlFor="track-code" className="block text-center text-sm font-medium text-ink">
          {dictionary.track.codeLabel}
        </label>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              id="track-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={dictionary.track.codePlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="tracking-code h-12 w-full rounded-[24px] border border-transparent bg-stage ps-11 pe-4 text-sm uppercase text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:bg-canvas"
              dir="ltr"
            />
          </div>
          <Button type="submit" size="md" className="shrink-0" disabled={loading}>
            <PackageSearch aria-hidden="true" className="size-4" />
            {loading ? dictionary.common.loading : dictionary.track.button}
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-muted">
            {dictionary.track.demoCodes}
          </span>
          {DEMO_TRACKING_CODES.map((demo) => (
            <button
              key={demo}
              type="button"
              onClick={() => {
                setCode(demo);
                void lookup(demo);
              }}
              className="rounded-full border border-line bg-canvas px-4 py-1.5 font-mono text-xs tracking-[0.06em] text-ink transition-colors duration-150 hover:border-ink hover:bg-stage"
            >
              {demo}
            </button>
          ))}
        </div>
      </form>

      {error ? (
        <Alert variant={error === "server" ? "error" : "warning"} title={dictionary.track.notFound}>
          <p>
            {error === "invalid"
              ? dictionary.track.notFoundBody
              : error === "server"
                ? dictionary.errors.serverErrorBody
                : dictionary.track.notFoundBody}
          </p>
          <Link href={`/${locale}/account`} className="mt-2 inline-block font-semibold underline">
            {dictionary.nav.account}
          </Link>
        </Alert>
      ) : null}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 rounded-none" />
          <Skeleton className="h-60 rounded-none" />
        </div>
      ) : null}

      {tracked ? (
        <div className="space-y-6">
          <div className="rounded-none bg-ink p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-stone">
                  {dictionary.track.orderNumber} #{tracked.orderNumber}
                </p>
                <p className="tracking-code mt-2 text-3xl font-semibold">{tracked.trackingCode}</p>
                <p className="mt-2 text-xs text-stone">
                  {dictionary.track.placedAt}: {formatDate(locale, tracked.placedAt)}
                </p>
              </div>
              <Badge variant="onImage" className="px-3.5 py-1.5 text-xs">
                {currentStageKey
                  ? dictionary.track.stages[currentStageKey as keyof typeof dictionary.track.stages]
                  : dictionary.track.status}
              </Badge>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-3">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-stone">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  {dictionary.track.currentLocation}
                </dt>
                <dd className="mt-1 text-sm font-medium">{tracked.currentLocation ?? tracked.destinationCity}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-stone">
                  <Clock aria-hidden="true" className="size-3.5" />
                  {dictionary.track.lastUpdate}
                </dt>
                <dd className="mt-1 text-sm font-medium">{formatDateTime(locale, tracked.lastUpdate)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-stone">
                  <Truck aria-hidden="true" className="size-3.5" />
                  {dictionary.track.estimatedDelivery}
                </dt>
                <dd className="mt-1 text-sm font-medium">{formatDate(locale, tracked.estimatedDelivery)}</dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded-none border border-line bg-canvas p-6">
              <h2 className="text-base font-medium text-ink">{dictionary.track.timelineTitle}</h2>
              <ol className="mt-6">
                {TRACKING_STAGES.map((stage, index) => {
                  const event = tracked.events.find((entry) => entry.stage === stage);
                  const completed = index <= currentIndex;
                  const active = index === currentIndex;
                  const key = stage === "in_transit" ? "inTransit" : stage;
                  return (
                    <li key={stage} className="relative flex gap-4 pb-7 last:pb-0">
                      {index < TRACKING_STAGES.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute start-[13px] top-7 h-[calc(100%-1.5rem)] w-px",
                            completed ? "bg-ink" : "bg-hairline-soft",
                          )}
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative z-10 grid size-7 shrink-0 place-items-center rounded-full border",
                          active
                            ? "border-ink bg-ink text-white"
                            : completed
                              ? "border-ink bg-stage text-ink"
                              : "border-line bg-canvas text-muted",
                        )}
                      >
                        {completed && !active ? (
                          <Check aria-hidden="true" className="size-3.5" />
                        ) : (
                          <Circle aria-hidden="true" className="size-2.5 fill-current" />
                        )}
                      </span>
                      <div className={cn("min-w-0 flex-1", !completed && "opacity-60")}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className={cn("text-sm font-medium", active ? "text-ink" : "text-charcoal")}>
                            {dictionary.track.stages[key as keyof typeof dictionary.track.stages]}
                          </p>
                          {event ? (
                            <p className="text-xs tabular-nums text-muted">
                              {formatDateTime(locale, event.occurredAt)}
                            </p>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-6 text-muted">
                          {event?.note ??
                            dictionary.track.stageNotes[key as keyof typeof dictionary.track.stageNotes]}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                          <MapPin aria-hidden="true" className="size-3" />
                          {event?.location ?? tracked.destinationCity}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="space-y-4">
              <div className="rounded-none border border-line bg-canvas p-6">
                <h2 className="text-base font-medium text-ink">{dictionary.track.orderSummary}</h2>
                <ul className="mt-3 divide-y divide-hairline-soft">
                  {tracked.items.map((item) => {
                    const name = locale === "ar" ? item.nameAr : item.nameTr;
                    return (
                      <li key={item.sku} className="flex items-center gap-3 py-3">
                        <div className="w-14 shrink-0">
                          <JerseyImage
                            src={item.image}
                            alt={name}
                            clubSlug={item.clubSlug}
                            sizes="56px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-medium leading-5 text-ink">{name}</p>
                          <p className="text-[11px] text-muted">
                            {item.size} × {item.quantity}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 border-t border-hairline-soft pt-3 text-xs text-muted">
                  {dictionary.track.shippingAddress}: {tracked.destinationCity}
                </p>
              </div>

              <div className="rounded-none bg-stage p-6">
                <h2 className="text-sm font-medium text-ink">{dictionary.track.needHelp}</h2>
                <p className="mt-2 text-xs leading-6 text-muted">{dictionary.track.needHelpBody}</p>
                <Link
                  href={`/${locale}/policies/shipping`}
                  className={buttonStyles({ variant: "outline", size: "sm", className: "mt-4 w-full" })}
                >
                  {dictionary.footer.shippingPolicy}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : !loading ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-none bg-stage p-6">
            <p className="tracking-code text-xs font-medium text-muted">CL-YYYY-XXXX</p>
            <p className="mt-2 text-base font-medium text-ink">{dictionary.track.codeLabel}</p>
            <p className="mt-1 text-xs leading-6 text-muted">{dictionary.track.demoCodes}</p>
          </div>
          <div className="rounded-none border border-line bg-canvas p-6">
            <h2 className="text-sm font-medium text-ink">{dictionary.track.needHelp}</h2>
            <p className="mt-2 text-xs leading-6 text-muted">{dictionary.track.needHelpBody}</p>
            <Link
              href={`/${locale}/policies/shipping`}
              className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-4 w-full" })}
            >
              {dictionary.footer.shippingPolicy}
            </Link>
          </div>
        </div>
      ) : null}

      {!tracked && !loading ? (
        <EmptyState
          className="bg-canvas"
          icon={<PackageSearch aria-hidden="true" className="size-5" />}
          title={dictionary.track.title}
          description={dictionary.track.subtitle}
        />
      ) : null}
    </div>
  );
}
