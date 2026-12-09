"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  decreaseLabel: string;
  increaseLabel: string;
  className?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  decreaseLabel,
  increaseLabel,
  className,
}: QuantityStepperProps) {
  const clamp = (next: number) => Math.max(min, Math.min(max, next));

  return (
    <div
      className={cn(
        "inline-flex h-11 items-center rounded-full border border-line bg-surface",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={decreaseLabel}
        className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-stage disabled:opacity-35"
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={increaseLabel}
        className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-stage disabled:opacity-35"
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
