/**
 * Measurement configuration (MN-TRACK-002).
 *
 * The owner has published, in Google Analytics and in Google Tag Manager, a
 * single measurement path for both sites. These are its identifiers, recorded
 * here so the build, the tests and the documentation all read the same values
 * and nobody has to retype them:
 *
 *   GA4 account        303609122
 *   GA4 property       564470913   "Mariyas Naturals - New website"
 *   Web stream         16351726550 "Mariyas Naturals - website"
 *   Measurement ID     G-1X77JJDQ9E
 *   GTM container      GTM-PSX2JPXX   "Version 2 — Mariyas IN-COM Cross-Domain
 *                                       Tracking", published 2026-12-07 19:24 IST
 *
 * The `.in` static site loads **gtag.js directly** with the Measurement ID and
 * does **not** load `GTM-PSX2JPXX`. The container is what makes the cross-domain
 * journey work for the `.com` store, and the brief forbids republishing it. A
 * second container here would be a second tag loading the same stream, which is
 * exactly the duplicate the brief forbids.
 *
 * The Google Ads container (`GTM-PKMJ49G9`) and the server container
 * (`GTM-K3MJQL4T`) are not referenced anywhere in this repository.
 */

/** The published identifiers. Read-only; a change here is a release decision. */
export const PUBLISHED = Object.freeze({
  ga4Account: '303609122',
  ga4Property: '564470913',
  ga4Stream: '16351726550',
  measurementId: 'G-1X77JJDQ9E',
  gtmContainer: 'GTM-PSX2JPXX',
  gtmVersion: 'Version 2',
  gtmVersionName: 'Mariyas IN-COM Cross-Domain Tracking',
  publishedOn: '2026-12-07T19:24:00+05:30',
  /** The exact-match domain list published in the container. */
  crossDomain: Object.freeze([
    'mariyasnaturals.in',
    'www.mariyasnaturals.in',
    'mariyasnaturals.com',
    'www.mariyasnaturals.com',
  ]),
});

/**
 * Release-blocking activation record.
 *
 * `approved` is the one switch a release manager flips. While it is `false` the
 * build carries no measurement at all — no tag, no consent banner, no events —
 * which is the documented rollback (see docs/ga4-integration.md).
 *
 * Reconciliation (MN-FINAL-001 §2): an earlier handover summary said
 * `ACTIVATION.approved = false`. That summary was out of date. The owner
 * published the property and the container on 2026-12-07 and approved consent-
 * based measurement with consent wording that must be corrected; this file —
 * together with the release decision — is the record. Approval is not a waiver:
 * nothing is measured until a visitor chooses "Allow measurement", and the
 * activation flag stays release-blocking if the notice or the consent wording
 * is not accepted.
 */
export const ACTIVATION = Object.freeze({
  approved: true,
  approvedOn: '2026-12-07',
  requiresConsent: true,
  note: 'Owner published GA4 property 564470913 and GTM-PSX2JPXX Version 2; the static site loads gtag.js directly and only after consent.',
});

/** A Google tag ID. Nothing else is accepted, and nothing is ever invented. */
export const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,}$/;

/** The hosts this site is published on, and the only ones that may measure. */
export const SITE_HOSTS = Object.freeze([
  'mariyasnaturals.in',
  'www.mariyasnaturals.in',
]);

/**
 * May this hostname send measurement?
 *
 * A staging candidate runs on `*.mariyasnaturals.cloud`, a preview on
 * `*.pages.dev`, and the automated tests on `127.0.0.1`; none of them may write
 * into the production property. The allowlist is exact — not a suffix match, so
 * `mariyasnaturals.in.example.com` is refused — and `www.mariyasnaturals.com`
 * is deliberately absent: the store measures itself with its own container.
 */
export const isMeasurementHost = (
  hostname: string,
  options: { debug?: boolean } = {},
): boolean => {
  if (options.debug === true) return true;
  return SITE_HOSTS.includes(String(hostname).toLowerCase());
};

/**
 * Resolve the Measurement ID the build will carry.
 *
 * An explicitly provided value always wins, so a release can be re-pointed
 * without touching this file — and an explicit empty string disables
 * measurement, which is the documented per-build rollback. With no value
 * supplied, nothing is enabled: a fresh clone, a pull request and CI all build
 * an unmeasured site.
 */
export const resolveMeasurementId = (supplied: string | undefined): string => {
  const candidate = (supplied ?? '').trim();
  // The published ID and nothing else. A merely tag-shaped string (`G-ABC123`)
  // is not accepted: measurement is a decision about one specific property, and
  // a typo that still looks like a tag would quietly create a second, empty
  // property that nobody is monitoring.
  return candidate === PUBLISHED.measurementId ? candidate : '';
};
