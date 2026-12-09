#!/usr/bin/env node
/**
 * Generate consistent studio jersey art for every CAMPO LIGA product.
 * Outputs SVG masters + compressed WebP renditions in public/jerseys/.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "jerseys");

const BODY_PATH =
  "M400 132c18 44 82 44 100 0l74 16c46 10 86 24 116 44l102 164-88 56-82-82c-6 170-12 370-6 544-54 40-278 40-332 0 6-174 0-374-6-544l-82 82-88-56 102-164c30-20 70-34 116-44Z";

const clubs = [
  {
    slug: "real-madrid",
    short: "RMA",
    kits: [
      { id: "home", pattern: "solid", primary: "#FFFFFF", secondary: "#FEBE10", trim: "#111318", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#1B1B3A", secondary: "#FEBE10", trim: "#FEBE10", onPrimary: "#FFFFFF", collar: "crew" },
      { id: "third", pattern: "solid", primary: "#111318", secondary: "#FEBE10", trim: "#FEBE10", onPrimary: "#FFFFFF", collar: "v" },
    ],
  },
  {
    slug: "barcelona",
    short: "FCB",
    kits: [
      { id: "home", pattern: "stripes", primary: "#004D98", secondary: "#A50044", trim: "#FEBE10", onPrimary: "#FFFFFF", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#A7D8F0", secondary: "#004D98", trim: "#004D98", onPrimary: "#004D98", collar: "crew" },
      { id: "third", pattern: "solid", primary: "#00A19B", secondary: "#FFFFFF", trim: "#FFFFFF", onPrimary: "#FFFFFF", collar: "v" },
    ],
  },
  {
    slug: "atletico-madrid",
    short: "ATM",
    kits: [
      { id: "home", pattern: "stripes", primary: "#CB3524", secondary: "#FFFFFF", trim: "#1B2A4A", onPrimary: "#1B2A4A", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#1B2A4A", secondary: "#CB3524", trim: "#CB3524", onPrimary: "#FFFFFF", collar: "crew" },
    ],
  },
  {
    slug: "sevilla",
    short: "SEV",
    kits: [
      { id: "home", pattern: "solid", primary: "#FFFFFF", secondary: "#D81920", trim: "#D81920", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#D81920", secondary: "#FFFFFF", trim: "#FFFFFF", onPrimary: "#FFFFFF", collar: "v" },
    ],
  },
  {
    slug: "real-betis",
    short: "BET",
    kits: [
      { id: "home", pattern: "stripes", primary: "#00954C", secondary: "#FFFFFF", trim: "#00954C", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#F5F2E8", secondary: "#00954C", trim: "#00954C", onPrimary: "#111318", collar: "crew" },
    ],
  },
  {
    slug: "valencia",
    short: "VAL",
    kits: [
      { id: "home", pattern: "solid", primary: "#FFFFFF", secondary: "#F18E00", trim: "#111318", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#F18E00", secondary: "#111318", trim: "#111318", onPrimary: "#111318", collar: "v" },
    ],
  },
  {
    slug: "villarreal",
    short: "VIL",
    kits: [
      { id: "home", pattern: "solid", primary: "#FFE667", secondary: "#005187", trim: "#005187", onPrimary: "#005187", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#005187", secondary: "#FFE667", trim: "#FFE667", onPrimary: "#FFFFFF", collar: "crew" },
    ],
  },
  {
    slug: "athletic-club",
    short: "ATH",
    kits: [
      { id: "home", pattern: "stripes", primary: "#EE2523", secondary: "#FFFFFF", trim: "#111318", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#111318", secondary: "#EE2523", trim: "#EE2523", onPrimary: "#FFFFFF", collar: "v" },
    ],
  },
  {
    slug: "real-sociedad",
    short: "RSO",
    kits: [
      { id: "home", pattern: "stripes", primary: "#0067B1", secondary: "#FFFFFF", trim: "#0067B1", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#F5F2E8", secondary: "#0067B1", trim: "#0067B1", onPrimary: "#111318", collar: "crew" },
    ],
  },
  {
    slug: "girona",
    short: "GIR",
    kits: [
      { id: "home", pattern: "stripes", primary: "#CD2534", secondary: "#FFFFFF", trim: "#CD2534", onPrimary: "#111318", collar: "crew" },
      { id: "away", pattern: "solid", primary: "#1B2A4A", secondary: "#CD2534", trim: "#CD2534", onPrimary: "#FFFFFF", collar: "v" },
    ],
  },
];

function patternMarkup(kit) {
  if (kit.pattern === "stripes") {
    return Array.from({ length: 9 }, (_, i) => {
      const color = i % 2 === 0 ? kit.primary : kit.secondary;
      return `<rect x="${i * 100}" y="0" width="100" height="1000" fill="${color}"/>`;
    }).join("");
  }
  if (kit.pattern === "sash") {
    return `<rect width="900" height="1000" fill="${kit.primary}"/><path d="M-160 120 140-180 1040 760 740 1060Z" fill="${kit.secondary}"/>`;
  }
  if (kit.pattern === "halves") {
    return `<rect width="450" height="1000" fill="${kit.primary}"/><rect x="450" width="450" height="1000" fill="${kit.secondary}"/>`;
  }
  return `<rect width="900" height="1000" fill="${kit.primary}"/>`;
}

function collarMarkup(kit) {
  if (kit.collar === "v") {
    return `
      <path d="M405 140 450 228 495 140" fill="none" stroke="${kit.trim}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M405 140 450 228 495 140" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="3"/>`;
  }
  return `
    <path d="M405 140c15 40 75 40 90 0" fill="none" stroke="${kit.trim}" stroke-width="12"/>
    <path d="M405 140c15 40 75 40 90 0" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="3"/>`;
}

function jerseySvg(club, kit) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" width="900" height="1000" role="img" aria-label="${club.slug} ${kit.id} jersey">
  <defs>
    <clipPath id="body"><path d="${BODY_PATH}"/></clipPath>
    <pattern id="fabric" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M0 0V7" stroke="#000000" stroke-opacity="0.035" stroke-width="1"/>
    </pattern>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0.02"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.10"/>
    </linearGradient>
    <filter id="shadow" x="-40%" y="-40%" width="180%" height="190%">
      <feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#111318" flood-opacity="0.16"/>
    </filter>
    <filter id="blur"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>

  <ellipse cx="450" cy="934" rx="236" ry="22" fill="#111318" opacity="0.07" filter="url(#blur)"/>

  <g filter="url(#shadow)">
    <g clip-path="url(#body)">
      ${patternMarkup(kit)}
      <rect width="900" height="1000" fill="url(#fabric)"/>
      <rect width="900" height="1000" fill="url(#light)"/>
      <path d="M282 334c-6 176 0 372 6 540" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="6"/>
      <path d="M618 334c6 176 0 372-6 540" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="6"/>
      <path d="M210 420 120 370" stroke="#000" stroke-opacity="0.09" stroke-width="6"/>
      <path d="M690 420 780 370" stroke="#000" stroke-opacity="0.09" stroke-width="6"/>
      <path d="M400 132 326 148M500 132l74 16" stroke="#000" stroke-opacity="0.06" stroke-width="3"/>
    </g>
    <path d="${BODY_PATH}" fill="none" stroke="#000" stroke-opacity="0.10" stroke-width="2"/>
    <path d="M120 370 210 420" stroke="${kit.trim}" stroke-width="12"/>
    <path d="M780 370 690 420" stroke="${kit.trim}" stroke-width="12"/>
    ${collarMarkup(kit)}
  </g>

  <g transform="translate(296 300)">
    <path d="M0 0h58v34c0 20-14 32-29 39C14 66 0 54 0 34Z" fill="#111318" stroke="#FFFFFF" stroke-width="4"/>
    <text x="29" y="34" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="13" font-weight="900" fill="#FFFFFF">${club.short}</text>
  </g>

  <g transform="translate(566 306)">
    <circle cx="24" cy="24" r="23" fill="none" stroke="${kit.onPrimary}" stroke-width="2" opacity="0.8"/>
    <text x="24" y="30" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="13" font-weight="900" fill="${kit.onPrimary}" opacity="0.85">CL</text>
  </g>

  <text x="450" y="488" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="52" font-weight="900" letter-spacing="3" fill="${kit.onPrimary}" opacity="0.9">CAMPO</text>
  <text x="450" y="518" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="7" fill="${kit.onPrimary}" opacity="0.62">LALIGA JERSEYS</text>

  <g transform="translate(292 858)">
    <rect width="10" height="10" fill="${kit.trim}"/>
    <text x="18" y="9" font-family="Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="2" fill="${kit.onPrimary}" opacity="0.6">CAMPO LIGA · 26/27</text>
  </g>
</svg>`;
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const generated = [];

  for (const club of clubs) {
    for (const kit of club.kits) {
      const slug = `${club.slug}-${kit.id}`;
      const svg = jerseySvg(club, kit);
      await fs.writeFile(path.join(OUT, `${slug}.svg`), svg, "utf8");
      await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(path.join(OUT, `${slug}.webp`));
      generated.push(slug);
    }
  }

  console.log(
    JSON.stringify(
      {
        status: "PASS",
        count: generated.length,
        directory: OUT,
        generated,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
