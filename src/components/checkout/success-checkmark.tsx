"use client";

/**
 * Peak-end confirmation icon: SVG checkmark draws in (420ms),
 * backed by a subtle ring pulse (100ms after, 1 -> 1.42 scale + fade).
 */
export function SuccessCheckmark() {
  return (
    <span className="relative inline-flex size-9 shrink-0 items-center justify-center" aria-hidden="true">
      <span className="animate-ring-pulse absolute inset-0 rounded-full border-2 border-success opacity-0" />
      <svg viewBox="0 0 36 36" className="size-9 text-success" fill="none">
        <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="2" opacity="0.22" />
        <path
          d="M11.5 18.5L16 23L25 13.5"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-check-draw"
        />
      </svg>
    </span>
  );
}
