import { test, expect, type Page } from '@playwright/test';

/**
 * The measured build: `dist-analytics`, built with
 * `PUBLIC_ANALYTICS_MEASUREMENT_ID=G-1X77JJDQ9E` and the local review flag.
 *
 * Every request to Google is intercepted and aborted, so these tests prove what
 * the page *asks Google to do* — the tag URL, the consent commands, the config
 * and one event command per interaction. They cannot prove that GA4 accepted
 * anything: that is the post-upload Tag Assistant / DebugView checklist in
 * docs/ga4-integration.md, and nothing here claims otherwise.
 */

const MEASUREMENT_ID = 'G-1X77JJDQ9E';
const GOOGLE = /googletagmanager\.com|google-analytics\.com|googleadservices/;
const PRODUCT_PATH = '/en/products/mariyas-hair-oil-200-ml/';

type Command = unknown[];

/** Blocks Google and records what was attempted. */
async function watchGoogle(page: Page) {
  const hits: string[] = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (GOOGLE.test(url)) {
      hits.push(url);
      return route.abort();
    }
    return route.continue();
  });
  return hits;
}

/** The gtag command stream: each call is `arguments`, so it is array-like. */
const commands = (page: Page): Promise<Command[]> =>
  page.evaluate(() =>
    ((window as unknown as { dataLayer: ArrayLike<unknown> }).dataLayer ?? [])
      .length
      ? Array.from(
          (window as unknown as { dataLayer: unknown[] }).dataLayer,
          (entry) => Array.from(entry as ArrayLike<unknown>),
        )
      : [],
  );

const eventCommands = (list: Command[]) =>
  list.filter((command) => command[0] === 'event') as [
    string,
    string,
    Record<string, unknown>,
  ][];

const state = (page: Page) =>
  page.evaluate(
    () =>
      (
        window as unknown as {
          mariyasAnalytics: {
            measurementId: string;
            enabled: boolean;
            allowed: boolean;
            consent: string;
            tagLoaded: boolean;
            events: Array<{ name: string; params: Record<string, unknown> }>;
            queue: unknown[];
          };
        }
      ).mariyasAnalytics,
  );

/** Stops a click from navigating, without stopping the page's listeners. */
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

test.beforeEach(async ({ context }) => {
  // Each test starts with no stored choice and no cookies.
  await context.clearCookies();
});

