#!/usr/bin/env node
/**
 * Local rendering observations for the three purchase-intent pages.
 *
 * These are *laboratory* numbers: one machine, one Chromium, a simulated mobile
 * profile. They are not field Core Web Vitals and must never be reported as
 * real-user data. They exist to catch a regression between two builds of this
 * repository, measured the same way.
 *
 *   BASE_URL=http://127.0.0.1:4321 LABEL=after npm run measure:pages
 *
 * Output: test-results/performance/<label>.json
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:4321').replace(
  /\/$/,
  '',
);
const LABEL = process.env.LABEL || 'run';
// Default: the three purchase-intent pages. Set PAGES to measure others with
// the identical method, e.g. PAGES="awards=>/en/awards/,certifications=>/en/certifications/".
const PAGES = process.env.PAGES
  ? process.env.PAGES.split(',').map((entry) => {
      const [name, path] = entry.split('=>').map((part) => part.trim());
      if (!name || !path) {
        throw new Error(`PAGES entry must be "name=>/path": ${entry}`);
      }
      return { name, path };
    })
  : [
      { name: 'home', path: '/en/' },
      { name: 'hair-oil pillar', path: '/en/hair-oil/' },
      {
        name: 'hair oil 200 ml',
        path: '/en/products/mariyas-hair-oil-200-ml/',
      },
    ];
const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844, throttle: true },
  { name: 'desktop', width: 1440, height: 900, throttle: false },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

const results = [];
try {
  for (const viewport of VIEWPORTS) {
    for (const target of PAGES) {
      for (let sample = 1; sample <= 3; sample += 1) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          isMobile: viewport.throttle,
          hasTouch: viewport.throttle,
        });
        const page = await context.newPage();
        if (viewport.throttle) {
          const client = await context.newCDPSession(page);
          await client.send('Network.enable');
          await client.send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 150,
            downloadThroughput: 1_600_000 / 8,
            uploadThroughput: 750_000 / 8,
          });
          await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        }
        await page.addInitScript(() => {
          window.__perf = { lcp: 0, cls: 0, inp: null, lcpElement: null };
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__perf.lcp = entry.startTime;
              window.__perf.lcpElement = entry.element?.tagName ?? null;
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.__perf.cls += entry.value;
          }).observe({ type: 'layout-shift', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              window.__perf.inp = Math.max(
                window.__perf.inp ?? 0,
                entry.duration,
              );
          }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
        });
        const response = await page.goto(`${BASE}${target.path}`, {
          waitUntil: 'load',
        });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1200);
        // One interaction, so an INP candidate exists at all.
        const started = Date.now();
        await page.mouse.click(5, 5).catch(() => {});
        const clickMs = Date.now() - started;
        const metrics = await page.evaluate(() => {
          const resources = performance.getEntriesByType('resource');
          return {
            ...window.__perf,
            transferBytes: resources.reduce(
              (sum, entry) => sum + (entry.transferSize || 0),
              0,
            ),
            domNodes: document.getElementsByTagName('*').length,
          };
        });
        results.push({
          label: LABEL,
          page: target.name,
          path: target.path,
          viewport: viewport.name,
          profile: viewport.throttle ? 'simulated-mobile' : 'local-unthrottled',
          sample,
          status: response?.status() ?? 0,
          lcpMs: Math.round(metrics.lcp),
          lcpElement: metrics.lcpElement,
          cls: Number(metrics.cls.toFixed(4)),
          inpCandidateMs: Math.round(metrics.inp ?? clickMs),
          transferBytes: metrics.transferBytes,
          domNodes: metrics.domNodes,
        });
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const summary = [];
for (const page of PAGES) {
  for (const viewport of VIEWPORTS) {
    const rows = results.filter(
      (row) => row.page === page.name && row.viewport === viewport.name,
    );
    if (rows.length === 0) continue;
    summary.push({
      label: LABEL,
      page: page.name,
      viewport: viewport.name,
      profile: rows[0].profile,
      lcpMedianMs: median(rows.map((row) => row.lcpMs)),
      clsMedian: Number(median(rows.map((row) => row.cls)).toFixed(4)),
      inpCandidateMedianMs: median(rows.map((row) => row.inpCandidateMs)),
      transferBytesMedian: median(rows.map((row) => row.transferBytes)),
      samples: rows.length,
    });
  }
}

const output = resolve('test-results/performance');
await mkdir(output, { recursive: true });
await writeFile(
  resolve(output, `${LABEL}.json`),
  JSON.stringify(
    {
      base: BASE,
      generatedAt: new Date().toISOString(),
      summary,
      samples: results,
    },
    null,
    2,
  ) + '\n',
);
console.log(`measure-purchase-pages: ${LABEL} → ${summary.length} rows`);
for (const row of summary)
  console.log(
    [
      row.page.padEnd(16),
      row.viewport.padEnd(8),
      `LCP ${String(row.lcpMedianMs).padStart(5)} ms`,
      `CLS ${String(row.clsMedian).padEnd(6)}`,
      `INP candidate ${String(row.inpCandidateMedianMs).padStart(4)} ms`,
      `${Math.round(row.transferBytesMedian / 1024)} KB`,
    ].join('  '),
  );
