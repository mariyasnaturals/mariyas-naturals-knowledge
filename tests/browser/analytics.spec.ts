import { test, expect, type Page } from '@playwright/test';

/**
 * Measurement is deliberately off: no GA4 property is approved for
 * `mariyasnaturals.in`, so `PUBLIC_ANALYTICS_MEASUREMENT_ID` is unset and no
 * gtag request exists. What the site still does is record its event stream on
 * the page's own `window.dataLayer` array, which is what these tests read.
 *
 * The events are checked *in the page*, never against a GA endpoint: no network
 * is reachable from the test environment, and the point of the assertion is that
 * the names exist and mean what the component documents.
 */

const EVENT_NAMES = [
  'product_view',
  'outbound_product_click',
  'outbound_store_click',
  'whatsapp_click',
  'language_select',
  'outbound_click',
];

const PRODUCT_PATH = '/en/products/mariyas-hair-oil-200-ml/';

/** Stops a click from navigating or opening a tab, without stopping listeners. */
async function freezeNavigation(page: Page) {
  await page.evaluate(() => {
    window.addEventListener(
      'click',
      (event) => {
        const anchor = (event.target as Element | null)?.closest?.('a');
        if (anchor) event.preventDefault();
      },
      { capture: true },
    );
  });
}

const events = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as { dataLayer: Array<{ event?: string }> }
    ).dataLayer.map((entry) => entry.event),
  );

test.describe('analytics (measurement disabled, page-local events only)', () => {
  test('no measurement ID is configured and no tag is requested', async ({
    page,
  }) => {
    const offsite: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith('http://127.0.0.1:4321')) offsite.push(url);
    });

    await page.goto('/en/');

    const state = await page.evaluate(
      () =>
        (
          window as unknown as {
            mariyasAnalytics: { enabled: boolean; measurementId: string };
          }
        ).mariyasAnalytics,
    );
    // Whatever the build was given, the state must be consistent with it: a
    // real G- id turns measurement on, and nothing else does.
    expect(state.enabled).toBe(/^G-[A-Z0-9]{4,}$/.test(state.measurementId));
    expect(
      await page.evaluate(() =>
        Array.isArray((window as unknown as { dataLayer?: unknown }).dataLayer),
      ),
    ).toBe(true);
    expect(offsite.filter((url) => url.includes('googletagmanager'))).toEqual(
      [],
    );
  });

  test('a product page view records product_view and nothing purchase-like', async ({
    page,
  }) => {
    await page.goto(PRODUCT_PATH);

    const names = await events(page);
    expect(names).toContain('product_view');
    expect(names).not.toContain('purchase');
    expect(names).not.toContain('add_to_cart');

    const entry = await page.evaluate(() =>
      (
        window as unknown as { dataLayer: Array<Record<string, unknown>> }
      ).dataLayer.find((item) => item.event === 'product_view'),
    );
    expect(entry?.page_type).toBe('product');
    expect(entry?.page_language).toBe('en');
    expect(entry?.page_path).toBe(PRODUCT_PATH);
  });

  test('every documented event name is recorded from a real interaction', async ({
    page,
  }) => {
    // Product page: product_view, then an outbound product click.
    await page.goto(PRODUCT_PATH);
    await freezeNavigation(page);
    await page.locator('a[data-outbound-product]').first().click();
    const productNames = await events(page);
    expect(productNames).toContain('product_view');
    expect(productNames).toContain('outbound_product_click');

    // Home page: the store, WhatsApp, language and other off-site links.
    await page.goto('/en/');
    await freezeNavigation(page);
    // dispatchEvent rather than click: the language switcher and social links
    // live in chrome that is collapsed at some widths, and the assertions are
    // about the recorded events, not about pointer hit-testing.
    const fire = async (selector: string) =>
      page.locator(selector).first().dispatchEvent('click');
    await fire('a[data-outbound-store]');
    await fire('a[data-whatsapp]');
    await fire('a[data-language-select]');
    await fire(
      'a[href^="http"]:not([data-outbound-product]):not([data-outbound-store]):not([data-whatsapp]):not([data-language-select])',
    );

    const names = await events(page);
    for (const name of EVENT_NAMES.filter(
      (item) => item !== 'product_view' && item !== 'outbound_product_click',
    )) {
      expect(names, `${name} should be recorded`).toContain(name);
    }
    expect(names).not.toContain('purchase');
  });

  test('outbound product clicks carry the store identifiers, not an order', async ({
    page,
  }) => {
    await page.goto(PRODUCT_PATH);
    await freezeNavigation(page);
    await page.locator('a[data-outbound-product]').first().click();

    const entry = (await page.evaluate(() =>
      (
        window as unknown as { dataLayer: Array<Record<string, unknown>> }
      ).dataLayer.find((item) => item.event === 'outbound_product_click'),
    )) as Record<string, unknown> | undefined;

    expect(entry).toBeTruthy();
    expect(String(entry?.product_id)).toMatch(/^mn-\d+$/);
    expect(String(entry?.product_store_id)).toMatch(/^\d+$/);
    expect(String(entry?.link_url)).toMatch(
      /^https:\/\/www\.mariyasnaturals\.com\//,
    );
    expect(Object.keys(entry ?? {})).not.toContain('transaction_id');
    expect(Object.keys(entry ?? {})).not.toContain('value');
  });
});
