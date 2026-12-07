import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

/**
 * Awards and certification routes, in the browser.
 *
 * Covers what static validation cannot: that the shared viewer actually opens,
 * traps nothing, restores focus, counts, zooms, pages with the keyboard and
 * survives a phone viewport.
 */
const locales = ['en', 'ml', 'hi', 'ta', 'kn'] as const;
const assets = JSON.parse(
  readFileSync('src/data/evidence-assets.json', 'utf8'),
);

const photoCount = assets.items.filter(
  (item: { group: string }) => item.group === 'awards',
).length;
const documentCount = assets.items.filter(
  (item: { group: string }) => item.group === 'certificates',
).length;

const openViewer = async (page: Page) => {
  await page.locator('[data-viewer-open]').first().click();
  const dialog = page.locator('#evidence-viewer');
  await expect(dialog).toBeVisible();
  return dialog;
};

test.describe('awards', () => {
  test('renders one figure per photograph in every language', async ({
    page,
  }) => {
    for (const locale of locales) {
      await page.goto(`/${locale}/awards/`);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.ev-card')).toHaveCount(photoCount);
      await expect(page.locator('.ev-card figcaption')).toHaveCount(photoCount);
      // Captions are visible text, not hover-only affordances.
      await expect(page.locator('.ev-card figcaption').first()).toBeVisible();
      const src = await page
        .locator('.ev-card img')
        .first()
        .getAttribute('src');
      expect(src).toMatch(/^\/images\/evidence\/awards\/.+\.webp$/);
    }
  });

  test('the grid is 2 / 3 / 4 columns by width', async ({ page }) => {
    await page.goto('/en/awards/');
    const columns = async () =>
      page
        .locator('.ev-gallery__grid')
        .first()
        .evaluate((node) => {
          const style = getComputedStyle(node as HTMLElement);
          return style.gridTemplateColumns.split(' ').length;
        });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await columns()).toBe(2);
    await page.setViewportSize({ width: 820, height: 1100 });
    expect(await columns()).toBe(3);
    await page.setViewportSize({ width: 1280, height: 900 });
    expect(await columns()).toBe(4);
  });

  test('no horizontal overflow at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/en/awards/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe('certifications', () => {
  test('renders every document with its printed facts', async ({ page }) => {
    await page.goto('/en/certifications/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.cert-card')).toHaveCount(documentCount);
    await expect(page.getByText('G.M.P. No. 1152')).toBeVisible();
    await expect(page.getByText('KL/D/142/2026')).toBeVisible();
    await expect(page.getByText('BFIF02-M040500-01867-2026')).toBeVisible();
    await expect(
      page.getByText('Trade mark registration', { exact: false }).first(),
    ).toBeVisible();
  });

  test('each document keeps its own product list', async ({ page }) => {
    await page.goto('/en/certifications/');
    const uk = page
      .locator('.cert-card')
      .filter({ hasText: 'United Kingdom' })
      .first();
    await uk.locator('summary').click();
    await expect(uk.getByText('Mariyas Eyebrow Oil')).toBeVisible();
    await expect(uk.getByText('MARIYAS BABY MASSAGE OIL')).toHaveCount(0);
    const australia = page
      .locator('.cert-card')
      .filter({ hasText: 'Australia' })
      .first();
    await australia.locator('summary').click();
    await expect(australia.getByText('MARIYAS BABY MASSAGE OIL')).toBeVisible();
  });

  test('the Bahrain letter says Bahrain but keeps its printed spelling', async ({
    page,
  }) => {
    await page.goto('/en/certifications/');
    const bahrain = page.locator('.cert-card').filter({ hasText: 'Bahrain' });
    await expect(bahrain).toHaveCount(1);
    await expect(bahrain.getByText('BAHARIN', { exact: false })).toHaveCount(1);
  });
});