test.describe('consent gate', () => {
  test('no tag, no request and no cookie before the visitor chooses', async ({
    page,
  }) => {
    const hits = await watchGoogle(page);
    const before = await page.context().cookies();

    await page.goto('/en/');

    const banner = page.locator('[data-analytics-consent]');
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('button')).toHaveCount(2);

    const snapshot = await state(page);
    expect(snapshot.measurementId).toBe(MEASUREMENT_ID);
    expect(snapshot.enabled).toBe(true);
    expect(snapshot.allowed).toBe(true);
    expect(snapshot.consent).toBe('unknown');
    expect(snapshot.tagLoaded).toBe(false);
    expect(hits).toEqual([]);
    expect(await page.context().cookies()).toEqual(before);

    // The page view is held in memory, not sent.
    expect(snapshot.queue).toHaveLength(1);
    expect(snapshot.events.map((item) => item.name)).toEqual(['page_view']);
    expect(await commands(page)).toEqual([]);
  });

  test('accepting loads one tag, one config and exactly one page_view', async ({
    page,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const banner = page.locator('[data-analytics-consent]');
    await expect(banner).toBeHidden();

    const snapshot = await state(page);
    expect(snapshot.consent).toBe('granted');
    expect(snapshot.tagLoaded).toBe(true);

    // Exactly one tag request, with the published Measurement ID.
    expect(hits).toHaveLength(1);
    expect(hits[0]).toContain(
      `googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`,
    );
    expect(
      await page.evaluate(
        () => document.querySelectorAll('script[data-analytics-tag]').length,
      ),
    ).toBe(1);

    const list = await commands(page);
    const configs = list.filter((command) => command[0] === 'config');
    expect(configs).toHaveLength(1);
    expect(configs[0][1]).toBe(MEASUREMENT_ID);

    const options = configs[0][2] as Record<string, unknown>;
    expect(options.send_page_view).toBe(false);
    expect(options.allow_google_signals).toBe(false);
    expect(options.allow_ad_personalization_signals).toBe(false);
    expect((options.linker as { domains: string[] }).domains).toEqual([
      'mariyasnaturals.in',
      'www.mariyasnaturals.in',
      'mariyasnaturals.com',
      'www.mariyasnaturals.com',
    ]);

    const consent = list.filter(
      (command) => command[0] === 'consent' && command[1] === 'default',
    );
    expect(consent).toHaveLength(1);
    expect(consent[0][2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });

    const events = eventCommands(list);
    expect(events.filter((entry) => entry[1] === 'page_view')).toHaveLength(1);
    expect(events).toHaveLength(1);
  });

  test('refusing sends nothing and holds nothing', async ({ page }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-reject]').click();

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    const snapshot = await state(page);
    expect(snapshot.consent).toBe('denied');
    expect(snapshot.tagLoaded).toBe(false);
    expect(snapshot.queue).toEqual([]);
    expect(hits).toEqual([]);
    expect(await commands(page)).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });

  test('a refusal survives navigation and still sends nothing', async ({
    page,
    context,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-reject]').click();
    await page.goto(PRODUCT_PATH);

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    expect((await state(page)).consent).toBe('denied');
    expect(hits).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });

  test('a remembered acceptance measures without asking again', async ({
    page,
    context,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();
    await page.goto(PRODUCT_PATH);

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    const snapshot = await state(page);
    expect(snapshot.consent).toBe('granted');
    expect(snapshot.tagLoaded).toBe(true);

    // One tag load per page, and one page_view per page.
    expect(hits).toHaveLength(2);
    expect(
      (await commands(page)).filter(
        (command) => command[0] === 'event' && command[1] === 'page_view',
      ),
    ).toHaveLength(1);
    expect(await context.cookies()).toEqual([]);
  });

  test('the footer control reopens the banner and a withdrawal stops delivery', async ({
    page,
    context,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    // Pretend Google has set its cookie after the tag loaded.
    await context.addCookies([
      {
        name: '_ga',
        value: 'GA1.1.1234567890.1700000000',
        url: 'http://127.0.0.1:4325',
      },
    ]);

    const settings = page.locator('[data-consent-open]');
    await expect(settings).toBeVisible();
    await settings.click();
    await expect(page.locator('[data-analytics-consent]')).toBeVisible();

    await page.locator('[data-consent-reject]').click();
    await expect(page.locator('[data-analytics-consent]')).toBeHidden();

    const snapshot = await state(page);
    expect(snapshot.consent).toBe('denied');
    const list = await commands(page);
    expect(
      list.filter(
        (command) => command[0] === 'consent' && command[1] === 'update',
      )[0]?.[2],
    ).toMatchObject({ analytics_storage: 'denied' });

    // The analytics cookie is gone.
    expect(
      (await context.cookies()).find((cookie) => cookie.name === '_ga'),
    ).toBeUndefined();

    // A click after withdrawal dispatches nothing.
    const before = eventCommands(list).length;
    await freezeNavigation(page);
    await page.locator('a[data-outbound-store]').first().click();
    expect(eventCommands(await commands(page))).toHaveLength(before);
    expect(hits).toHaveLength(1);
  });
});

test.describe('event dispatch', () => {
  test('a product page sends page_view and product_view, never a purchase', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto(PRODUCT_PATH);
    await page.locator('[data-consent-accept]').click();

    const events = eventCommands(await commands(page));
    expect(events.map((entry) => entry[1])).toEqual([
      'page_view',
      'product_view',
    ]);

    const product = events[1][2];
    expect(String(product.product_id)).toMatch(/^mn-\d+$/);
    expect(String(product.product_sku)).not.toBe('');
    expect(String(product.product_name)).not.toBe('');
    expect(product.origin_site).toBe('mariyasnaturals.in');
    expect(product.mn_source).toBe('static_in');
    expect(product.page_language).toBe('en');
    expect(product.page_path).toBe(PRODUCT_PATH);

    for (const forbidden of ['purchase', 'add_to_cart', 'begin_checkout']) {
      expect(events.map((entry) => entry[1])).not.toContain(forbidden);
    }
    for (const entry of events) {
      expect(Object.keys(entry[2])).not.toContain('transaction_id');
      expect(Object.keys(entry[2])).not.toContain('value');
      expect(Object.keys(entry[2])).not.toContain('currency');
    }
  });

  test('one interaction is one event, with the tagged destination', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto(PRODUCT_PATH);
    await page.locator('[data-consent-accept]').click();
    await freezeNavigation(page);

    await page.locator('a[data-outbound-product]').first().click();

    const events = eventCommands(await commands(page));
    const clicks = events.filter(
      (entry) => entry[1] === 'outbound_product_click',
    );
    expect(clicks).toHaveLength(1);
    const payload = clicks[0][2];
    const destination = String(payload.destination_url);
    expect(
      destination.startsWith('https://www.mariyasnaturals.com/product/'),
    ).toBe(true);
    expect(destination).toContain('mn_source=static_in');
    expect(destination).toContain('mn_ref=MN-IN-200ML');
    expect(String(payload.product_sku)).not.toBe('');
  });

  test('the store, WhatsApp and language clicks each send one event', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();
    await freezeNavigation(page);

    await page.locator('a[data-outbound-store]').first().dispatchEvent('click');
    await page.locator('a[data-whatsapp]').first().dispatchEvent('click');
    await page
      .locator('a[data-language-select]')
      .first()
      .dispatchEvent('click');

    const names = eventCommands(await commands(page)).map((entry) => entry[1]);
    expect(
      names.filter((name) => name === 'outbound_store_click'),
    ).toHaveLength(1);
    expect(names.filter((name) => name === 'whatsapp_click')).toHaveLength(1);
    expect(names.filter((name) => name === 'language_select')).toHaveLength(1);
  });

  test('no personal data rides along, even when the address bar carries some', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto(
      '/en/?email=someone%40example.com&phone=919999999999&utm_source=poster',
    );
    await page.locator('[data-consent-accept]').click();

    const list = await commands(page);
    const serialized = JSON.stringify(list);
    expect(serialized).not.toContain('someone@example.com');
    expect(serialized).not.toContain('someone%40example.com');
    expect(serialized).not.toContain('9999999999');

    const config = list.find(
      (command) => command[0] === 'config',
    )?.[2] as Record<string, unknown>;
    const pageLocation = String(config.page_location);
    expect(pageLocation).toContain('utm_source=poster');
    expect(pageLocation).not.toContain('email');

    for (const entry of eventCommands(list)) {
      const location = String(entry[2].page_location ?? '');
      expect(location).not.toContain('email');
      expect(location).not.toContain('phone');
    }
  });

  test('the linker parameter is never rewritten or stripped from a link', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const result = await page.evaluate(async () => {
      const anchor = document.createElement('a');
      anchor.href =
        'https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/?mn_source=static_in&_gl=1*abc123*_ga*MTIzNDU2Nzg5MA';
      anchor.setAttribute('data-outbound-product', '');
      anchor.textContent = 'probe';
      anchor.id = 'linker-probe';
      document.body.append(anchor);

      let defaultPrevented: boolean | null = null;
      window.addEventListener(
        'click',
        (event) => {
          defaultPrevented = event.defaultPrevented;
          event.preventDefault();
        },
        { once: true },
      );
      anchor.click();
      await new Promise((done) => setTimeout(done, 50));
      return {
        defaultPrevented,
        href: anchor.getAttribute('href'),
      };
    });

    // The page never cancels the click and never rewrites the href, so Google's
    // own decoration and the browser's navigation both stay intact.
    expect(result.href).toContain('_gl=1*abc123');
    expect(result.href).toContain('mn_source=static_in');
    // Our own handler had already recorded the click before the test's listener.
    const clicks = eventCommands(await commands(page)).filter(
      (entry) => entry[1] === 'outbound_product_click',
    );
    expect(clicks).toHaveLength(1);
  });
});

