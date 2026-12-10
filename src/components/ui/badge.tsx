import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeVariant =
  | "accent"
  | "dark"
  | "sale"
  | "success"
  | "warning"
  | "muted"
  | "outline"
  | "onImage";

const variants: Record<BadgeVariant, string> = {
  accent: "bg-stage text-ink",
  dark: "bg-ink text-white",
  sale: "bg-sale text-white",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  muted: "bg-stage text-ink",
  outline: "border border-line bg-canvas text-ink",
  onImage: "bg-canvas text-ink",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge({ variant = "muted", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium leading-none",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