test.describe('viewer', () => {
  test('opens, counts, pages with the keyboard and restores focus', async ({
    page,
  }) => {
    await page.goto('/en/awards/');
    const trigger = page.locator('[data-viewer-open]').first();
    await trigger.focus();
    await trigger.press('Enter');

    const dialog = page.locator('#evidence-viewer');
    await expect(dialog).toBeVisible();
    await expect(page.locator('[data-evv-counter]')).toHaveText(
      `1 of ${photoCount}`,
    );
    await expect(page.locator('[data-evv-caption]')).not.toBeEmpty();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-evv-counter]')).toHaveText(
      `2 of ${photoCount}`,
    );
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-evv-counter]')).toHaveText(
      `1 of ${photoCount}`,
    );

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('zooms the image and can reset it', async ({ page }) => {
    await page.goto('/en/certifications/');
    await openViewer(page);
    const image = page.locator('.evv__img');
    await expect(image).toBeVisible();
    await page.locator('[data-evv-zoom-in]').click();
    await expect
      .poll(async () => image.evaluate((node) => node.style.transform))
      .toMatch(/scale\((1\.[0-9]+|[2-9])\)/);
    await page.locator('[data-evv-reset]').click();
    await expect
      .poll(async () => image.evaluate((node) => node.style.transform))
      .toContain('scale(1)');
  });

  test('serves the full-resolution document, not the thumbnail', async ({
    page,
  }) => {
    await page.goto('/en/certifications/');
    await openViewer(page);
    const current = await page
      .locator('.evv__img')
      .evaluate((node) => (node as HTMLImageElement).currentSrc);
    expect(current).toMatch(/certs-gmp-1152-1600\.webp$/);
  });

  test('closes from the close button and by clicking the backdrop', async ({
    page,
  }) => {
    await page.goto('/en/awards/');
    let dialog = await openViewer(page);
    await page.locator('[data-evv-close]').click();
    await expect(dialog).toBeHidden();

    dialog = await openViewer(page);
    await page.locator('[data-evv-stage]').click({ position: { x: 4, y: 4 } });
    await expect(dialog).toBeHidden();
  });

  test('works on a phone viewport with 44px targets', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/awards/');
    const dialog = await openViewer(page);
    const box = await dialog.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(390);
    for (const selector of [
      '[data-evv-close]',
      '[data-evv-zoom-in]',
      '[data-evv-zoom-out]',
    ]) {
      const target = page.locator(selector);
      const size = await target.boundingBox();
      expect(size?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(size?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator('.evv__img')).toBeVisible();
  });
});

test.describe('accessibility', () => {
  for (const route of ['awards', 'certifications']) {
    test(`${route} has no serious axe violations`, async ({ page }) => {
      await page.goto(`/en/${route}/`);
      // Same rule set as the catalogue and home suites: every WCAG A/AA tag the
      // site already holds itself to, with zero violations allowed.
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map(
          (violation) => `${violation.id}: ${violation.help}`,
        ),
      ).toEqual([]);
    });
  }

  test('the viewer is announced as a modal dialog', async ({ page }) => {
    await page.goto('/en/certifications/');
    const dialog = await openViewer(page);
    await expect(dialog).toHaveAttribute('aria-label', /.+/);
    const role = await dialog.evaluate((node) => node.getAttribute('role'));
    expect(role).toBeNull(); // <dialog> carries the implicit dialog role
    const modal = await dialog.evaluate((node) =>
      (node as HTMLDialogElement).matches(':modal'),
    );
    expect(modal).toBe(true);
  });
});

test.describe('cross-links', () => {
  test('homepage, story and footer link to both pages', async ({ page }) => {
    await page.goto('/en/');
    await expect(
      page.locator('main a[href="/en/awards/"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('main a[href="/en/certifications/"]').first(),
    ).toBeVisible();
    const footer = page.locator('footer a[href="/en/awards/"]');
    await expect(footer).toHaveCount(1);
    await expect(
      page.locator('footer a[href="/en/certifications/"]'),
    ).toHaveCount(1);
    await expect(
      page.locator('header a[href="/en/awards/"]').first(),
    ).toBeVisible();
  });

  test('each page links to the other and the pages cross-language', async ({
    page,
  }) => {
    await page.goto('/ml/awards/');
    await expect(page.locator('link[hreflang="ta"]')).toHaveAttribute(
      'href',
      /\/ta\/awards\/$/,
    );
    await page.locator('a[href="/ml/certifications/"]').first().click();
    await expect(page).toHaveURL(/\/ml\/certifications\/$/);
  });
});
