import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeVariant = "accent" | "dark" | "success" | "warning" | "muted" | "outline";

const variants: Record<BadgeVariant, string> = {
  accent: "bg-accent-soft text-accent",
  dark: "bg-ink text-white",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  muted: "bg-stage text-muted",
  outline: "border border-line bg-surface text-ink",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge({ variant = "muted", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
