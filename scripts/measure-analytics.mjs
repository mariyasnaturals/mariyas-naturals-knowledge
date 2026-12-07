#!/usr/bin/env node
/**
 * Laboratory check that the measurement integration did not cost the visitor
 * anything measurable.
 *
 * The same mobile profile is used for every run (390 × 844, 4× CPU, slow 4G),
 * and the measurement states are compared against an unmeasured build of the
 * same commit:
 *
 *   baseline   a build with no Measurement ID (staging shape)
 *   banner     the measured build, banner open, no tag loaded yet
 *   accepted   the measured build after "Allow measurement"
 *
 * Google's own script is aborted in every run, including the two that would load
 * it: this machine has no route to Google, and the numbers are meant to isolate
 * what *this site* costs. They are laboratory observations, never field Core Web
 * Vitals.
 *
 *   BASE_URL=http://127.0.0.1:4321 ANALYTICS_URL=http://127.0.0.1:4325 \
 *     node scripts/measure-analytics.mjs
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:4321').replace(
  /\/$/,
  '',
);
const ANALYTICS = (process.env.ANALYTICS_URL || '').replace(/\/$/, '');
const PAGES = [
  { name: 'home', path: '/en/' },
  { name: 'hair oil 200 ml', path: '/en/products/mariyas-hair-oil-200-ml/' },
  { name: 'home (Malayalam)', path: '/ml/' },
];
const GOOGLE = /googletagmanager\.com|google-analytics\.com/;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

const measure = async ({ url, state }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  // Whatever the state, Google is unreachable here; the site's own behaviour is
  // what is being compared.
  await page.route('**/*', (route) =>
    GOOGLE.test(route.request().url()) ? route.abort() : route.continue(),
  );
  const client = await context.newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1_600_000 / 8,
    uploadThroughput: 750_000 / 8,
  });
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        window.__perf.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) window.__perf.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  if (state === 'accepted') {
    const accept = page.locator('[data-consent-accept]');
    if (await accept.count()) await accept.click();
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  const metrics = await page.evaluate(() => ({
    lcp: Math.round(window.__perf.lcp),
    cls: Number(window.__perf.cls.toFixed(4)),
    domNodes: document.getElementsByTagName('*').length,
    scripts: document.querySelectorAll('script').length,
  }));
  await context.close();
  return metrics;
};

const runs = [];
for (const page of PAGES) {
  for (const sample of [1, 2, 3]) {
    runs.push({
      page: page.name,
      state: 'baseline',
      ...(await measure({ url: `${BASE}${page.path}`, state: 'baseline' })),
    });
    if (ANALYTICS) {
      for (const state of ['banner', 'accepted']) {
        runs.push({
          page: page.name,
          state,
          ...(await measure({ url: `${ANALYTICS}${page.path}`, state })),
        });
      }
    }
    sample;
  }
}
await browser.close();

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

const summary = {};
for (const run of runs) {
  const key = `${run.page} · ${run.state}`;
  summary[key] ??= { lcp: [], cls: [], domNodes: [] };
  summary[key].lcp.push(run.lcp);
  summary[key].cls.push(run.cls);
  summary[key].domNodes.push(run.domNodes);
}
const table = Object.entries(summary).map(([key, value]) => ({
  state: key,
  lcpMs: median(value.lcp),
  cls: Number(median(value.cls).toFixed(4)),
  domNodes: median(value.domNodes),
}));

await mkdir('test-results/performance', { recursive: true });
await writeFile(
  'test-results/performance/analytics.json',
  JSON.stringify({ runs, table }, null, 2),
);

for (const row of table) {
  console.log(
    `${row.state.padEnd(38)} LCP ${String(row.lcpMs).padStart(5)} ms   CLS ${row.cls
      .toFixed(2)
      .padStart(4)}   nodes ${row.domNodes}`,
  );
}
console.log('written to test-results/performance/analytics.json');
