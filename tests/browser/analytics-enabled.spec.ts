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

interface AnalyticsState {
  measurementId: string;
  enabled: boolean;
  allowed: boolean;
  consent: string;
  tagLoaded: boolean;
  sentInitial: boolean;
  dropped: number;
  events: Array<{ name: string; params: Record<string, unknown> }>;
}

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
    Array.from(
      (window as unknown as { dataLayer: unknown[] }).dataLayer ?? [],
      (entry) => Array.from(entry as ArrayLike<unknown>),
    ),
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
      (window as unknown as { mariyasAnalytics: AnalyticsState })
        .mariyasAnalytics,
  );

const consentUpdates = (list: Command[]) =>
  list.filter(
    (command) => command[0] === 'consent' && command[1] === 'update',
  ) as [string, string, Record<string, unknown>][];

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

/** A synthetic anchor the sanitizer has to survive. */
async function probeLink(
  page: Page,
  href: string,
  attributes: Record<string, string> = { 'data-outbound-store': '' },
) {
  await page.evaluate(
    ({ href, attributes }) => {
      document.querySelector('#privacy-probe')?.remove();
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.textContent = 'probe';
      anchor.id = 'privacy-probe';
      for (const [key, value] of Object.entries(attributes))
        anchor.setAttribute(key, value);
      document.body.append(anchor);
      window.addEventListener('click', (event) => event.preventDefault(), {
        capture: true,
        once: true,
      });
    },
    { href, attributes },
  );
  await page.locator('#privacy-probe').dispatchEvent('click');
  const events = eventCommands(await commands(page));
  return events[events.length - 1]?.[2] ?? {};
}

test.beforeEach(async ({ context }) => {
  await context.clearCookies();
});

