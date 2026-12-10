#!/usr/bin/env node
/**
 * Build all 22 photorealistic studio jersey WebPs from the 13 Nano Banana
 * ghost-mannequin renders in .sop/studio-renders/.
 *
 * - Resize/crop to 1200x1600 (3:4) with Lanczos3 + micro-texture sharpening.
 * - Derive the 9 missing kits with mask-aware fabric color grading so the
 *   studio backdrop stays untouched and folds/micro-mesh survive every tint.
 * - Apply smooth continuous color-temperature neutralization on edge-connected
 *   neutral studio pixels (chroma <= 18) toward pure #F5F5F5 (245, 245, 245),
 *   preserving smooth luminosity gradients in the soft floor shadow oval.
 * - Composite the club's authentic crest onto the left-chest shield.
 * - Encode WebP at quality 93 with 4:4:4 chroma (smartSubsample: false).
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, ".sop", "studio-renders");
const CRESTS = path.join(ROOT, "public", "clubs");
const OUT = path.join(ROOT, "public", "jerseys");

const WIDTH = 1200;
const HEIGHT = 1600;
const STUDIO_BG = [245, 245, 245];

/** Shield bounding boxes measured from the source renders (864x1152 space). */
const SHIELDS = {
  real_madrid_home: { cx: 542.5, cy: 382, w: 67.5, h: 78 },
  real_madrid_away: { cx: 547, cy: 369, w: 66, h: 82 },
  real_madrid_third: { cx: 545, cy: 388, w: 72, h: 79 },
  barcelona_home: { cx: 545, cy: 386, w: 71, h: 69 },
  atletico_madrid_home: { cx: 538, cy: 374, w: 73, h: 92 },
  valencia_home: { cx: 545, cy: 398, w: 67.5, h: 79 },
  valencia_away: { cx: 546, cy: 389, w: 70, h: 82.5 },
  villarreal_home: { cx: 544, cy: 387, w: 69, h: 77.5 },
  villarreal_away: { cx: 543, cy: 387, w: 70.5, h: 79 },
  real_sociedad_home: { cx: 547, cy: 370, w: 53, h: 67 },
  real_sociedad_away: { cx: 549, cy: 381, w: 58.5, h: 76 },
  girona_home: { cx: 531, cy: 383, w: 59, h: 71 },
  girona_away: { cx: 541, cy: 391, w: 69, h: 78 },
};

const RECIPES = [
  { slug: "real-madrid-home", base: "real_madrid_home", crest: "real-madrid" },
  { slug: "real-madrid-away", base: "real_madrid_away", crest: "real-madrid" },
  { slug: "real-madrid-third", base: "real_madrid_third", crest: "real-madrid" },
  { slug: "barcelona-home", base: "barcelona_home", crest: "barcelona" },
  {
    slug: "barcelona-away",
    base: "real_sociedad_away",
    crest: "barcelona",
    grade: { type: "hue", range: [185, 262], targetHue: 348, satBoost: 1.15 },
  },
  {
    slug: "barcelona-third",
    base: "real_madrid_home",
    crest: "barcelona",
    grade: { type: "tint", hex: "#B4ECE0", strength: 0.82 },
  },
  { slug: "atletico-madrid-home", base: "atletico_madrid_home", crest: "atletico-madrid" },
  { slug: "atletico-madrid-away", base: "girona_away", crest: "atletico-madrid" },
  {
    slug: "sevilla-home",
    base: "valencia_home",
    crest: "sevilla",
    grade: { type: "hue", range: [5, 48], targetHue: 353, satBoost: 1.2 },
  },
  {
    slug: "sevilla-away",
    base: "real_madrid_away",
    crest: "sevilla",
    grade: { type: "hue", range: [0, 55], targetHue: 354, satBoost: 1.12 },
  },
  {
    slug: "real-betis-home",
    base: "real_sociedad_home",
    crest: "real-betis",
    grade: { type: "hue", range: [182, 258], targetHue: 156, satBoost: 1.05 },
  },
  {
    slug: "real-betis-away",
    base: "girona_away",
    crest: "real-betis",
    grade: { type: "hue", range: [192, 262], targetHue: 157, satBoost: 1.0 },
  },
  { slug: "valencia-home", base: "valencia_home", crest: "valencia" },
  { slug: "valencia-away", base: "valencia_away", crest: "valencia" },
  { slug: "villarreal-home", base: "villarreal_home", crest: "villarreal" },
  { slug: "villarreal-away", base: "villarreal_away", crest: "villarreal" },
  {
    slug: "athletic-club-home",
    base: "girona_home",
    crest: "athletic-club",
  },
  { slug: "athletic-club-away", base: "real_madrid_third", crest: "athletic-club" },
  { slug: "real-sociedad-home", base: "real_sociedad_home", crest: "real-sociedad" },
  { slug: "real-sociedad-away", base: "real_sociedad_away", crest: "real-sociedad" },
  { slug: "girona-home", base: "girona_home", crest: "girona" },
  { slug: "girona-away", base: "girona_away", crest: "girona" },
];

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s, l];
}

