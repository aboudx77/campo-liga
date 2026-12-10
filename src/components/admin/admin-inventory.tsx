"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

export type AdminStockRow = {
  sku: string;
  productName: string;
  clubName: string;
  variantLabel: string;
  stock: number;
  reserved: number;
  available: number;
};

const PAGE_SIZE = 24;

export function AdminInventory({ locale, rows }: { locale: Locale; rows: AdminStockRow[] }) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [edits, setEdits] = useState<Record<string, number>>({});
  const [pendingSku, setPendingSku] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [lowOnly, setLowOnly] = useState(false);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (lowOnly && row.available > 3) return false;
      if (!normalized) return true;
      return (
        row.sku.toLowerCase().includes(normalized) ||
        row.productName.toLowerCase().includes(normalized) ||
        row.clubName.toLowerCase().includes(normalized)
      );
    });
  }, [rows, query, lowOnly]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const update = async (sku: string) => {
    const value = edits[sku];
    if (value === undefined || !Number.isInteger(value) || value < 0) {
      setMessage({ tone: "error", text: dictionary.admin.quantityInvalid });
      return;
    }
    setPendingSku(sku);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sku, stock: value }),
      });
      if (!response.ok) {
        setMessage({ tone: "error", text: dictionary.admin.saveError });
        return;
      }
      setMessage({ tone: "success", text: `${dictionary.admin.updated} · ${sku}` });
      setEdits((current) => {
        const next = { ...current };
        delete next[sku];
        return next;
      });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: dictionary.admin.saveError });
    } finally {
      setPendingSku(null);
    }
  };

  return (
    <section id="inventory" aria-labelledby="admin-inventory-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="admin-inventory-title" className="text-h3 font-bold tracking-tight text-ink">
            {dictionary.admin.inventoryTitle}
          </h2>
          <p className="mt-1 text-xs leading-6 text-muted">{dictionary.admin.inventorySubtitle}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
              placeholder={dictionary.admin.searchInventory}
              aria-label={dictionary.admin.searchInventory}
              className="ps-9"
            />
          </div>
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={(event) => {
                setLowOnly(event.target.checked);
                setPage(0);
              }}
              className="size-4 accent-[var(--accent-primary)]"
            />
            {dictionary.admin.lowStockCount}
          </label>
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

      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[760px] border-collapse text-start text-xs">
          <thead>
            <tr className="border-b border-line bg-canvas text-muted">
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {dictionary.admin.product}
              </th>
              <th scope="col" className="px-3 py-3 text-start font-medium">
                {dictionary.admin.variant}
              </th>
              <th scope="col" className="px-3 py-3 text-start font-medium">
                {dictionary.admin.sku}
              </th>
              <th scope="col" className="px-3 py-3 text-end font-medium">
                {dictionary.admin.stock}
              </th>
              <th scope="col" className="px-3 py-3 text-end font-medium">
                {dictionary.admin.reserved}
              </th>
              <th scope="col" className="px-3 py-3 text-end font-medium">
                {dictionary.admin.available}
              </th>
              <th scope="col" className="px-4 py-3 text-end font-medium">
                {dictionary.admin.update}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  {dictionary.admin.noResults}
                </td>
              </tr>
            ) : null}
            {visible.map((row) => {
              const value = edits[row.sku] ?? row.stock;
              const dirty = edits[row.sku] !== undefined && edits[row.sku] !== row.stock;
              return (
                <tr key={row.sku} className={cn(row.available === 0 && "bg-error/[0.03]")}>
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-ink">{row.productName}</p>
                    <p className="text-[10px] text-muted">{row.clubName}</p>
                  </td>
                  <td className="px-3 py-2.5 text-muted">{row.variantLabel}</td>
                  <td className="px-3 py-2.5">
                    <span className="tracking-code text-[10px] text-muted">{row.sku}</span>
                  </td>
                  <td className="px-3 py-2.5 text-end">
                    <label htmlFor={`stock-${row.sku}`} className="sr-only">
                      {dictionary.admin.stock} {row.sku}
                    </label>
                    <input
                      id={`stock-${row.sku}`}
                      type="number"
                      min={0}
                      max={10000}
                      value={value}
                      onChange={(event) =>
                        setEdits((current) => ({
                          ...current,
                          [row.sku]: Math.max(0, Math.trunc(Number(event.target.value) || 0)),
                        }))
                      }
                      className="h-9 w-20 rounded-lg border border-line bg-canvas px-2 text-end text-xs tabular text-ink outline-none focus:border-ink"
                    />
                  </td>
                  <td className="px-3 py-2.5 text-end tabular text-muted">{row.reserved}</td>
                  <td className="px-3 py-2.5 text-end">
                    <Badge
                      variant={row.available === 0 ? "muted" : row.available <= 3 ? "warning" : "success"}
                      className="tabular"
                    >
                      {row.available}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-end">
                    <Button
                      size="sm"
                      variant={dirty ? "primary" : "ghost"}
                      onClick={() => update(row.sku)}
                      disabled={pendingSku === row.sku || !dirty}
                    >
                      {pendingSku === row.sku ? dictionary.common.loading : dictionary.admin.update}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <p>
          {filtered.length} / {rows.length}
          {lowOnly ? (
            <span className="ms-2 inline-flex items-center gap-1 text-warning">
              <AlertTriangle aria-hidden="true" className="size-3" />
              {dictionary.admin.lowStockTitle}
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={safePage === 0}
            aria-label={dictionary.common.back}
          >
            <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Button>
          <span className="min-w-16 text-center tabular">
            {safePage + 1} / {pageCount}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            disabled={safePage >= pageCount - 1}
            aria-label={dictionary.common.next}
          >
            <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </section>
  );
}