test.describe('consent gate', () => {
  test('no tag, no request and nothing recorded before the visitor chooses', async ({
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
    expect(snapshot.sentInitial).toBe(false);
    expect(snapshot.events).toEqual([]);
    expect(hits).toEqual([]);
    expect(await page.context().cookies()).toEqual(before);
    expect(await commands(page)).toEqual([]);
  });

  test('an interaction before the choice is discarded, never replayed', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await freezeNavigation(page);
    await page.locator('a[data-outbound-store]').first().dispatchEvent('click');

    expect((await state(page)).dropped).toBeGreaterThanOrEqual(1);
    expect((await state(page)).events).toEqual([]);

    await page.locator('[data-consent-accept]').click();
    const events = eventCommands(await commands(page));
    // Only the current page view: the earlier store click is gone for good.
    expect(events.map((entry) => entry[1])).toEqual(['page_view']);
  });

  test('accepting loads one tag, one config and exactly one page_view', async ({
    page,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    const snapshot = await state(page);
    expect(snapshot.consent).toBe('granted');
    expect(snapshot.tagLoaded).toBe(true);
    expect(snapshot.sentInitial).toBe(true);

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

    const defaults = list.filter(
      (command) => command[0] === 'consent' && command[1] === 'default',
    );
    expect(defaults).toHaveLength(1);
    expect(defaults[0][2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });

    const events = eventCommands(list);
    expect(events.filter((entry) => entry[1] === 'page_view')).toHaveLength(1);
    expect(events).toHaveLength(1);
  });

  test('refusing sends nothing and records nothing', async ({ page }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-reject]').click();

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    const snapshot = await state(page);
    expect(snapshot.consent).toBe('denied');
    expect(snapshot.tagLoaded).toBe(false);
    expect(snapshot.events).toEqual([]);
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
    expect((await state(page)).events).toEqual([]);
    expect(hits).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });

  test('a remembered acceptance measures without asking again', async ({
    page,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();
    await page.goto(PRODUCT_PATH);

    await expect(page.locator('[data-analytics-consent]')).toBeHidden();
    const snapshot = await state(page);
    expect(snapshot.consent).toBe('granted');
    expect(snapshot.tagLoaded).toBe(true);

    // One tag load per page, and one page view per page.
    expect(hits).toHaveLength(2);
    const events = eventCommands(await commands(page));
    expect(events.filter((entry) => entry[1] === 'page_view')).toHaveLength(1);
    expect(events.filter((entry) => entry[1] === 'product_view')).toHaveLength(
      1,
    );
  });

  test('withdrawal stops delivery and re-granting restores it once', async ({
    page,
    context,
  }) => {
    const hits = await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();
    await freezeNavigation(page);

    // Pretend Google set its cookie after the tag loaded.
    await context.addCookies([
      {
        name: '_ga',
        value: 'GA1.1.1234567890.1700000000',
        url: 'http://127.0.0.1:4325',
      },
    ]);

    await page.locator('a[data-outbound-store]').first().dispatchEvent('click');
    expect(
      eventCommands(await commands(page)).filter(
        (entry) => entry[1] === 'outbound_store_click',
      ),
    ).toHaveLength(1);

    // Withdraw from the footer control.
    await page.locator('[data-consent-open]').click();
    await expect(page.locator('[data-analytics-consent]')).toBeVisible();
    await page.locator('[data-consent-reject]').click();
    await expect(page.locator('[data-analytics-consent]')).toBeHidden();

    let snapshot = await state(page);
    expect(snapshot.consent).toBe('denied');
    expect(consentUpdates(await commands(page)).at(-1)?.[2]).toMatchObject({
      analytics_storage: 'denied',
      ad_storage: 'denied',
    });
    expect(
      (await context.cookies()).find((cookie) => cookie.name === '_ga'),
    ).toBeUndefined();

    // Nothing more is delivered while denied.
    const afterDenied = eventCommands(await commands(page)).length;
    await page.locator('a[data-outbound-store]').first().dispatchEvent('click');
    expect(eventCommands(await commands(page))).toHaveLength(afterDenied);
    expect((await state(page)).dropped).toBeGreaterThanOrEqual(1);

    // Grant again on the same page.
    await page.locator('[data-consent-open]').click();
    await page.locator('[data-consent-accept]').click();

    snapshot = await state(page);
    expect(snapshot.consent).toBe('granted');
    expect(consentUpdates(await commands(page)).at(-1)?.[2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
    });

    // No second tag, and still exactly one page_view.
    expect(
      await page.evaluate(
        () => document.querySelectorAll('script[data-analytics-tag]').length,
      ),
    ).toBe(1);
    const list = await commands(page);
    expect(
      eventCommands(list).filter((entry) => entry[1] === 'page_view'),
    ).toHaveLength(1);
    expect(hits).toHaveLength(1);

    // And interaction reporting resumes.
    const beforeRegrant = eventCommands(list).length;
    await page.locator('a[data-outbound-store]').first().dispatchEvent('click');
    expect(eventCommands(await commands(page))).toHaveLength(beforeRegrant + 1);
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

  test('one interaction is one event, with mn_ref as its own parameter', async ({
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
    // The reference is also a first-class, validated event parameter.
    expect(payload.mn_ref).toBe('MN-IN-200ML');
    expect(String(payload.product_sku)).not.toBe('');
  });

  test('a Ritual Finder result is a tagged product click', async ({ page }) => {
    await watchGoogle(page);
    await page.goto('/en/ritual/');
    await page.locator('[data-consent-accept]').click();
    await freezeNavigation(page);

    // Answer the questionnaire with the first option on each screen until the
    // results render. Bounded, so a markup change fails loudly instead of hanging.
    for (let step = 0; step < 12; step += 1) {
      if (
        await page
          .locator('.lf-result')
          .first()
          .isVisible()
          .catch(() => false)
      )
        break;
      const option = page.locator('[data-ritual-stage] .lf-option').first();
      await option.click();
      await page.locator('[data-ritual-next]').click();
      await page.waitForTimeout(60);
    }

    const cta = page
      .locator('.lf-result__actions a[data-outbound-product]')
      .first();
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute('href');
    expect(href).toContain('mn_source=static_in');
    expect(href).toContain('mn_ref=');
    expect(await cta.getAttribute('data-product-sku')).toMatch(/\d/);
    expect(await cta.getAttribute('data-product-name')).not.toBe('');

    await cta.dispatchEvent('click');
    const clicks = eventCommands(await commands(page)).filter(
      (entry) => entry[1] === 'outbound_product_click',
    );
    expect(clicks).toHaveLength(1);
    expect(String(clicks[0][2].destination_url)).toContain(
      'mn_source=static_in',
    );
    expect(String(clicks[0][2].product_sku)).toMatch(/\d/);
    expect(String(clicks[0][2].product_id)).toMatch(/^mn-/);
  });

  test('the mobile offer tile is a product click too', async ({ page }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();
    await freezeNavigation(page);

    const tile = page.locator('a[data-offer-tile]').first();
    await tile.dispatchEvent('click');

    const clicks = eventCommands(await commands(page)).filter(
      (entry) => entry[1] === 'outbound_product_click',
    );
    expect(clicks).toHaveLength(1);
    expect(String(clicks[0][2].product_sku)).toMatch(/\d/);
    expect(String(clicks[0][2].destination_url)).toContain(
      'mn_source=static_in',
    );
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
      return { defaultPrevented, href: anchor.getAttribute('href') };
    });

    expect(result.href).toContain('_gl=1*abc123');
    expect(result.href).toContain('mn_source=static_in');
  });
});

test.describe('URL privacy', () => {
  test('an address bar carrying personal data is not measured', async ({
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
    expect(pageLocation).not.toContain('phone');

    for (const entry of eventCommands(list)) {
      const location = String(entry[2].page_location ?? '');
      expect(location).not.toContain('email');
      expect(location).not.toContain('phone');
    }
  });

  test('a personal campaign value is dropped, a plain one is kept', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const payload = await probeLink(
      page,
      'https://www.mariyasnaturals.com/product/example/?utm_source=poster&utm_campaign=someone%40example.com&utm_term=%2B919999999999&mn_source=static_in&mn_ref=MN-IN-200ML',
    );
    const destination = String(payload.destination_url);
    expect(destination).toContain('utm_source=poster');
    expect(destination).toContain('mn_ref=MN-IN-200ML');
    expect(destination).not.toContain('example.com');
    expect(destination).not.toContain('%40');
    expect(destination).not.toContain('9999999999');
    expect(payload.mn_ref).toBe('MN-IN-200ML');
  });

  test('an unknown or malformed reference is not passed on', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const payload = await probeLink(
      page,
      'https://www.mariyasnaturals.com/product/example/?mn_source=other&mn_ref=DROP-TABLE',
    );
    const destination = String(payload.destination_url);
    expect(destination).toBe(
      'https://www.mariyasnaturals.com/product/example/',
    );
    expect(payload.mn_ref).toBe('');
  });

  test('the WhatsApp number and message text never reach an event', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const payload = await probeLink(
      page,
      'https://wa.me/919048888394?text=Hello%20my%20address%20is%20Main%20Street',
      { 'data-whatsapp': '' },
    );
    const destination = String(payload.destination_url);
    expect(destination).toBe('https://wa.me/');
    expect(destination).not.toContain('919048888394');
    expect(destination).not.toContain('address');
  });

  test('mail, telephone and unparsable links never carry their value', async ({
    page,
  }) => {
    await watchGoogle(page);
    await page.goto('/en/');
    await page.locator('[data-consent-accept]').click();

    const mail = await probeLink(page, 'mailto:someone@example.com');
    expect(String(mail.destination_url)).toBe('mailto:');

    const tel = await probeLink(page, 'tel:+919999999999');
    expect(String(tel.destination_url)).toBe('tel:');

    const broken = await probeLink(page, 'http://[not-a-url');
    expect(String(broken.destination_url ?? '')).not.toContain('not-a-url');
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
              bottom: rect.bottom,
              right: rect.right,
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
        expect(geometry.care?.visible).toBe(false);
        expect(geometry.shop?.visible).toBe(false);
        expect(geometry.bar?.visible).toBe(false);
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

        // After a choice the ordinary controls come back (the shop pill is still
        // waiting for its scroll trigger, so only its display is asserted).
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
    await expect(
      page.locator('[data-analytics-consent]').getByRole('link', {
        name: /privacy/i,
      }),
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
      if (lang !== 'en') expect(text).not.toContain('Cookies and privacy');
    });
  }
});