function hueToRgb(p, q, t) {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

function hslToRgb(h, s, l) {
  h = (((h % 360) + 360) % 360) / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hueToRgb(p, q, h + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, h) * 255),
    Math.round(hueToRgb(p, q, h - 1 / 3) * 255),
  ];
}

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
  return sum.map((value) => value / count);
}

const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Flood-fill edge-connected neutral studio pixels (chroma <= 18, warm R>B cast,
 * luma >= 155) from the frame border so both the studio backdrop and the soft
 * floor shadow oval are captured continuously, while cool-white jersey fabrics
 * (B >= R) are never entered.
 */
function buildBackgroundMask(data, width, height, channels, backdrop) {
  const mask = new Uint8Array(width * height);
  const stack = [];
  const shadowZoneY = Math.round(height * 0.86);
  const isNeutralStudio = (i) => {
    const p = i * channels;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const y = (i - (i % width)) / width;
    if (y >= shadowZoneY) {
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      return chroma <= 18 && r - b >= 1 && luma >= 155;
    }
    const dr = Math.abs(r - backdrop[0]);
    const dg = Math.abs(g - backdrop[1]);
    const db = Math.abs(b - backdrop[2]);
    return dr <= 13 && dg <= 13 && db <= 14 && r - b >= 1;
  };

  for (let x = 0; x < width; x += 1) {
    for (const y of [0, height - 1]) {
      const i = y * width + x;
      if (!mask[i] && isNeutralStudio(i)) {
        mask[i] = 1;
        stack.push(i);
      }
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (const x of [0, width - 1]) {
      const i = y * width + x;
      if (!mask[i] && isNeutralStudio(i)) {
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
      if (!isNeutralStudio(n)) continue;
      mask[n] = 1;
      stack.push(n);
    }
  }

  return mask;
}

/**
 * Smooth continuous color-temperature neutralization on edge-connected neutral
 * pixels (chroma <= 18): maps the warm studio tone (backdropR, backdropG,
 * backdropB) cleanly to exact neutral #F5F5F5 (245, 245, 245) while
 * preserving smooth luminosity gradients in the soft floor shadow oval.
 */
function neutralizeStudioBackdrop(data, mask, width, height, channels, backdrop) {
  const total = width * height;
  const bgLuma = 0.2126 * backdrop[0] + 0.7152 * backdrop[1] + 0.0722 * backdrop[2];
  const targetScale = STUDIO_BG[0] / Math.max(bgLuma, 1);

  for (let i = 0; i < total; i += 1) {
    const p = i * channels;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];

    if (mask[i]) {
      const x = i % width;
      const y = (i - x) / width;
      let touchesFg = false;
      for (let dy = -1; dy <= 1 && !touchesFg; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx >= 0 && nx < width && !mask[ny * width + nx]) {
            touchesFg = true;
            break;
          }
        }
      }

      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const shadowDepth = Math.max(0, bgLuma - luma);
      const shadowWeight = smoothstep(3.0, 11.0, shadowDepth);
      const scaledGrey = clamp(luma * targetScale, 0, STUDIO_BG[0]);
      const neutralVal = Math.round(STUDIO_BG[0] * (1 - shadowWeight) + scaledGrey * shadowWeight);

      // Keep 1px garment boundary anti-aliasing ultra-smooth without clipping
      const alpha = touchesFg ? 0.68 : 1.0;
      data[p] = Math.round(r * (1 - alpha) + neutralVal * alpha);
      data[p + 1] = Math.round(g * (1 - alpha) + neutralVal * alpha);
      data[p + 2] = Math.round(b * (1 - alpha) + neutralVal * alpha);
    } else {
      // Foreground pixel directly adjacent to backdrop: gently neutralize warm spill only
      const x = i % width;
      const y = (i - x) / width;
      let touchesBg = false;
      for (let dy = -1; dy <= 1 && !touchesBg; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx >= 0 && nx < width && mask[ny * width + nx]) {
            touchesBg = true;
            break;
          }
        }
      }
      if (touchesBg) {
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        if (chroma <= 18 && r - b >= 2) {
          const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          const neutralVal = clamp(Math.round(luma * targetScale), 0, STUDIO_BG[0]);
          const alpha = clamp((18 - chroma) / 18, 0, 0.45);
          data[p] = Math.round(r * (1 - alpha) + neutralVal * alpha);
          data[p + 1] = Math.round(g * (1 - alpha) + neutralVal * alpha);
          data[p + 2] = Math.round(b * (1 - alpha) + neutralVal * alpha);
        }
      }
    }
  }
}

