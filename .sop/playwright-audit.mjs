#!/usr/bin/env node
/**
 * Playwright Multi-Viewport & Multi-Locale Layout/Console Audit Template
 * Zero external dependencies beyond `playwright` installed in the target project.
 * Usage:
 *   node .sop/playwright-audit.mjs --url http://127.0.0.1:3000 --locales ar,en
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 }
];

function parseArgs(argv) {
  const args = {
    url: 'http://127.0.0.1:3000',
    locales: ['default'],
    evidenceDir: path.resolve(process.cwd(), '.sop', 'evidence'),
    timeoutMs: 30000,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help' || token === '-h') args.help = true;
    else if (token === '--url' && argv[i + 1]) args.url = argv[++i];
    else if (token === '--locales' && argv[i + 1]) {
      args.locales = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (token === '--evidence-dir' && argv[i + 1]) {
      args.evidenceDir = path.resolve(argv[++i]);
    } else if (token === '--timeout' && argv[i + 1]) {
      args.timeoutMs = Number(argv[++i]) || 30000;
    }
  }
  return args;
}

function printHelp() {
  console.log(`Usage: node .sop/playwright-audit.mjs [options]

Options:
  --url <url>             Base URL of the running server (default: http://127.0.0.1:3000)
  --locales <l1,l2,...>   Comma-separated locales to test (default: default)
  --evidence-dir <dir>    Directory for full-page PNG screenshots (default: .sop/evidence)
  --timeout <ms>          Navigation timeout in milliseconds (default: 30000)
  --help, -h              Show help`);
}

async function loadPlaywright() {
  const require = createRequire(path.join(process.cwd(), 'package.json'));
  try {
    return require('playwright');
  } catch {
    try {
      return await import('playwright');
    } catch {
      throw new Error(
        'Playwright package is not installed in this project. Install devDependency via: pnpm add -D playwright && pnpm exec playwright install chromium'
      );
    }
  }
}

function buildTargetUrl(baseUrl, locale) {
  const normalized = baseUrl.replace(/\/+$/, '');
  if (!locale || locale === 'default') return normalized;
  return `${normalized}/${locale}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  fs.mkdirSync(args.evidenceDir, { recursive: true });

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });

  const results = [];
  const failures = [];

  try {
    for (const locale of args.locales) {
      const targetUrl = buildTargetUrl(args.url, locale);

      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height }
        });
        const page = await context.newPage();

        const consoleErrors = [];
        const pageErrors = [];

        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        });
        page.on('pageerror', (err) => {
          pageErrors.push(err?.message || String(err));
        });

        let status = null;
        let overflowPx = 0;
        const screenshotName = `${locale}-${vp.name}-${vp.width}x${vp.height}.png`;
        const screenshotPath = path.join(args.evidenceDir, screenshotName);

        try {
          const response = await page.goto(targetUrl, {
            waitUntil: 'networkidle',
            timeout: args.timeoutMs
          });
          status = response ? response.status() : null;

          await page.evaluate(() => document.fonts?.ready);
          overflowPx = await page.evaluate(() => {
            return Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          });

          await page.screenshot({ path: screenshotPath, fullPage: true });
        } catch (err) {
          pageErrors.push(err?.message || String(err));
        } finally {
          await context.close();
        }

        const passed =
          (status === null || (status >= 200 && status < 400)) &&
          overflowPx === 0 &&
          consoleErrors.length === 0 &&
          pageErrors.length === 0;

        const entry = {
          locale,
          viewport: `${vp.width}x${vp.height}`,
          url: targetUrl,
          httpStatus: status,
          horizontalOverflowPx: overflowPx,
          consoleErrorCount: consoleErrors.length,
          pageErrorCount: pageErrors.length,
          screenshotPath,
          status: passed ? 'PASS' : 'FAIL'
        };
        results.push(entry);

        if (!passed) {
          failures.push({
            ...entry,
            consoleErrors,
            pageErrors
          });
        }
      }
    }
  } finally {
    await browser.close();
  }

  const report = {
    status: failures.length === 0 ? 'PASS' : 'FAIL',
    checked: results.length,
    failed: failures.length,
    results,
    failures
  };

  console.log(JSON.stringify(report, null, 2));
  process.exit(failures.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(
    JSON.stringify(
      {
        status: 'FAIL',
        error: err?.message || String(err)
      },
      null,
      2
    )
  );
  process.exit(1);
});