test.describe('no overlap with the fixed controls', () => {
  for (const lang of ['ml', 'kn']) {
    for (const width of [320, 390]) {
      test(`the banner owns the bottom edge at ${width}px in ${lang}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 });
        await watchGoogle(page);
        await page.goto(`/${lang}/`);

        const banner = page.locator('[data-analytics-consent]');
        await expect(banner).toBeVisible();

        const geometry = await page.evaluate(() => {
          const box = (element: Element | null) => {
            if (!element) return null;
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return {
              x: rect.x,
              y: rect.y,
              right: rect.right,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              visible: style.display !== 'none' && rect.width > 0,
            };
          };
          return {
            banner: box(document.querySelector('[data-analytics-consent]')),
            care: box(document.querySelector('.care-trigger')),
            shop: box(document.querySelector('.shop-fab')),
            bar: box(document.querySelector('.mobile-chrome-bar')),
            viewportHeight: window.innerHeight,
            viewportWidth: window.innerWidth,
          };
        });

        expect(geometry.banner?.visible).toBe(true);
        // The floating controls are removed from layout while the banner is up.
        expect(geometry.care?.visible).toBe(false);
        expect(geometry.shop?.visible).toBe(false);
        expect(geometry.bar?.visible).toBe(false);

        // The banner sits inside the viewport and its buttons are touch-sized.
        expect(geometry.banner!.bottom).toBeLessThanOrEqual(
          geometry.viewportHeight + 0.5,
        );
        expect(geometry.banner!.right).toBeLessThanOrEqual(
          geometry.viewportWidth + 0.5,
        );
        for (const selector of [
          '[data-consent-accept]',
          '[data-consent-reject]',
        ]) {
          const button = await page.locator(selector).boundingBox();
          expect(button!.height).toBeGreaterThanOrEqual(44);
        }

        // And after a choice the ordinary controls come back. The shop pill is
        // still waiting for its scroll trigger, so only its display is asserted.
        await page.locator('[data-consent-reject]').click();
        await expect(page.locator('.care-trigger')).toBeVisible();
        expect(
          await page
            .locator('.shop-fab')
            .evaluate((element) => getComputedStyle(element).display),
        ).not.toBe('none');
      });
    }
  }
});

test.describe('the measured build is still the site', () => {
  test('the privacy notice is reachable from the banner and the footer', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    const banner = page.locator('[data-analytics-consent]');
    await expect(
      banner.getByRole('link', { name: /privacy/i }),
    ).toHaveAttribute('href', '/en/privacy/');
    await expect(page.locator('a[data-privacy-link]')).toHaveAttribute(
      'href',
      '/en/privacy/',
    );
  });

  for (const lang of ['en', 'ml', 'hi', 'ta', 'kn']) {
    test(`the banner is localised in ${lang}`, async ({ page }) => {
      await watchGoogle(page);
      await page.goto(`/${lang}/`);
      const banner = page.locator('[data-analytics-consent]');
      await expect(banner).toBeVisible();
      const text = await banner.innerText();
      expect(text.trim().length).toBeGreaterThan(40);
      if (lang !== 'en') expect(text).not.toContain('We would like to measure');
    });
  }
});
