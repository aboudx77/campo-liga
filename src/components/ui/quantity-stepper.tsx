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
        "inline-flex h-11 items-center rounded-full border border-line bg-canvas",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={decreaseLabel}
        className="grid size-10 place-items-center rounded-full text-ink transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-stage active:scale-[0.96] active:opacity-80 motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-35"
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-medium tabular-nums text-ink">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={increaseLabel}
        className="grid size-10 place-items-center rounded-full text-ink transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-stage active:scale-[0.96] active:opacity-80 motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-35"
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
