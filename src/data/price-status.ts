/**
 * Whether the store snapshot behind the printed prices is current.
 *
 * The catalogue was read from the WooCommerce Store API on 2026-11-16. That
 * snapshot is the source of every price, discount and availability string the
 * site can print. It is a dated record, not a live feed: this environment has no
 * egress to `www.mariyasnaturals.com` (Cloudflare answers, the TLS handshake
 * fails), so it cannot be refreshed here, and the site must not present a
 * month-old figure as today's price or a month-old stock flag as availability.
 *
 * One flag, read by every surface that used to print money:
 *
 *   • the product page purchase block   → "View current price & buy online"
 *   • the hair-oil pillar size blocks   → the same wording
 *   • the mobile offer tile             → the non-numeric fallback message
 *   • the care assistant                → no quoted price, no stock assertion
 *   • `Product` structured data         → no `offers` node at all
 *
 * Flip `current` to `true` only after `scripts/fetch-com-snapshot.mjs` and
 * `scripts/sync-com-catalogue.mjs` have re-read the store and the catalogue
 * tests pass against the new `verifiedOn`. Nothing else needs to change: the
 * numeric strings, the Offer schema and the "SAVE UP TO 20%" tile all come back
 * on their own, because the code paths that build them are still here.
 */
import manifest from '../../catalogue/media-manifest.json';

const recordedOn = (manifest as unknown as { verifiedOn?: string }).verifiedOn;

export interface PriceStatus {
  /** Numeric prices may be printed, and Offer markup may carry them. */
  readonly current: boolean;
  /** The date the store was actually read. */
  readonly recordedOn: string;
  /** Why the flag has the value it has; printed in the release report. */
  readonly reason: string;
}

export const priceStatus: PriceStatus = Object.freeze({
  // Live revalidation was attempted from this environment and is impossible:
  //   2026-11-16  Store API read succeeded; catalogue captured.
  //   later       `curl https://www.mariyasnaturals.com/wp-json/wc/store/v1/products`
  //               → SSL_ERROR_SYSCALL / Cloudflare challenge. No bypass attempted.
  current: false,
  recordedOn: recordedOn ?? '2026-11-16',
  reason:
    'The 2026-11-16 store snapshot could not be refreshed from this environment. ' +
    'Cloudflare answers the store, the TLS handshake fails, and bypassing it is out of scope. ' +
    'No owner-supplied WooCommerce CSV was received, so no price or stock figure is presented as current.',
});

/** Shorthand for the templates: may this surface print a number? */
export const showNumericPrices = priceStatus.current;
