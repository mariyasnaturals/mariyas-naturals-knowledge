# Attribution between this static site and the store (MN-TRACK-001)

`mariyasnaturals.in` is a static site. The purchase, the cart, the payment and
the delivery happen on `www.mariyasnaturals.com`. Nothing here observes an
order: this document describes the **link** and the **event**, and stops at the
edge of the store.

Status: **implemented and tested**. Since MN-TRACK-002 measurement is enabled
too — GA4 property `564470913`, Measurement ID `G-1X77JJDQ9E`, consent-gated (see
`docs/ga4-integration.md`). The store side remains a plan
(`docs/woocommerce-developer-brief.md`).

## 1. What a purchase link carries

One constant parameter, plus a pack reference when the pack is known:

```
https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/?mn_source=static_in&mn_ref=MN-IN-200ML
```

| Parameter   | Value                                    | Meaning                                |
| ----------- | ---------------------------------------- | -------------------------------------- |
| `mn_source` | always `static_in`                       | "this visit started on the `.in` site" |
| `mn_ref`    | `MN-IN`, `MN-IN-200ML`, `MN-IN-500ML`, … | which pack the visitor clicked         |

`mn_ref` is derived from the WooCommerce product id our own records already
carry (`src/data/attribution.ts`): `3008 → MN-IN-200ML`, `3009 → MN-IN-500ML`,
`2865 → MN-IN` for the collection-level links, and `MN-IN` as the safe default.
No new identifier was invented, and no product name, SKU or price travels in the
URL.

### Where it is applied

`tagPurchaseUrl()` is the only function that adds these parameters, and only
**customer-facing purchase links** go through it:

- the product page's primary buy CTA and its in-page "current price" buttons;
- the hair-oil pillar's two pack CTAs;
- the home page's mobile offer tile, its two edition buttons and its four
  "Daily Care Spotlight" cards;
- the Ritual Finder's "view product" buttons;
- the care assistant's "open the listing" action.

Verified on the built output: **707 purchase anchors** carry `mn_source=static_in`
(the same anchor also carries the destination in `data-offer-href`, which is why a
naive count of attributes reads higher). The only store product links that stay
canonical are the **295 `data-source-reference` provenance links** on product
pages, which record the exact captured URL that the catalogue manifest is compared
against — they are evidence, not a purchase CTA, and `tests/attribution.test.mjs`
asserts both halves of that rule.

Everything else keeps the exact captured URL, untouched: the `Product` schema
`offers` entry (which is now omitted entirely, see the pricing section of the
round-15 report), the sitemap, `hreflang`, canonical tags, `data-source-reference`
links and the internal documentation links.

### What it never does

- **No overwriting.** `tagPurchaseUrl()` uses `new URL()` and checks
  `searchParams.has()` before setting, so a Google Ads `gclid`, a Meta `fbclid`,
  a `wbraid`/`gbraid`, a `utm_*` campaign, a variant parameter or a linker
  parameter already on the URL survives unchanged.
- **No personal data.** The two values are a constant and a pack name. Nothing
  about the visitor, the page they came from, or the assistant conversation is
  encoded.
- **No tracking parameters in canonical or sitemap.** Verified by
  `tests/attribution.test.mjs`: no `<loc>` in `dist/sitemap-0.xml` or
  `sitemap-index.xml` contains `mn_source`, `mn_ref`, `utm_`, `gclid` or `fbclid`,
  and no canonical tag does either.
- **The destination is unchanged.** Every tagged link resolves to exactly the
  captured product URL; `scripts/validate-product-links.mjs` compares origin +
  path against the captured catalogue and rejects any parameter other than the
  two above.

## 2. Events

With measurement enabled and consent given, each event is dispatched with
`gtag('event', name, params)` and reaches GA4. In a build with no Measurement ID
the same events are pushed to the page's own `window.dataLayer` array — a local
array with no network attached — which is the staging and rollback behaviour.

| Event                    | Fires on                                    | Fields                                                          |
| ------------------------ | ------------------------------------------- | --------------------------------------------------------------- |
| `page_view`              | every page                                  | `page_type`                                                     |
| `product_view`           | a product page                              | `product_id`, `product_store_id`, `product_sku`, `product_name` |
| `outbound_product_click` | a purchase CTA to a product page            | the product fields, `link_url`, `destination_url`               |
| `outbound_store_click`   | shop root, collection or promo link         | `link_url`, `destination_url`                                   |
| `whatsapp_click`         | any `wa.me` link                            | `link_type: 'whatsapp'`, `destination_url`                      |
| `language_select`        | the language switcher or the suggestion bar | `target_language`                                               |
| `outbound_click`         | any other off-site link                     | `link_url`, `destination_url`, `link_host`                      |