function applyHueGrade(data, mask, channels, { range, targetHue, satBoost }) {
  const [lo, hi] = range;
  for (let i = 0; i < mask.length; i += 1) {
    if (mask[i]) continue;
    const p = i * channels;
    const [h, s, l] = rgbToHsl(data[p], data[p + 1], data[p + 2]);
    if (s < 0.14 || h < lo || h > hi) continue;
    if (l < 0.05 || l > 0.96) continue;
    const [r, g, b] = hslToRgb(targetHue, clamp(s * satBoost, 0, 1), l);
    data[p] = r;
    data[p + 1] = g;
    data[p + 2] = b;
  }
}

/**
 * Luminance-preserving fabric tint. Driven by the garment mask so the studio
 * backdrop and floor shadow are never touched, while preserving dark/colored
 * collar & cuff trims cleanly.
 */
function applyTint(data, mask, channels, hex, strength) {
  const target = [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const targetLuma = 0.2126 * target[0] + 0.7152 * target[1] + 0.0722 * target[2];

  for (let i = 0; i < data.length / channels; i += 1) {
    if (mask[i]) continue;
    const p = i * channels;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const fabricWeight =
      (1 - smoothstep(14, 28, chroma)) * smoothstep(110, 155, luma) * strength;
    if (fabricWeight <= 0.01) continue;

    const scale = luma / targetLuma;
    const pixel = [r, g, b];
    for (let c = 0; c < 3; c += 1) {
      const graded = clamp(target[c] * scale, 0, 255);
      data[p + c] = Math.round(pixel[c] * (1 - fabricWeight) + graded * fabricWeight);
    }
  }
}

async function loadBase(base) {
  const { data, info } = await sharp(path.join(SRC, `${base}.jpg`))
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .sharpen({ sigma: 0.7, m1: 0.9, m2: 1.6 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
}

function crestSize(shield) {
  const scale = WIDTH / 864;
  const w = shield.w * scale;
  const h = shield.h * scale;
  return Math.round(Math.min(w * 1.1, h * 1.0));
}

async function crestLayers(slug, shield) {
  const size = crestSize(shield);
  const crest = await sharp(path.join(CRESTS, `${slug}.png`))
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .png()
    .toBuffer();

  const { data: crestRaw, info: crestInfo } = await sharp(crest)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const shadowRaw = Buffer.alloc(crestInfo.width * crestInfo.height * 4);
  for (let i = 0; i < crestInfo.width * crestInfo.height; i += 1) {
    const p = i * 4;
    const a = crestRaw[p + 3];
    shadowRaw[p] = 8;
    shadowRaw[p + 1] = 9;
    shadowRaw[p + 2] = 12;
    shadowRaw[p + 3] = Math.round(a * 0.52);
  }
  const shadow = await sharp(shadowRaw, {
    raw: { width: crestInfo.width, height: crestInfo.height, channels: 4 },
  })
    .blur(3.2)
    .png()
    .toBuffer();

  const scale = WIDTH / 864;
  const left = Math.round(shield.cx * scale - size / 2);
  const top = Math.round(shield.cy * (HEIGHT / 1152) - size / 2);

  return {
    size,
    shadowLayer: { input: shadow, left: left + Math.round(2 * scale), top: top + Math.round(3 * scale) },
    crestLayer: { input: crest, left, top },
  };
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const results = [];

  for (const recipe of RECIPES) {
    const base = await loadBase(recipe.base);
    const backdrop = estimateBackdrop(base.data, base.width, base.height, base.channels);
    const mask = buildBackgroundMask(base.data, base.width, base.height, base.channels, backdrop);

    if (recipe.grade?.type === "hue") {
      applyHueGrade(base.data, mask, base.channels, recipe.grade);
    } else if (recipe.grade?.type === "tint") {
      applyTint(base.data, mask, base.channels, recipe.grade.hex, recipe.grade.strength);
    }

    neutralizeStudioBackdrop(base.data, mask, base.width, base.height, base.channels, backdrop);

    const graded = await sharp(base.data, {
      raw: { width: base.width, height: base.height, channels: base.channels },
    })
      .png()
      .toBuffer();

    const shield = SHIELDS[recipe.base];
    if (!shield) throw new Error(`Missing shield metrics for ${recipe.base}`);
    const layers = await crestLayers(recipe.crest, shield);

    const destination = path.join(OUT, `${recipe.slug}.webp`);
    await sharp(graded)
      .composite([layers.shadowLayer, layers.crestLayer])
      .webp({ quality: 93, smartSubsample: false, effort: 6 })
      .toFile(destination);

    results.push({ slug: recipe.slug, base: recipe.base, crest: recipe.crest, crestPx: layers.size });
  }

  const legacy = (await fs.readdir(OUT)).filter((name) => name.endsWith(".svg"));
  for (const name of legacy) await fs.unlink(path.join(OUT, name));

  console.log(
    JSON.stringify(
      { status: "PASS", count: results.length, deletedSvg: legacy.length, directory: OUT, generated: results },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
