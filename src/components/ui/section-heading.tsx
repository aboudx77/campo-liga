import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type SectionHeadingProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "start" | "center";
  as?: ElementType;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  action,
  align = "start",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <Heading className="text-h2 font-bold tracking-tight text-ink">{title}</Heading>
        {description ? (
          <p className="mt-2.5 max-w-xl text-[15px] leading-8 text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
