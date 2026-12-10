"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

export function SignOutButton({
  locale,
  variant = "secondary",
  className,
}: {
  locale: Locale;
  variant?: "secondary" | "ghost";
  className?: string;
}) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const signOut = async () => {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      try {
        for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
          const key = window.localStorage.key(index);
          if (key?.startsWith("campo-liga-saved-address")) {
            window.localStorage.removeItem(key);
          }
        }
      } catch {
        // Storage may be unavailable; signing out must still proceed.
      }
      router.push(`/${locale}`);
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <Button variant={variant} size="sm" onClick={signOut} disabled={pending} className={className}>
      <LogOut aria-hidden="true" className="size-4" />
      {pending ? dictionary.common.loading : dictionary.auth.signOut}
    </Button>
  );
}

export function CancelOrderButton({
  locale,
  orderId,
  orderNumber,
}: {
  locale: Locale;
  orderId: string;
  orderNumber: number;
}) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<"success" | "blocked" | "error" | null>(null);

  const cancel = async () => {
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
      if (response.ok) {
        setMessage("success");
        setOpen(false);
        router.refresh();
        return;
      }
      const data = (await response.json()) as { error?: { code?: string } };
      setMessage(data.error?.code === "INVALID_TRANSITION" ? "blocked" : "error");
    } catch {
      setMessage("error");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="text-end">
      {!open && !message ? (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls={`cancel-${orderId}`}
        >
          {dictionary.account.cancelOrder}
        </Button>
      ) : null}

      {open ? (
        <div
          id={`cancel-${orderId}`}
          role="alertdialog"
          aria-label={`${dictionary.account.cancelOrder} #${orderNumber}`}
          className="rounded-xl border border-error/25 bg-error/5 p-3 text-start"
        >
          <p className="text-xs leading-6 text-ink">{dictionary.account.cancelConfirm}</p>
          <div className="mt-2 flex items-center gap-2">
            <Button size="sm" variant="danger" onClick={cancel} disabled={pending}>
              {pending ? <Loader2 aria-hidden="true" className="size-3.5 animate-spin" /> : null}
              {dictionary.common.confirm}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
              <X aria-hidden="true" className="size-3.5" />
              {dictionary.common.cancel}
            </Button>
          </div>
        </div>
      ) : null}

      {message ? (
        <p
          role="status"
          className={cn(
            "text-[11px] font-medium leading-5",
            message === "success" ? "text-success" : message === "blocked" ? "text-warning" : "text-error",
          )}
        >
          {message === "success"
            ? dictionary.account.cancelSuccess
            : message === "blocked"
              ? dictionary.account.cancelNotAllowed
              : dictionary.errors.serverErrorBody}
        </p>
      ) : null}
    </div>
  );
}
