#!/usr/bin/env node
/**
 * Generate CAMPO LIGA brand assets (SVG sources + PNG renditions) with sharp.
 * Deterministic output: rerun `node scripts/generate-brand-assets.mjs`.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "brand");

const C = {
  canvas: "#F7F6F2",
  ink: "#111318",
  accent: "#E62E25",
  muted: "#5B616E",
  line: "#E4E1D8",
  white: "#FFFFFF",
};

function crestSvg({ shield = C.ink, pitch = C.canvas, accent = C.accent, border = accent } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="CAMPO LIGA crest">
  <defs>
    <clipPath id="shieldClip">
      <path d="M128 8 234 43v82c0 62-43 103-106 125C65 228 22 187 22 125V43Z"/>
    </clipPath>
  </defs>
  <path d="M128 8 234 43v82c0 62-43 103-106 125C65 228 22 187 22 125V43Z" fill="${shield}"/>
  <path d="M128 22 220 51v74c0 54-37 90-92 110C73 215 36 179 36 125V51Z" fill="none" stroke="${border}" stroke-width="3.5"/>
  <g clip-path="url(#shieldClip)">
    <path d="M20 158 236 96" stroke="${accent}" stroke-width="16" opacity="0.92"/>
    <g fill="none" stroke="${pitch}" stroke-width="2.6" opacity="0.95">
      <rect x="58" y="62" width="140" height="152" rx="2"/>
      <path d="M58 138h140"/>
      <circle cx="128" cy="138" r="23"/>
      <path d="M86 62v26h84V62M86 214v-26h84v26"/>
    </g>
    <circle cx="128" cy="138" r="3.4" fill="${accent}"/>
  </g>
</svg>`;
}

function lockupSvg({ text = C.ink, sub = C.muted, shield = C.ink, pitch = C.canvas, accent = C.accent } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 210" role="img" aria-label="CAMPO LIGA">
  <g transform="translate(16 20) scale(0.66)">${crestSvg({ shield, pitch, accent }).replace(/<\/?svg[^>]*>/g, "")}</g>
  <text x="204" y="104" font-family="Plus Jakarta Sans, Arial Black, Arial, sans-serif" font-size="62" font-weight="800" letter-spacing="1.5" fill="${text}">CAMPO<tspan dx="18" fill="${accent}">LIGA</tspan></text>
  <text x="206" y="140" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13.5" font-weight="600" letter-spacing="4.2" fill="${sub}">LALIGA JERSEYS · FAN &amp; PLAYER</text>
  <text x="206" y="178" font-family="IBM Plex Sans Arabic, Segoe UI, Arial, sans-serif" font-size="21" font-weight="600" fill="${sub}">كامبو ليغا — قمصان الليغا</text>
</svg>`;
}

function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="${C.canvas}"/>
  <g opacity="0.5" stroke="${C.line}" stroke-width="1">
    ${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 86} 0v630"/>`).join("")}
    ${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${i * 86}h1200"/>`).join("")}
  </g>
  <circle cx="958" cy="315" r="238" fill="${C.white}" opacity="0.85"/>
  <g transform="translate(70 74)">
    ${crestSvg({ shield: C.ink, pitch: C.canvas, accent: C.accent }).replace(/<\/?svg[^>]*>/g, "")}
  </g>
  <text x="300" y="190" font-family="Arial Black, Arial, sans-serif" font-size="80" font-weight="900" letter-spacing="-1" fill="${C.ink}">CAMPO<tspan dx="20" fill="${C.accent}">LIGA</tspan></text>
  <text x="304" y="254" font-family="Arial, sans-serif" font-size="31" font-weight="700" letter-spacing="0.4" fill="${C.ink}">LaLiga Jerseys · Fan &amp; Player</text>
  <text x="304" y="298" font-family="Arial, sans-serif" font-size="21" font-weight="500" letter-spacing="1.2" fill="${C.muted}">Men · Women · Kids — Free shipping over 1,000 TRY</text>
  <rect x="304" y="342" width="92" height="8" rx="4" fill="${C.accent}"/>
  <text x="304" y="404" font-family="Arial, sans-serif" font-size="17" font-weight="600" letter-spacing="2.6" fill="${C.muted}">AR / TR · STRIPE TEST MODE · CL TRACKING</text>
  <g transform="translate(838 158) scale(0.46)" filter="url(#soft)">
    <defs>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#111318" flood-opacity="0.18"/></filter>
    </defs>
    <path d="M400 132c18 44 82 44 100 0l74 16c46 10 86 24 116 44l102 164-88 56-82-82c-6 170-12 370-6 544-54 40-278 40-332 0 6-174 0-374-6-544l-82 82-88-56 102-164c30-20 70-34 116-44Z" fill="#ffffff" stroke="#E4E1D8" stroke-width="4"/>
    <path d="M402 134c16 38 80 38 96 0" fill="none" stroke="#FEBE10" stroke-width="12"/>
    <path d="M618 334c6 176 0 372-6 540" fill="none" stroke="#E4E1D8" stroke-width="3"/>
    <circle cx="300" cy="330" r="28" fill="#111318"/><text x="300" y="338" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#fff">RMA</text>
    <text x="470" y="420" text-anchor="middle" font-family="Arial Black, Arial" font-size="46" font-weight="900" fill="#111318">CAMPO</text>
  </g>
  <text x="70" y="560" font-family="Arial, sans-serif" font-size="19" font-weight="700" letter-spacing="2.6" fill="${C.ink}">WEAR THE LEAGUE.</text>
  <text x="70" y="592" font-family="monospace" font-size="15" font-weight="500" letter-spacing="1.4" fill="${C.muted}">CAMPO LIGA · 2026/27</text>
</svg>`;
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });

  const files = {
    "crest.svg": crestSvg(),
    "crest-inverse.svg": crestSvg({ shield: C.canvas, pitch: C.ink, accent: C.accent, border: C.accent }),
    "lockup-light.svg": lockupSvg(),
    "lockup-dark.svg": lockupSvg({ text: C.canvas, sub: "#B9BEC9", shield: C.canvas, pitch: C.ink }),
    "lockup-mono.svg": lockupSvg({ text: "#000000", sub: "#333333", shield: "#000000", pitch: "#FFFFFF", accent: "#000000" }),
    "favicon.svg": crestSvg(),
    "og-image.svg": ogSvg(),
  };

  for (const [name, svg] of Object.entries(files)) {
    await fs.writeFile(path.join(OUT, name), svg, "utf8");
  }

  const appleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
  <rect width="180" height="180" rx="36" fill="${C.canvas}"/>
  <g transform="translate(18 14) scale(0.5625)">${crestSvg().replace(/<\/?svg[^>]*>/g, "")}</g>
</svg>`;

  await sharp(Buffer.from(appleSvg)).png().toFile(path.join(OUT, "apple-icon.png"));
  await sharp(Buffer.from(ogSvg())).png().toFile(path.join(OUT, "og-image.png"));

  const report = {
    status: "PASS",
    directory: OUT,
    files: (await fs.readdir(OUT)).sort(),
  };
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
