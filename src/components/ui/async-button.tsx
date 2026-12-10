"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type AsyncButtonProps = {
  pending: boolean;
  pendingLabel?: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
};

/**
 * Prevents double submits immediately, shows the spinner only after 300ms
 * (so fast answers never flash a spinner), and holds it at least 500ms once shown.
 */
export function AsyncButton({
  pending,
  pendingLabel,
  children,
  variant = "primary",
  size = "lg",
  className,
  disabled,
  type = "button",
  onClick,
}: AsyncButtonProps) {
  const [showSpinner, setShowSpinner] = useState(false);
  const shownAtRef = useRef<number>(0);

  useEffect(() => {
    let delayTimer: number | undefined;
    let holdTimer: number | undefined;

    if (pending) {
      delayTimer = window.setTimeout(() => {
        shownAtRef.current = performance.now();
        setShowSpinner(true);
      }, 300);
    } else if (showSpinner) {
      const elapsed = performance.now() - shownAtRef.current;
      const remaining = Math.max(0, 500 - elapsed);
      holdTimer = window.setTimeout(() => {
        setShowSpinner(false);
      }, remaining);
    }

    return () => {
      window.clearTimeout(delayTimer);
      window.clearTimeout(holdTimer);
    };
  }, [pending, showSpinner]);

  const busy = pending || showSpinner;

  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      onClick={onClick}
      className={cn("inline-grid", className)}
    >
      <span
        className={cn(
          "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-[opacity,transform] duration-150 ease-out",
          showSpinner ? "scale-90 opacity-0" : "scale-100 opacity-100",
        )}
        aria-hidden={showSpinner || undefined}
      >
        {children}
      </span>
      <span
        className={cn(
          "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-[opacity,transform] duration-150 ease-out",
          showSpinner ? "scale-100 opacity-100" : "scale-90 opacity-0 pointer-events-none",
        )}
        aria-hidden={!showSpinner || undefined}
      >
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        {pendingLabel ? <span>{pendingLabel}</span> : null}
      </span>
    </Button>
  );
}
