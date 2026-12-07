/**
 * Attribution between this static site and the official store.
 *
 * `mariyasnaturals.in` is a static site; the purchase happens on
 * `www.mariyasnaturals.com`. So the store can tell an order that started here
 * from any other visit, customer-facing purchase links carry one extra query
 * parameter:
 *
 *     ?mn_source=static_in          (plus ?mn_ref=MN-IN-200ML when a pack is known)
 *
 * Rules, enforced here so no template can get them wrong:
 *
 *   • only customer-facing purchase links are tagged;
 *   • `offer.url` stays canonical — the sitemap, the `Product` markup, hreflang
 *     and every `data-source-reference` link use it untouched;
 *   • existing parameters are preserved, so a Google Ads `gclid`, a Meta
 *     `fbclid`, a `wbraid`/`gbraid` or any `utm_*` survives the trip;
 *   • no personal data is ever added: the values are a constant and a pack name.
 *
 * This module deliberately imports nothing. It is used by the build, by the
 * lazily loaded care-assistant chunk and by the tests, none of which should drag
 * the catalogue manifest in with it.
 */

export const PURCHASE_SOURCE = Object.freeze({
  /** Query parameter the `.com` store reads. */
  param: 'mn_source',
  /** Its value for every link that leaves this static site. */
  value: 'static_in',
  /** Optional second parameter: which pack the visitor clicked. */
  refParam: 'mn_ref',
});

/** Where a visit started, as recorded in the site's own event stream. */
export const ORIGIN_SITE = 'mariyasnaturals.in';

/** Pack references, keyed by the WooCommerce product id our records carry. */
const REFERENCE_BY_STORE_ID: Readonly<Record<number, string>> = Object.freeze({
  3008: 'MN-IN-200ML',
  3009: 'MN-IN-500ML',
  2865: 'MN-IN',
});

const REFERENCE_BY_SLUG: Readonly<Record<string, string>> = Object.freeze({
  'mariyas-herbal-hair-care-oil-200-ml': 'MN-IN-200ML',
  'mariyas-herbal-hair-care-500-ml': 'MN-IN-500ML',
});

/** The reference a captured store offer carries. */
export const purchaseReference = (storeProductId: number): string =>
  REFERENCE_BY_STORE_ID[storeProductId] ?? 'MN-IN';

/** The reference a store slug carries (used where only the slug is available). */
export const referenceForSlug = (slug: string): string =>
  REFERENCE_BY_SLUG[slug] ?? 'MN-IN';

/**
 * Add the attribution parameters to a purchase URL.
 *
 * `new URL()` is used rather than string concatenation, so an existing query
 * string (campaign, click id, variant) is preserved and correctly encoded.
 */
export const tagPurchaseUrl = (url: string, reference?: string): string => {
  const tagged = new URL(url);
  if (!tagged.searchParams.has(PURCHASE_SOURCE.param)) {
    tagged.searchParams.set(PURCHASE_SOURCE.param, PURCHASE_SOURCE.value);
  }
  if (reference && !tagged.searchParams.has(PURCHASE_SOURCE.refParam)) {
    tagged.searchParams.set(PURCHASE_SOURCE.refParam, reference);
  }
  return tagged.toString();
};
