import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type AlertVariant = "info" | "success" | "warning" | "error";

const styles: Record<AlertVariant, string> = {
  info: "border-line bg-stage text-ink",
  success: "border-success bg-canvas text-ink",
  warning: "border-warning bg-canvas text-ink",
  error: "border-sale bg-canvas text-ink",
};

const iconColors: Record<AlertVariant, string> = {
  info: "text-ink",
  success: "text-success",
  warning: "text-warning",
  error: "text-sale",
};

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

type AlertProps = {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
};

export function Alert({ variant = "info", title, children, className }: AlertProps) {
  const Icon = icons[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-none border p-4 text-sm",
        styles[variant],
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-4 shrink-0", iconColors[variant])}
        strokeWidth={2}
      />
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-medium text-ink">{title}</p> : null}
        <div className="leading-6 text-charcoal">{children}</div>
      </div>
    </div>
  );
}
