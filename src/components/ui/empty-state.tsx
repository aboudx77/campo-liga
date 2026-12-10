import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-none border border-line bg-canvas px-6 py-14 text-center",
        className,
      )}
    >
      {icon ? (
        <div
          className="grid size-12 place-items-center rounded-full bg-stage text-ink"
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}
      <h3 className="mt-4 text-lg font-medium tracking-tight text-ink">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