Every event also carries `origin_site: 'mariyasnaturals.in'`, `mn_source:
'static_in'`, `page_language`, `page_path`.

Rules that the implementation enforces:

- **one event per click.** The listener is a single delegated handler on
  `document`; there is no second, automatic outbound handler, so a click cannot
  be counted twice. `tests/browser/analytics.spec.ts` asserts exactly one
  `outbound_product_click` per click.
- **sanitised destinations.** `sanitizeUrl()` keeps only origin, path,
  `mn_source`, `mn_ref` and `utm_*`; every other parameter and the fragment are
  dropped, so a click id never leaves the page.
- **navigation is never delayed.** The handler pushes to the array and returns;
  it neither prevents the default action nor waits on any network call.
- **no PII.** No name, phone number, address or assistant question is read or
  sent. The care assistant's questions are not measured at all.
- **a click is not a purchase.** `outbound_product_click` means a visit to the
  store left this site. No event in this codebase can represent an order,
  payment, basket or revenue.

## 3. WhatsApp

One number, `+91 90488 88 394`, unchanged. The pre-filled message now carries a
short source reference so customer care knows which page the conversation
started from without asking:

```
Hello Mariyas Naturals, I came from your website. Reference: MN-IN
```

`src/data/site-contact.ts` exposes `whatsappLink(reference)` and
`whatsapp.footerHref` (which uses `MN-IN`); a product page can pass its pack
reference. The reference is a constant naming a page or a pack — never a
customer detail. `whatsapp.href` (bare number, nothing pre-filled) is kept for
places that must not pre-fill.

**Buy Online stays primary, WhatsApp secondary** — the purchase CTA appears
first in every purchasing block, and WhatsApp is a secondary route for questions.

### Staff workflow (for the owner to hand to customer care)

1. A message arrives with `Reference: MN-IN…`. That prefix identifies the site
   as the origin; the suffix identifies the pack or the general page.
2. Reply as usual. The reference is not a customer id, not an order id and not
   proof of a purchase.
3. If the conversation becomes an order, record it in the normal way. Do not
   report a WhatsApp message as an order, and do not report a click as an
   enquiry: **clicks and enquiries are counted separately, and neither is a
   sale.**

## 4. Reporting spec (once measurement is approved)

Reports should separate "started on `.in`" from everything else. Because the
store's own channel must be preserved (see the WooCommerce plan), the static
site's rows are additive, never a replacement:

| Report                       | Source                                                | Filter / dimension                                                                   |
| ---------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Organic visitors             | GA4                                                   | `session_default_channel_group = Organic Search`, `origin_site = mariyasnaturals.in` |
| Product views                | GA4 `product_view`                                    | by `product_name`, `page_language`                                                   |
| Outbound clicks              | GA4 `outbound_product_click` / `outbound_store_click` | by `product_name`, `page_path`                                                       |
| Click-through rate           | product views ÷ outbound clicks                       | per product and per language                                                         |
| Orders attributed to `.in`   | WooCommerce, `mn_source = static_in`                  | order count, by `mn_ref`                                                             |
| Unique customers             | WooCommerce                                           | billing email hash, never the email itself                                           |
| Revenue                      | WooCommerce                                           | sum of order totals, reported net of refunds                                         |
| WhatsApp clicks              | GA4 `whatsapp_click`                                  | by `page_path`                                                                       |
| Confirmed WhatsApp enquiries | customer care log                                     | manual, dated                                                                        |
| Conversion by product        | both sides joined on `mn_ref`                         | views → clicks → orders                                                              |
| Conversion by language       | GA4 + WooCommerce order meta                          | `page_language`                                                                      |
| Conversion by landing page   | GA4 + WooCommerce order meta                          | landing page recorded at first touch                                                 |

The original acquisition source is reported **separately from** `mn_source`, so
a visitor who arrived from a Google Ads click, then browsed the `.in` site, then
bought, is counted once under Google Ads and once with `mn_source = static_in` as
context — never as two orders.
