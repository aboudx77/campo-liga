#!/usr/bin/env node
/**
 * Build the 6 high-contrast editorial campaign banners in public/campaigns/*.webp
 * by extracting clean alpha silhouettes from the neutralized #F5F5F5 studio
 * jerseys in public/jerseys/*.webp (guided by the exact warm/cool studio
 * matte of .sop/studio-renders/*.jpg so white shoulders & stripes stay 100%
 * intact) and compositing them onto theatrical dark obsidian (#111111 / #18181B)
 * stadium-spotlight stages.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, ".sop", "studio-renders");
const JERSEYS = path.join(ROOT, "public", "jerseys");
const OUT = path.join(ROOT, "public", "campaigns");

const STUDIO_W = 900;
const STUDIO_H = 1200;

const SLUG_TO_BASE = {
  "real-madrid-home": "real_madrid_home",
  "real-madrid-away": "real_madrid_away",
  "barcelona-home": "barcelona_home",
  "atletico-madrid-home": "atletico_madrid_home",
  "real-betis-home": "real_sociedad_home",
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function estimateBackdrop(data, width, height, channels) {
  const patch = 24;
  const sum = [0, 0, 0];
  let count = 0;
  const corners = [
    [0, 0],
    [width - patch, 0],
    [0, height - patch],
    [width - patch, height - patch],
  ];
  for (const [x0, y0] of corners) {
    for (let y = y0; y < y0 + patch; y += 1) {
      for (let x = x0; x < x0 + patch; x += 1) {
        const p = (y * width + x) * channels;
        sum[0] += data[p];
        sum[1] += data[p + 1];
        sum[2] += data[p + 2];
        count += 1;
      }
    }
  }
  return sum.map((v) => v / count);
}

function buildSourceMask(data, width, height, channels, backdrop) {
  const mask = new Uint8Array(width * height);
  const stack = [];
  const isBackdrop = (i) => {
    const p = i * channels;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const dr = Math.abs(r - backdrop[0]);
    const dg = Math.abs(g - backdrop[1]);
    const db = Math.abs(b - backdrop[2]);
    return dr <= 11 && dg <= 11 && db <= 12 && r - b >= 1;
  };

  for (let x = 0; x < width; x += 1) {
    for (const y of [0, height - 1]) {
      const i = y * width + x;
      if (!mask[i] && isBackdrop(i)) {
        mask[i] = 1;
        stack.push(i);
      }
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (const x of [0, width - 1]) {
      const i = y * width + x;
      if (!mask[i] && isBackdrop(i)) {
        mask[i] = 1;
        stack.push(i);
      }
    }
  }

  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    const y = (i - x) / width;
    const neighbors = [
      x > 0 ? i - 1 : -1,
      x < width - 1 ? i + 1 : -1,
      y > 0 ? i - width : -1,
      y < height - 1 ? i + width : -1,
    ];
    for (const n of neighbors) {
      if (n < 0 || mask[n]) continue;
      if (!isBackdrop(n)) continue;
      mask[n] = 1;
      stack.push(n);
    }
  }

  // Keep only the largest connected foreground component (the jersey itself),
  // eliminating any detached studio floor shadow oval beneath the hem.
  const total = width * height;
  const visited = new Uint8Array(total);
  let bestComp = null;
  let bestSize = 0;

  for (let start = 0; start < total; start += 1) {
    if (mask[start] || visited[start]) continue;
    const comp = [];
    const q = [start];
    visited[start] = 1;
    while (q.length) {
      const cur = q.pop();
      comp.push(cur);
      const x = cur % width;
      const y = (cur - x) / width;
      const nb = [
        x > 0 ? cur - 1 : -1,
        x < width - 1 ? cur + 1 : -1,
        y > 0 ? cur - width : -1,
        y < height - 1 ? cur + width : -1,
      ];
      for (const n of nb) {
        if (n >= 0 && !mask[n] && !visited[n]) {
          visited[n] = 1;
          q.push(n);
        }
      }
    }
    if (comp.length > bestSize) {
      bestSize = comp.length;
      bestComp = comp;
    }
  }

  const cleanMask = new Uint8Array(total).fill(1);
  if (bestComp) {
    for (const idx of bestComp) cleanMask[idx] = 0;
  }

  return cleanMask;
}

/**
 * Separable 5-tap Gaussian blur on a 1D Float32Array alpha matte.
 */
function blurAlpha1Channel(src, width, height) {
  const kernel = [0.06136, 0.24477, 0.38774, 0.24477, 0.06136];
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      let acc = 0;
      for (let k = -2; k <= 2; k += 1) {
        const sx = clamp(x + k, 0, width - 1);
        acc += src[row + sx] * kernel[k + 2];
      }
      tmp[row + x] = acc;
    }
  }

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      let acc = 0;
      for (let k = -2; k <= 2; k += 1) {
        const sy = clamp(y + k, 0, height - 1);
        acc += tmp[sy * width + x] * kernel[k + 2];
      }
      dst[row + x] = acc;
    }
  }

  return dst;
}

