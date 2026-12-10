"use client";

import { useEffect, useRef } from "react";
import { MOTION_EASE_ROLL, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

type RollingNumberProps = {
  value: number;
  text: string;
  className?: string;
  announce?: boolean;
};

/**
 * Per-digit blur roll for updating prices, totals, and counts.
 * Compares characters from the right so only changed digits animate.
 */
export function RollingNumber({ value, text, className, announce = false }: RollingNumberProps) {
  const prevValueRef = useRef(value);
  const prevTextRef = useRef(text);
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const chars = Array.from(text);

  useEffect(() => {
    const prevText = prevTextRef.current;
    const direction = value >= prevValueRef.current ? 1 : -1;
    prevValueRef.current = value;
    prevTextRef.current = text;

    if (prevText === text) return;

    const currentChars = Array.from(text);
    const prevChars = Array.from(prevText);
    const reduced = prefersReducedMotion();

    currentChars.forEach((ch, idx) => {
      const fromRight = currentChars.length - 1 - idx;
      const prevIdx = prevChars.length - 1 - fromRight;
      const prevChar = prevIdx >= 0 ? prevChars[prevIdx] : "";
      if (prevChar === ch) return;

      const cell = cellRefs.current[idx];
      if (!cell) return;

      cell.getAnimations().forEach((anim) => anim.cancel());

      if (reduced) {
        cell.animate([{ opacity: 0.35 }, { opacity: 1 }], {
          duration: 150,
          easing: "ease-out",
        });
        return;
      }

      const startY = `${0.55 * direction}em`;
      cell.animate(
        [
          { transform: `translateY(${startY})`, opacity: 0, filter: "blur(0.09em)" },
          { transform: "translateY(0)", opacity: 1, filter: "blur(0px)" },
        ],
        {
          duration: 340,
          easing: MOTION_EASE_ROLL,
        },
      );
    });
  }, [value, text]);

  return (
    <span className={cn("inline-flex items-baseline whitespace-nowrap tabular-nums", className)}>
      <span className="sr-only" aria-live={announce ? "polite" : undefined}>
        {text}
      </span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((ch, idx) => {
          const fromRight = chars.length - 1 - idx;
          return (
            <span
              key={`slot-${fromRight}`}
              ref={(el) => {
                cellRefs.current[idx] = el;
              }}
              className="inline-block will-change-transform"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </span>
    </span>
  );
}
