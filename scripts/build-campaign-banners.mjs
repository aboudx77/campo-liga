#!/usr/bin/env node
/**
 * Build the 6 zero-cutout editorial campaign banners in public/campaigns/*.webp:
 *
 * 1. hero-stadium.webp (1920x1080): high-resolution night Santiago Bernabeu
 *    photograph cropped top-center to remove foreground spectator heads/railing,
 *    with subtle architectural grading for floodlit atmosphere.
 * 2. campaign-player.webp & campaign-fan.webp (1200x1500): native #F5F5F5
 *    macro studio editorial crops of the freshly generated 1200x1600 jerseys
 *    with calm #F5F5F5 lower breathing room for dark typography & pill CTAs.
 * 3. campaign-men.webp, campaign-women.webp, campaign-kids.webp (1080x1350):
 *    native #F5F5F5 full-bleed studio framing shifted slightly upward for
 *    bottom pill CTA clearance.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const HERO_SRC = path.join(ROOT, ".sop", "editorial-campaigns", "hero-stadium-source.jpg");
const JERSEYS = path.join(ROOT, "public", "jerseys");
const OUT = path.join(ROOT, "public", "campaigns");

function createStudioBottomFadeSvg(width, height) {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="studioFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F5F5F5" stop-opacity="0" />
          <stop offset="68%" stop-color="#F5F5F5" stop-opacity="0" />
          <stop offset="84%" stop-color="#F5F5F5" stop-opacity="0.72" />
          <stop offset="96%" stop-color="#F5F5F5" stop-opacity="1" />
          <stop offset="100%" stop-color="#F5F5F5" stop-opacity="1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#studioFade)" />
    </svg>
  `);
}

async function buildHeroStadium() {
  const width = 1920;
  const height = 1080;
  const destination = path.join(OUT, "hero-stadium.webp");

  // Top-center 16:9 extract (1640x922 from 1920x1280) eliminates bottom spectator heads & railing.
  await sharp(HERO_SRC)
    .extract({ left: 140, top: 0, width: 1640, height: 922 })
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .modulate({ brightness: 0.74, saturation: 0.8 })
    .linear(1.06, -4)
    .webp({ quality: 92, smartSubsample: false, effort: 6 })
    .toFile(destination);

  return { name: "hero-stadium.webp", width, height, source: "hero-stadium-source.jpg" };
}

async function buildMacroStudioBanner({ file, slug }) {
  const width = 1200;
  const height = 1500;
  const sourcePath = path.join(JERSEYS, `${slug}.webp`);
  const destination = path.join(OUT, file);
  const fade = createStudioBottomFadeSvg(width, height);

  await sharp(sourcePath)
    .extract({ left: 108, top: 145, width: 984, height: 1230 })
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .composite([{ input: fade, left: 0, top: 0 }])
    .webp({ quality: 93, smartSubsample: false, effort: 6 })
    .toFile(destination);

  return { name: file, width, height, source: `${slug}.webp` };
}

async function buildAudienceBanner({ file, slug }) {
  const width = 1080;
  const height = 1350;
  const sourcePath = path.join(JERSEYS, `${slug}.webp`);
  const destination = path.join(OUT, file);

  await sharp(sourcePath)
    .extract({ left: 0, top: 96, width: 1200, height: 1500 })
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 93, smartSubsample: false, effort: 6 })
    .toFile(destination);

  return { name: file, width, height, source: `${slug}.webp` };
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  await fs.rm(path.join(OUT, "hero-main.webp"), { force: true });

  const generated = [
    await buildHeroStadium(),
    await buildMacroStudioBanner({ file: "campaign-player.webp", slug: "real-madrid-away" }),
    await buildMacroStudioBanner({ file: "campaign-fan.webp", slug: "real-betis-home" }),
    await buildAudienceBanner({ file: "campaign-men.webp", slug: "real-madrid-home" }),
    await buildAudienceBanner({ file: "campaign-women.webp", slug: "barcelona-home" }),
    await buildAudienceBanner({ file: "campaign-kids.webp", slug: "atletico-madrid-home" }),
  ];

  console.log(JSON.stringify({ status: "PASS", directory: OUT, generated }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
