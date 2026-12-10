import Image from "next/image";
import type { Club } from "@/lib/catalog/types";
import { cn } from "@/lib/utils/cn";

type ClubCrestProps = {
  club: Club;
  /** Rendered square size in CSS pixels. */
  size?: number;
  className?: string;
  /** Use when the club name is already visible next to the crest. */
  decorative?: boolean;
  /** Optional override for the accessible name (localized club name). */
  label?: string;
};

/**
 * Authentic full-color club crest. Always rendered as a bare emblem on the
 * page surface — never inside a colored tile, circle, or monogram box.
 */
export function ClubCrest({
  club,
  size = 40,
  className,
  decorative = false,
  label,
}: ClubCrestProps) {
  return (
    <Image
      src={club.crest}
      alt={decorative ? "" : (label ?? `${club.name.ar} ${club.name.tr}`)}
      width={size}
      height={size}
      sizes={`${size}px`}
      className={cn("shrink-0 object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
