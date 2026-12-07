# GA4 and Search Console — current state

This page is the short version. The integration itself — consent model, event
inventory, reporting configuration, verification steps and rollback — is
[`docs/ga4-integration.md`](ga4-integration.md).

## 1. GA4 — published and integrated, consent-gated

| Item                        | Value                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Account / property / stream | 303609122 / **564470913** / 16351726550                                                                                              |
| Measurement ID              | **`G-1X77JJDQ9E`**                                                                                                                   |
| GTM container               | `GTM-PSX2JPXX` Version 2 "Mariyas IN-COM Cross-Domain Tracking" (published 2026-12-07 19:24 IST) — **not loaded by the static site** |
| Cross-domain domains        | `mariyasnaturals.in`, `www.mariyasnaturals.in`, `mariyasnaturals.com`, `www.mariyasnaturals.com`                                     |

- The static site loads `gtag.js` directly with that ID, **only after the visitor
  consents**. Before consent no tag is requested and no analytics cookie exists.
- Release builds set the ID through `PUBLIC_ANALYTICS_MEASUREMENT_ID`
  (`npm run build:production`); an unset value, which is what CI and staging use,
  builds a site with no measurement at all.
- Nothing was created in GA4 or GTM from this repository. The property, the
  stream and the container were published by the owner.
- Google Ads (`GTM-PKMJ49G9`), the server container (`GTM-K3MJQL4T`), Google
  Signals, enhanced conversions and user-provided data are untouched and unused.

### Before the owner signs off

1. Read the privacy notice text in `src/data/privacy.ts` and the banner text in
   `src/data/consent.ts` (both in five languages) and approve or correct them.
2. Confirm the consent model: **no tag at all before a choice**, remembered in
   `localStorage`, withdrawable from the footer.
3. Note the property's data-retention setting (two months by default for new
   standard properties; 14 months is an option). The notice states the default and
   says a longer period could be configured, so it stays true either way — and the
   setting is not changed by this release.
4. Enhanced measurement: **no change recommended**. The stream is shared with the
   store, GA4 already suppresses outbound clicks to cross-domain destinations, and
   the only overlap (WhatsApp/email/social) is a different event name with no
   product data (`docs/ga4-integration.md` §6).
5. If any of this is not approved, set `ACTIVATION.approved = false` in
   `src/data/analytics-config.ts` and rebuild: no tag, no banner, no events.

## 2. Search Console — unchanged

`sc-domain:mariyasnaturals.in` is verified as Site Owner by DNS TXT. Nothing in
this round created a property, changed a record or added/removed a verification
file; the site has no `google-site-verification` meta tag to lose.

### Post-upload checklist (owner, after the production deploy)

1. Confirm "Ownership verified" on the domain property.
2. **Sitemaps** → submit `https://mariyasnaturals.in/sitemap-index.xml`.
3. **URL inspection** → request indexing for `/en/`, `/ml/`, `/en/hair-oil/`,
   `/en/awards/`, `/en/certifications/`, `/en/privacy/` and one product page.
4. Expect **355** sitemap URLs for **356** built pages: the root
   `https://mariyasnaturals.in/` is deliberately outside the sitemap (it
   canonicalises to `/en/`), so the two numbers will never match, and that is by
   design, not a defect.
5. Check **Page indexing → Not indexed** after a week for duplicate canonicals or
   soft 404s. Anything unexpected comes back to this repository.
6. Leave DNS alone.
