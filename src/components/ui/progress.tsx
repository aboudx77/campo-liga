import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  value: number;
  label: string;
  showTrackLabel?: ReactNode;
};

export function Progress({ value, label, className, showTrackLabel, ...props }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const complete = clamped >= 100;

  return (
    <div className={cn("space-y-2", className)} {...props}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-0.5 w-full overflow-hidden rounded-none bg-hairline-soft"
      >
        <div
          className={cn(
            "h-full rounded-none transition-[width] duration-300 ease-out",
            complete ? "bg-success" : "bg-ink",
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showTrackLabel ? <div className="text-xs text-muted">{showTrackLabel}</div> : null}
    </div>
  );
}
