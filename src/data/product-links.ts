// The one place that knows where a catalogue record is bought.
//
// Every purchase call to action on this site resolves through this module: the
// product page, the catalogue cards, the hair-oil pillar and the store links in
// the care assistant all read the same map, so a destination can never be
// correct on one surface and broken on another.
//
// A destination is derived, never hand-typed: it comes from the store record
// captured in `catalogue/media-manifest.json` (store id, SKU, canonical product
// slug, verified price and availability). If the captured record does not carry
// a canonical `https://www.mariyasnaturals.com/product/<slug>/` URL, the record
// gets no destination and the interface renders the unavailable state instead of
// guessing a URL or falling back to the homepage.
import { purchaseReference, tagPurchaseUrl } from './attribution';
import data from '../../catalogue/media-manifest.json';
import type { CatalogueSource } from './media-types';

export interface StoreOffer {
  /** Our catalogue id, e.g. `mn-89552`. */
  productId: string;
  /** WooCommerce product id on the official store, e.g. 3008. */
  storeProductId: number;
  sku?: string;
  /** Canonical store slug, the one the store itself uses. */
  storeSlug: string;
  /** Canonical store product URL — the exact page this record is bought on. */
  url: string;
  /** Verified sale price in minor units, exactly as the store published it. */
  priceMinor: number;
  currency: string;
  minorUnit: number;
  inStock: boolean;
  /** The date the store was read; shown next to the price. */
  verifiedOn: string;
}

interface ManifestRecord {
  productId: string;
  sources: readonly CatalogueSource[];
}
interface Manifest {
  verifiedOn: string;
  products: readonly ManifestRecord[];
}

/** The only URL shape this site will link to a purchase. */
const CANONICAL_STORE_URL =
  /^https:\/\/www\.mariyasnaturals\.com\/product\/[a-z0-9][a-z0-9-]*\/$/;
/**
 * Slugs the store used before the range was renamed. `/product/mariyas-hair-oil-200ml/`
 * is the historical 200 ml address that no longer resolves; it must never be
 * linked from here, and a captured record carrying it is treated as unverified.
 */
const RETIRED_STORE_SLUGS = [
  'mariyas-hair-oil-200ml',
  'mariyas-hair-oil-500ml',
  'mariyas-hair-oil-1-ltr',
] as const;

const manifest = data as unknown as Manifest;

const build = (): Map<string, StoreOffer> => {
  const offers = new Map<string, StoreOffer>();
  for (const record of manifest.products) {
    const source =
      record.sources.find((entry) => entry.store === 'com') ??
      record.sources[0];
    if (!source?.url) continue;
    if (RETIRED_STORE_SLUGS.includes(source.slug as never)) continue;
    if (!CANONICAL_STORE_URL.test(source.url)) continue;
    // The captured slug and the captured URL have to describe the same page;
    // otherwise one of the two is stale and the destination is not safe to ship.
    if (
      source.url !== `https://www.mariyasnaturals.com/product/${source.slug}/`
    )
      continue;
    if (typeof source.priceMinor !== 'number') continue;
    offers.set(record.productId, {
      productId: record.productId,
      storeProductId: source.id,
      sku: source.sku || undefined,
      storeSlug: source.slug,
      url: source.url,
      priceMinor: source.priceMinor,
      currency: source.currencyCode ?? 'INR',
      minorUnit: source.currencyMinorUnit ?? 2,
      inStock: source.inStockAtVerification === true,
      verifiedOn: manifest.verifiedOn,
    });
  }
  return offers;
};

const offers = build();

export const storeOffer = (productId: string): StoreOffer | undefined =>
  offers.get(productId);

/** Form the `commerceDestinations` map `resolvePurchaseUrl` expects. */
export const storeDestinations: Readonly<
  Record<string, { url: string; verified: boolean }>
> = Object.freeze(
  Object.fromEntries(
    [...offers.values()].map((offer) => [
      offer.productId,
      { url: offer.url, verified: true },
    ]),
  ),
);

export const storeOfferCount = (): number => offers.size;

/** `54000` at a 2-decimal minor unit → `'540.00'`. */
export const priceMajor = (offer: StoreOffer): string =>
  (offer.priceMinor / Math.pow(10, offer.minorUnit)).toFixed(offer.minorUnit);

/** `54000` → `'₹540'`; paise are dropped only when they are zero. */
export const formatStorePrice = (offer: StoreOffer): string => {
  const major = offer.priceMinor / Math.pow(10, offer.minorUnit);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: offer.currency,
    minimumFractionDigits: Number.isInteger(major) ? 0 : offer.minorUnit,
    maximumFractionDigits: Number.isInteger(major) ? 0 : offer.minorUnit,
  }).format(major);
};

/* ---------------------------------------------------------------------------
   Attribution
   ---------------------------------------------------------------------------
   The rules and the constants live in `./attribution` so the tests, the
   care-assistant chunk and the build can use them without pulling this module's
   catalogue manifest along. This module only re-exports them and adds the one
   thing that needs a captured offer: its tagged URL.
   ------------------------------------------------------------------------- */

export {
  ORIGIN_SITE,
  PURCHASE_SOURCE,
  purchaseReference,
  referenceForSlug,
  tagPurchaseUrl,
} from './attribution';

/** Convenience: the tagged URL for a captured store offer. */
export const purchaseUrlFor = (offer: StoreOffer): string =>
  tagPurchaseUrl(offer.url, purchaseReference(offer.storeProductId));
