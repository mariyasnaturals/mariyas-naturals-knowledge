import { test, expect, type Page } from '@playwright/test';

/**
 * The two fixed controls in the bottom band of a phone screen are the
 * "Chat with Mariyas" trigger (bottom-left) and the gold shop pill
 * (bottom-right). In Malayalam and Kannada the trigger's label used to be wide
 * enough to touch the pill at 320–430 px, so the release carries a rule: below
 * 480 px the trigger is an icon-only 46 × 46 button, and the two must never
 * intersect at any release width, in any language, at normal or increased text
 * size.
 *
 * These tests are geometry only — they read bounding boxes, not pixels — so they
 * are fast enough to run for every width and every language.
 */

const WIDTHS = [320, 360, 375, 390, 414, 430, 480, 768] as const;
const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'] as const;

type Box = { x: number; y: number; width: number; height: number };

const intersects = (a: Box, b: Box) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

/** Worst case: the shop pill painted where it floats, even if it is hidden now. */
async function showShopPill(page: Page) {
  await page.addStyleTag({
    content:
      '.shop-fab{opacity:1!important;visibility:visible!important;' +
      'transform:none!important;pointer-events:auto!important}',
  });
  await page.waitForTimeout(60);
}

const box = async (page: Page, selector: string): Promise<Box | null> => {
  const handle = page.locator(selector).first();
  if ((await handle.count()) === 0) return null;
  return handle.boundingBox();
};

test.describe('mobile fixed controls', () => {
  for (const locale of LOCALES) {
    test(`the chat trigger and the shop pill never overlap — ${locale}`, async ({
      page,
    }) => {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}/certifications/`);
        await showShopPill(page);

        const care = await box(page, '[data-care-open]');
        const fab = await box(page, '.shop-fab');
        const bar = await box(page, '[data-mobile-nav]');

        expect(care, `chat trigger missing at ${width}px`).not.toBeNull();
        expect(fab, `shop pill missing at ${width}px`).not.toBeNull();

        expect(
          intersects(care!, fab!),
          `chat trigger and shop pill overlap at ${width}px (${locale}): ` +
            `care ${JSON.stringify(care)} fab ${JSON.stringify(fab)}`,
        ).toBe(false);

        if (bar) {
          expect(
            intersects(care!, bar),
            `chat trigger overlaps the mobile bar at ${width}px (${locale})`,
          ).toBe(false);
        }

        // The trigger must stay inside the viewport, with a real touch target.
        expect(care!.x).toBeGreaterThanOrEqual(0);
        expect(care!.x + care!.width).toBeLessThanOrEqual(width + 0.5);
        expect(care!.width).toBeGreaterThanOrEqual(44);
        expect(care!.height).toBeGreaterThanOrEqual(44);
      }
    });
  }

  test('on narrow screens the trigger is a compact icon with its label still exposed', async ({
    page,
  }) => {
    const label = 'Chat with Mariyas';
    // 480 and 432-tall phones included: see the CSS comment on why the compact
    // button holds to 600 px rather than 480 px.
    for (const width of [320, 360, 375, 390, 414, 430, 480] as const) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/en/certifications/');

      const care = await box(page, '[data-care-open]');
      expect(care).not.toBeNull();
      // Compact: no room for a word-mark at these widths.
      expect(care!.width).toBeLessThanOrEqual(80);
      expect(care!.width).toBeGreaterThanOrEqual(44);
      expect(care!.height).toBeGreaterThanOrEqual(44);

      // The icon is drawn, and the accessible name is untouched.
      await expect(page.locator('[data-care-open] svg')).toBeVisible();
      await expect(page.locator('[data-care-open]')).toHaveAccessibleName(
        label,
      );
      // The label itself is visually hidden, not a 1px-tall clipped control.
      const visibleLabel = page.locator('.care-trigger__label');
      const labelBox = await visibleLabel.boundingBox();
      expect(labelBox === null || labelBox.width <= 1).toBe(true);
    }
  });

  test('from 600px up the label is visible again — tablet and desktop unchanged', async ({
    page,
  }) => {
    for (const width of [600, 768, 1024, 1440] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en/certifications/');
      const care = await box(page, '[data-care-open]');
      expect(care).not.toBeNull();
      expect(care!.width).toBeGreaterThan(100);
      await expect(page.locator('.care-trigger__label')).toBeVisible();
      await expect(page.locator('.care-trigger__label')).toHaveText(
        'Chat with Mariyas',
      );
    }
  });

  test('the collision stays fixed at increased text size', async ({ page }) => {
    for (const locale of ['en', 'ml', 'kn'] as const) {
      for (const width of [320, 360, 390, 430] as const) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}/certifications/`);
        // 125 % text: the browser default stepped up, the way a reader who
        // needs larger type would set it.
        await page.addStyleTag({ content: 'html{font-size:125%!important}' });
        await showShopPill(page);

        const care = await box(page, '[data-care-open]');
        const fab = await box(page, '.shop-fab');
        expect(care).not.toBeNull();
        expect(fab).not.toBeNull();
        expect(
          intersects(care!, fab!),
          `overlap at ${width}px / 125 % text (${locale})`,
        ).toBe(false);
        expect(care!.width).toBeGreaterThanOrEqual(44);
        expect(care!.height).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('the trigger opens the assistant and still works as an icon', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 744 });
    await page.goto('/ml/');
    await page.locator('[data-care-open]').click();
    await expect(page.locator('[data-care-dialog]')).toBeVisible();
    await expect(page.locator('[data-care-input]')).toBeVisible();
  });
});
