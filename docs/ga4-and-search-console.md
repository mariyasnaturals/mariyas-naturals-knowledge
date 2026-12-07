# GA4 and Search Console — what exists, what is enabled, what is blocked

## 1. GA4 property 564470913 ("Mariyas Naturals - New website")

The property exists and is owned by the owner. **No `G-` Measurement ID has been
supplied or approved**, and one was deliberately not invented. `Analytics.astro`
therefore ships disabled:

```
measurementId = ""        →  enabled = false  →  no tag, no request
window.mariyasAnalytics = { measurementId: "", enabled: false }
```

`tests/browser/analytics.spec.ts` asserts that no request to
`googletagmanager.com` is made while the site is in this state.

### What happens when an approved ID arrives

Nothing in a template has to change. Set one build variable:

```
PUBLIC_ANALYTICS_MEASUREMENT_ID=G-XXXXXXXXXX
```

`Analytics.astro` validates it against `/^G-[A-Z0-9]{4,}$/`, loads `gtag.js`,
keeps the store's own container (`GTM-PKMJ49G9`) out of this site, and starts
forwarding the events documented in `docs/attribution.md`.

### Conditions that must be met first

1. **Owner approval of the ID** — a screenshot of the data stream in property
   564470913 is enough; no credential needs to be shared with this repository.
2. **Privacy review** — the site has no cookie banner today because it sets no
   analytics cookie. Enabling GA4 introduces a cookie (`_ga`), so the privacy
   page, a consent mechanism and the retention setting must be agreed before the
   variable is set. Until then, the default stays off.
3. **Cross-domain linker for the three hosts** — `mariyasnaturals.in`,
   `www.mariyasnaturals.in` and `www.mariyasnaturals.com` must be listed in the
   property's cross-domain configuration, and the `.in` site's linker config
   must accept `.com` as a target. The code is already written
   (`linker.domains`, `linker.acceptIncoming`); it only runs once an ID exists.
4. **No GTM publishing.** The static site does not load a tag manager. A GA4 tag
   inside the store's container would run on the store, not here.

### What is deliberately not done

- No GTM container change on the `.com` store.
- No Google Ads conversion or remarketing tag.
- No Meta Pixel.
- No invented property ID, stream ID or measurement ID anywhere in the code,
  tests or documentation.

## 2. Search Console — `sc-domain:mariyasnaturals.in`

Already verified **as Site Owner** by the owner through a domain property. This
round did **not** create a property, change DNS, or touch the verification record.

Verified in this repository:

- no `google-site-verification` meta tag was removed (the site never had one —
  the domain property is verified by DNS TXT, outside the repository);
- no verification file is present in `public/` or `dist/`, so nothing can be
  deleted by a deploy;
- `robots.txt` in a production build permits crawling and names the sitemap:
  `Sitemap: https://mariyasnaturals.in/sitemap-index.xml`.

### Post-upload checklist (owner, after the production deploy)

1. Open Search Console → property `sc-domain:mariyasnaturals.in` → confirm
   "Ownership verified".
2. **Sitemaps** → submit `https://mariyasnaturals.in/sitemap-index.xml` (it is
   already referenced in `robots.txt`, but submitting it explicitly gets the
   first read going).
3. **URL inspection** → request indexing for
   - `https://mariyasnaturals.in/en/`
   - `https://mariyasnaturals.in/ml/`
   - `https://mariyasnaturals.in/en/hair-oil/`
   - `https://mariyasnaturals.in/en/awards/`
   - `https://mariyasnaturals.in/en/certifications/`
   - one product page, e.g. `…/en/products/mariyas-hair-oil-200-ml/`
4. Confirm the reported sitemap URL count is **350** and the indexed page count
   grows towards **351** (the root `https://mariyasnaturals.in/` is intentionally
   not in the sitemap — it is a redirect-style entry page, see
   `docs/seo/technical-seo-audit.md`).
5. Check **Page indexing → Not indexed** after a week for the usual suspects
   (duplicate canonicals, soft 404s). Anything unexpected comes back to this
   repository, not to a DNS change.
6. Leave DNS alone: no record was added, removed or re-verified in this round.
