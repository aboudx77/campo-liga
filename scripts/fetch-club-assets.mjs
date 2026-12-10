#!/usr/bin/env node
/**
 * Download the ten official LaLiga club crests, trim transparent padding,
 * normalize them to an identical 160×160 optical box and store them locally
 * under public/clubs/<slug>.png. Zero runtime hotlinking.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "clubs");

const SOURCES = [
  ["real-madrid", "https://a.espncdn.com/i/teamlogos/soccer/500/86.png"],
  ["barcelona", "https://a.espncdn.com/i/teamlogos/soccer/500/83.png"],
  ["atletico-madrid", "https://a.espncdn.com/i/teamlogos/soccer/500/1068.png"],
  ["sevilla", "https://a.espncdn.com/i/teamlogos/soccer/500/243.png"],
  ["real-betis", "https://a.espncdn.com/i/teamlogos/soccer/500/244.png"],
  ["valencia", "https://a.espncdn.com/i/teamlogos/soccer/500/94.png"],
  ["villarreal", "https://a.espncdn.com/i/teamlogos/soccer/500/102.png"],
  ["athletic-club", "https://a.espncdn.com/i/teamlogos/soccer/500/93.png"],
  ["real-sociedad", "https://a.espncdn.com/i/teamlogos/soccer/500/89.png"],
  ["girona", "https://a.espncdn.com/i/teamlogos/soccer/500/9812.png"],
];

async function download(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
      accept: "image/avif,image/webp,image/png,image/*;q=0.8",
    },
  });
  if (!response.ok) throw new Error(`${url} -> HTTP ${response.status}`);
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function normalize(buffer) {
  // Trim surrounding transparency so every crest fills its optical box evenly.
  return sharp(buffer)
    .ensureAlpha()
    .trim({ threshold: 1 })
    .resize(160, 160, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const results = [];

  for (const [slug, url] of SOURCES) {
    const raw = await download(url);
    const png = await normalize(raw);
    const destination = path.join(OUT, `${slug}.png`);
    await fs.writeFile(destination, png);
    results.push({ slug, bytes: png.length, url });
  }

  console.log(
    JSON.stringify(
      {
        status: "PASS",
        count: results.length,
        directory: OUT,
        crests: results,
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
