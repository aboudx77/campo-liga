"use client";

import { useState } from "react";
import Image from "next/image";
import { getClub } from "@/lib/catalog/clubs";
import { cn } from "@/lib/utils/cn";

type JerseyImageProps = {
  src: string;
  alt: string;
  clubSlug: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  imageClassName?: string;
};

/**
 * Studio jersey image framed seamlessly against the #F5F5F5 stage surface
 * with zero border, zero radius, and deterministic SVG fallback on error.
 */
export function JerseyImage({
  src,
  alt,
  clubSlug,
  priority = false,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  className,
  imageClassName,
}: JerseyImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const club = getClub(clubSlug);
  const failed = failedSrc === src;

  return (
    <div
      className={cn(
        "studio-frame relative aspect-[4/5] w-full overflow-hidden rounded-none",
        className,
      )}
    >
      {failed || !club ? (
        <JerseyFallback clubSlug={clubSlug} alt={alt} />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          quality={90}
          priority={priority}
          sizes={sizes}
          onError={() => setFailedSrc(src)}
          className={cn(
            "object-cover transition-transform duration-300 ease-out motion-reduce:transition-none",
            imageClassName,
          )}
        />
      )}
    </div>
  );
}

function JerseyFallback({ clubSlug, alt }: { clubSlug: string; alt: string }) {
  const club = getClub(clubSlug);
  const primary = club?.primaryHex ?? "#111318";
  const shortCode = club?.shortCode ?? "CL";

  return (
    <svg
      viewBox="0 0 300 375"
      role="img"
      aria-label={alt}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      <rect width="300" height="375" fill="#F5F5F5" />
      <ellipse cx="150" cy="340" rx="82" ry="9" fill="#111318" opacity="0.08" />
      <path
        d="M128 54c4 14 17 22 22 22s18-8 22-22l25 6 31 10 36 56-30 18-25-27v170c-19 9-79 9-98 0V117l-25 27-30-18 36-56 31-10Z"
        fill={primary}
        stroke="#111318"
        strokeOpacity="0.12"
        strokeWidth="2"
      />
      <path
        d="M128 54c4 14 17 22 22 22s18-8 22-22"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="5"
      />
      <text
        x="150"
        y="198"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        fill="#111318"
      >
        {shortCode}
      </text>
      <text
        x="150"
        y="226"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize="10"
        fontWeight="700"
        letterSpacing="3"
        fill="#111318"
        opacity="0.55"
      >
        CAMPO LIGA
      </text>
    </svg>
  );
}
