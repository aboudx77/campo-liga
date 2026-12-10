"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, MapPin, PackageSearch, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { TRACKING_STAGES, statusToStage, type OrderLifecycleStatus } from "@/lib/business/tracking";
import { formatKurus } from "@/lib/business/pricing";
import { formatDateTime } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

export type AdminOrderRow = {
  id: string;
  orderNumber: number;
  status: OrderLifecycleStatus;
  trackingCode: string;
  placedAt: string;
  totalKurus: number;
  itemsCount: number;
  customerName: string;
  customerCity: string;
  customerEmail: string;
  currentLocation: string | null;
  lastUpdate: string | null;
};

export function AdminOrders({ locale, orders }: { locale: Locale; orders: AdminOrderRow[] }) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [stage, setStage] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!normalized) return true;
      return (
        String(order.orderNumber).includes(normalized) ||
        order.trackingCode.toLowerCase().includes(normalized) ||
        order.customerName.toLowerCase().includes(normalized) ||
        order.customerEmail.toLowerCase().includes(normalized)
      );
    });
  }, [orders, query, status]);

  const toggle = (order: AdminOrderRow) => {
    setMessage(null);
    if (expanded === order.id) {
      setExpanded(null);
      return;
    }
    const current = statusToStage(order.status);
    const next = current ? TRACKING_STAGES[TRACKING_STAGES.indexOf(current) + 1] : undefined;
    setExpanded(order.id);
    setStage(next ?? "");
    setLocation(order.currentLocation ?? "");
    setNote("");
  };

  const submit = async (event: FormEvent, order: AdminOrderRow) => {
    event.preventDefault();
    if (!stage || !location.trim()) return;
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/shipment`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ stage, location: location.trim(), note: note.trim() }),
      });
      if (!response.ok) {
        setMessage({ tone: "error", text: dictionary.errors.serverErrorBody });
        return;
      }
      setMessage({ tone: "success", text: dictionary.admin.shipmentUpdated });
      setExpanded(null);
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: dictionary.errors.serverErrorBody });
    } finally {
      setPending(false);
    }
  };

  return (
    <section id="orders" aria-labelledby="admin-orders-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="admin-orders-title" className="text-h3 font-bold tracking-tight text-ink">
            {dictionary.admin.ordersTitle}
          </h2>
          <p className="mt-1 text-xs leading-6 text-muted">{dictionary.admin.ordersSubtitle}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-64">
            <PackageSearch
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dictionary.admin.searchOrders}
              aria-label={dictionary.admin.searchOrders}
              className="ps-9"
            />
          </div>
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label={dictionary.admin.stage}
            className="w-auto"
          >
            <option value="all">{dictionary.admin.allStatuses}</option>
            {Object.entries(dictionary.account.orderStatus).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {message ? (
        <p
          role="status"
          className={cn(
            "mt-4 rounded-xl border px-4 py-3 text-xs font-medium",
            message.tone === "success"
              ? "border-success/25 bg-success/5 text-success"
              : "border-error/25 bg-error/5 text-error",
          )}
        >
          {message.text}
        </p>
      ) : null}

      <ul className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
            {dictionary.admin.noOrders}
          </li>
        ) : null}

        {filtered.map((order) => {
          const currentStage = statusToStage(order.status);
          const nextStage = currentStage
            ? TRACKING_STAGES[TRACKING_STAGES.indexOf(currentStage) + 1]
            : undefined;
          const canUpdate = Boolean(nextStage);
          const isOpen = expanded === order.id;
          const stageKey = (value: string) =>
            value === "in_transit" ? "inTransit" : value;

          return (
            <li key={order.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink">#{order.orderNumber}</span>
                    <Badge
                      variant={
                        order.status === "delivered"
                          ? "success"
                          : order.status === "cancelled" || order.status === "expired"
                            ? "muted"
                            : order.status === "pending_payment" || order.status === "needs_refund"
                              ? "warning"
                              : "accent"
                      }
                    >
                      {dictionary.account.orderStatus[order.status]}
                    </Badge>
                    <span className="tracking-code text-[10px] text-muted">{order.trackingCode}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    {order.customerName} · {order.customerCity}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {formatDateTime(locale, order.placedAt)} ·{" "}
                    {dictionary.common.items.replace("{count}", String(order.itemsCount))} ·{" "}
                    <span className="font-semibold tabular text-ink">
                      {formatKurus(locale, order.totalKurus)}
                    </span>
                  </p>
                  {order.currentLocation ? (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                      <MapPin aria-hidden="true" className="size-3" />
                      {order.currentLocation}
                      {order.lastUpdate ? ` · ${formatDateTime(locale, order.lastUpdate)}` : ""}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {currentStage ? (
                    <span className="hidden text-[11px] font-medium text-muted sm:block">
                      {dictionary.track.stages[stageKey(currentStage) as keyof typeof dictionary.track.stages]}
                    </span>
                  ) : null}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggle(order)}
                    disabled={!canUpdate}
                    aria-expanded={isOpen}
                    aria-controls={`shipment-${order.id}`}
                  >
                    <Truck aria-hidden="true" className="size-4" />
                    {dictionary.admin.shipment}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-4 transition-transform", isOpen && "rotate-180")}
                    />
                  </Button>
                </div>
              </div>

              {isOpen && canUpdate ? (
                <form
                  id={`shipment-${order.id}`}
                  onSubmit={(event) => submit(event, order)}
                  className="border-t border-line bg-canvas p-4 sm:p-5"
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label={dictionary.admin.stage} htmlFor={`stage-${order.id}`} required>
                      <Select
                        id={`stage-${order.id}`}
                        value={stage}
                        onChange={(event) => setStage(event.target.value)}
                        required
                      >
                        <option value="">{dictionary.admin.stage}</option>
                        {TRACKING_STAGES.slice(
                          currentStage ? TRACKING_STAGES.indexOf(currentStage) + 1 : 0,
                        ).map((value) => (
                            <option key={value} value={value}>
                              {dictionary.track.stages[stageKey(value) as keyof typeof dictionary.track.stages]}
                            </option>
                          ),
                        )}
                      </Select>
                    </Field>
                    <Field label={dictionary.admin.location} htmlFor={`location-${order.id}`} required>
                      <Input
                        id={`location-${order.id}`}
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        placeholder="İstanbul, TR"
                        required
                      />
                    </Field>
                    <Field label={dictionary.admin.note} htmlFor={`note-${order.id}`}>
                      <Input
                        id={`note-${order.id}`}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button type="submit" size="sm" disabled={pending}>
                      {pending ? dictionary.common.loading : dictionary.admin.updateShipment}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpanded(null)}
                      disabled={pending}
                    >
                      {dictionary.common.cancel}
                    </Button>
                  </div>
                </form>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