/**
 * Extract a clean RGBA jersey cutout from public/jerseys/<slug>.webp using
 * the exact perimeter matte from the source render + soft edge feather +
 * #F5F5F5 spill suppression so zero grey box or pale halo appears on #111111.
 */
async function extractJerseyCutout(slug, targetWidth, targetHeight) {
  const baseName = SLUG_TO_BASE[slug];
  if (!baseName) throw new Error(`Missing source base mapping for ${slug}`);

  const [{ data: srcRaw }, { data: jerseyRaw, info }] = await Promise.all([
    sharp(path.join(SRC, `${baseName}.jpg`))
      .resize(STUDIO_W, STUDIO_H, { fit: "cover", position: "centre" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    sharp(path.join(JERSEYS, `${slug}.webp`))
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
  ]);

  const w = info.width;
  const h = info.height;
  const total = w * h;
  const backdrop = estimateBackdrop(srcRaw, w, h, 3);
  const bgMask = buildSourceMask(srcRaw, w, h, 3, backdrop);

  // Erode silhouette slightly at boundary (1px) then feather smoothly so
  // bright studio edge pixels never halo on dark obsidian.
  const hardAlpha = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    hardAlpha[i] = bgMask[i] ? 0 : 255;
  }
  const feathered = blurAlpha1Channel(hardAlpha, w, h);

  const rgba = Buffer.alloc(total * 4);
  for (let i = 0; i < total; i += 1) {
    const p3 = i * 3;
    const p4 = i * 4;
    let r = jerseyRaw[p3];
    let g = jerseyRaw[p3 + 1];
    let b = jerseyRaw[p3 + 2];

    const x = i % w;
    const y = (i - x) / w;
    const isDeepInterior =
      !bgMask[i] &&
      x > 1 &&
      x < w - 2 &&
      y > 1 &&
      y < h - 2 &&
      !bgMask[i - 1] &&
      !bgMask[i + 1] &&
      !bgMask[i - w] &&
      !bgMask[i + w];

    let alpha = isDeepInterior ? 255 : Math.round(feathered[i]);
    if (bgMask[i]) {
      alpha = 0;
    } else if (!isDeepInterior && alpha < 255) {
      // Un-premultiply #F5F5F5 studio fringe and tighten outermost 1px alpha
      const a = alpha / 255;
      const denom = Math.max(a, 0.55);
      r = clamp(Math.round((r - (1 - a) * 245) / denom), 0, 255);
      g = clamp(Math.round((g - (1 - a) * 245) / denom), 0, 255);
      b = clamp(Math.round((b - (1 - a) * 245) / denom), 0, 255);
      alpha = Math.round(alpha * 0.65);
    }

    rgba[p4] = r;
    rgba[p4 + 1] = g;
    rgba[p4 + 2] = b;
    rgba[p4 + 3] = alpha;
  }

  const cutout = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .resize(targetWidth, targetHeight, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const { data: resizedRaw, info: rInfo } = await sharp(cutout)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const shadowRaw = Buffer.alloc(rInfo.width * rInfo.height * 4);
  for (let i = 0; i < rInfo.width * rInfo.height; i += 1) {
    const p = i * 4;
    shadowRaw[p] = 4;
    shadowRaw[p + 1] = 4;
    shadowRaw[p + 2] = 6;
    shadowRaw[p + 3] = Math.round(resizedRaw[p + 3] * 0.58);
  }

  const shadow = await sharp(shadowRaw, {
    raw: { width: rInfo.width, height: rInfo.height, channels: 4 },
  })
    .blur(20)
    .png()
    .toBuffer();

  return { cutout, shadow, width: rInfo.width, height: rInfo.height };
}

function createStageSvg(width, height, options = {}) {
  const {
    baseHex = "#111111",
    spotCx = "50%",
    spotCy = "38%",
    spotR = "56%",
    spotColor = "#2E2E33",
    rimColor = "#232327",
    floorY = Math.round(height * 0.84),
  } = options;

  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <radialGradient id="spot" cx="${spotCx}" cy="${spotCy}" r="${spotR}">
          <stop offset="0%" stop-color="${spotColor}" stop-opacity="0.95" />
          <stop offset="52%" stop-color="${rimColor}" stop-opacity="0.55" />
          <stop offset="100%" stop-color="${baseHex}" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="ambient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#18181B" />
          <stop offset="65%" stop-color="${baseHex}" />
          <stop offset="100%" stop-color="#09090B" />
        </linearGradient>
        <radialGradient id="floorGlow" cx="${spotCx}" cy="50%" r="48%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#ambient)" />
      <rect width="${width}" height="${height}" fill="url(#spot)" />
      <ellipse cx="${Math.round(width * (parseFloat(spotCx) / 100))}" cy="${floorY}" rx="${Math.round(width * 0.34)}" ry="${Math.round(height * 0.04)}" fill="url(#floorGlow)" />
      <line x1="0" y1="${floorY}" x2="${width}" y2="${floorY}" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1" />
    </svg>
  `);
}

function createBottomScrimSvg(width, height, strength = 0.86) {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#111111" stop-opacity="0" />
          <stop offset="58%" stop-color="#111111" stop-opacity="0" />
          <stop offset="82%" stop-color="#111111" stop-opacity="${(strength * 0.62).toFixed(2)}" />
          <stop offset="100%" stop-color="#111111" stop-opacity="${strength.toFixed(2)}" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#scrim)" />
    </svg>
  `);
}

async function buildHeroMain() {
  const W = 1600;
  const H = 1000;
  const stage = createStageSvg(W, H, {
    baseHex: "#111111",
    spotCx: "52%",
    spotCy: "36%",
    spotR: "54%",
    spotColor: "#2D2D32",
    rimColor: "#1B1B1F",
    floorY: 845,
  });

  const barca = await extractJerseyCutout("barcelona-home", 640, 853);
  const madrid = await extractJerseyCutout("real-madrid-home", 700, 933);
  const scrim = createBottomScrimSvg(W, H, 0.88);

  const destination = path.join(OUT, "hero-main.webp");
  await sharp(stage)
    .composite([
      { input: barca.shadow, left: 690, top: 82 },
      { input: barca.cutout, left: 676, top: 62 },
      { input: madrid.shadow, left: 322, top: 46 },
      { input: madrid.cutout, left: 304, top: 24 },
      { input: scrim, left: 0, top: 0 },
    ])
    .webp({ quality: 88, effort: 6 })
    .toFile(destination);

  return { name: "hero-main.webp", width: W, height: H };
}

async function buildSingleBanner({
  file,
  slug,
  width,
  height,
  jerseyW,
  jerseyH,
  left,
  top,
  spotColor,
  rimColor,
}) {
  const stage = createStageSvg(width, height, {
    baseHex: "#111111",
    spotCx: "50%",
    spotCy: "40%",
    spotR: "58%",
    spotColor,
    rimColor,
    floorY: Math.round(height * 0.84),
  });

  const kit = await extractJerseyCutout(slug, jerseyW, jerseyH);
  const scrim = createBottomScrimSvg(width, height, 0.88);

  const destination = path.join(OUT, file);
  await sharp(stage)
    .composite([
      { input: kit.shadow, left: left + 14, top: top + 20 },
      { input: kit.cutout, left, top },
      { input: scrim, left: 0, top: 0 },
    ])
    .webp({ quality: 88, effort: 6 })
    .toFile(destination);

  return { name: file, width, height, source: slug };
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });

  const specs = [
    await buildHeroMain(),
    await buildSingleBanner({
      file: "campaign-player.webp",
      slug: "real-madrid-away",
      width: 1200,
      height: 1500,
      jerseyW: 1020,
      jerseyH: 1360,
      left: 90,
      top: 50,
      spotColor: "#322A28",
      rimColor: "#1D1B1C",
    }),
    await buildSingleBanner({
      file: "campaign-fan.webp",
      slug: "real-betis-home",
      width: 1200,
      height: 1500,
      jerseyW: 980,
      jerseyH: 1307,
      left: 110,
      top: 68,
      spotColor: "#232B28",
      rimColor: "#181C1B",
    }),
    await buildSingleBanner({
      file: "campaign-men.webp",
      slug: "real-madrid-home",
      width: 1000,
      height: 1250,
      jerseyW: 840,
      jerseyH: 1120,
      left: 80,
      top: 48,
      spotColor: "#2E2E34",
      rimColor: "#1B1B1F",
    }),
    await buildSingleBanner({
      file: "campaign-women.webp",
      slug: "barcelona-home",
      width: 1000,
      height: 1250,
      jerseyW: 840,
      jerseyH: 1120,
      left: 80,
      top: 48,
      spotColor: "#2C2430",
      rimColor: "#1A1820",
    }),
    await buildSingleBanner({
      file: "campaign-kids.webp",
      slug: "atletico-madrid-home",
      width: 1000,
      height: 1250,
      jerseyW: 840,
      jerseyH: 1120,
      left: 80,
      top: 48,
      spotColor: "#302325",
      rimColor: "#1B1719",
    }),
  ];

  console.log(JSON.stringify({ status: "PASS", directory: OUT, generated: specs }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
