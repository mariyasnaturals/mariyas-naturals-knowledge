# WooCommerce attribution — plan for the `.com` developer (MN-TRACK-001 §4)

**Plan only. Nothing in this document has been applied to `mariyasnaturals.com`.**
No WooCommerce, payment, checkout, Google Ads, Meta or GTM change was made, and
this document is not a request to make one without the owner.

> **Updated 2026-12-07.** The measurement configuration is now published, not
> hypothetical: GA4 property `564470913` and Measurement ID `G-1X77JJDQ9E`, with
> the cross-domain container `GTM-PSX2JPXX` Version 2 ("Mariyas IN-COM Cross-Domain
> Tracking"). The copy-ready brief for the `.com` developer is
> [`docs/woocommerce-developer-brief.md`](woocommerce-developer-brief.md); this
> document remains the shorter rationale. Where the two differ, the brief is
> current.

The `.com` store already has a working Google Tag Manager container
(`GTM-PKMJ49G9`) and its own analytics. The goal here is **one extra, additive
signal per order**, not a second measurement stack.

## 0. Review native Order Attribution first

WooCommerce ships **Order Attribution** (WooCommerce 8.5+): it records the source
of an order from the referrer and from the standard `utm_*` parameters, and shows
it in the order screen and in the Analytics → Orders report.

Look at it before writing any code:

- If the store's reporting already separates orders with a known referrer, the
  only thing missing is a **stable, human-readable marker** for "came from the
  static site", because a raw referrer breaks when a visitor returns later or
  when a browser strips it.
- If the owner is content with native attribution alone, only step 1 and step 6
  of this plan are needed — no order meta, no custom report.

Everything below is written to sit **on top of** native attribution, not to
replace it.

## 1. Detect the parameter (read-only, no behaviour change)

On any front-end request, read `mn_source` (and `mn_ref`) from the query string
and persist it in the WooCommerce session:

- value: `static_in` (a constant; anything else is ignored)
- reference: `MN-IN`, `MN-IN-200ML`, `MN-IN-500ML` — validated against
  `/^MN-IN(-[A-Z0-9]{1,12})?$/`, otherwise stored as `MN-IN`

Rules:

- Never overwrite an existing value in the session with an empty one.
- Never overwrite the store's own acquisition records (`_wc_order_attribution_*`,
  `utm_*`, `gclid`); `mn_source` is a separate field.
- No cookie beyond the store's existing session cookie is required, so the
  consent picture does not change. If the store adds a persistent cookie for
  this, it must be disclosed in the cookie policy and covered by the existing
  consent tool.

## 2. Survive cart, checkout and payment

The value must reach the order even when the visitor:

- adds to cart, leaves, and returns in the same session (session storage);
- opens the cart in a new tab (server-side session);
- pays with a redirect gateway such as Razorpay or PayPal, which leaves and
  comes back (the order must already carry the value **before** the redirect:
  copy it into the order at order creation, not at the thank-you page);
- pays with COD, where no redirect happens at all.

Implementation shape (a small plugin, not a theme edit):

```
woocommerce_checkout_create_order  → $order->update_meta_data('_mn_source', $source);
                                     $order->update_meta_data('_mn_ref', $ref);
woocommerce_checkout_create_order  → also store the language and landing page
```

## 3. What an order carries

| Meta key           | Example         | Purpose                                     |
| ------------------ | --------------- | ------------------------------------------- |
| `_mn_source`       | `static_in`     | separates `.in` orders from every other one |
| `_mn_ref`          | `MN-IN-200ML`   | which pack the visitor clicked              |
| `_mn_landing_path` | `/ml/hair-oil/` | which page started the visit                |
| `_mn_language`     | `ml`            | page language at first touch                |

Existing order meta, totals, taxes, gateways, statuses, emails and invoices are
untouched. The fields appear in the order screen as a read-only meta box, and in
the order list as a filterable column (optional).

## 4. Preserve the original channel

`mn_source` answers "did this visit start on the static site?" — it does **not**
answer "what brought the visitor". Keep both:

- Google Ads, Meta and organic attribution stay exactly as they are today;
- report `mn_source` as a **segment**, never as a replacement channel;
- a visitor who clicked an ad, landed on the `.in` site and then bought is one
  order: channel = the ad, segment = `static_in`.

## 5. Report separately, deduplicate, and do not inflate

- **Deduplicate by transaction id.** One order is one row; a retried payment
  callback must not create a second record. Key on the WooCommerce order id and
  the gateway transaction id.
- **Distinguish states.** Report `placed`, `processing`, `on-hold`/COD,
  `paid`, `cancelled`, `refunded` and `failed` separately, and exclude
  cancelled/failed/refunded from revenue. A COD order is revenue only when it is
  actually paid.
- **Ads / Meta / GTM compatibility.** If the store sends purchase events to Ads
  or Meta, the event's value and currency must stay identical to the order. Add
  `mn_source`/`mn_ref` as **custom dimensions on the existing events**; do not
  add a second purchase event, and do not let the static site send one.
- **Pageviews on `.in` and purchases on `.com` are different hosts under one
  GA4 property** (`564470913`, Measurement ID `G-1X77JJDQ9E`). The `.in` side now
  configures the linker for all four published domains
  (`docs/ga4-integration.md`); the `.com` side must accept the `_gl` linker
  parameter and keep the same property, or the two halves of the journey stay in
  separate sessions.

## 6. Test cases for the integration (run before it goes live)

| #   | Case                                     | Expected                                                           |
| --- | ---------------------------------------- | ------------------------------------------------------------------ |
| 1   | Click a product CTA from `.in`           | `mn_source=static_in`, `mn_ref` = that pack, destination unchanged |
| 2   | Same, with an existing `utm_*`           | both sets preserved, nothing overwritten                           |
| 3   | Same, with `gclid`/`fbclid`              | click id preserved; `mn_source` present                            |
| 4   | Redirect payment gateway then return     | the order still carries `mn_source` and `mn_ref`                   |
| 5   | COD checkout                             | order carries both fields; status recorded as COD, not "paid"      |
| 6   | Cart opened in a new tab                 | fields survive                                                     |
| 7   | Consent refused (if a consent tool runs) | no persistent cookie set; the order is simply unattributed         |
| 8   | Retried payment callback                 | exactly one order record, no duplicate revenue                     |
| 9   | Refund                                   | revenue excludes it; order keeps its attribution                   |
| 10  | Direct visit to `.com` (no parameter)    | no `mn_source` on the order; existing attribution unchanged        |
| 11  | `.in` in Malayalam, buy in English       | language recorded at first touch, not at checkout                  |
| 12  | Ads-attributed visit through `.in`       | channel = Ads, segment = `static_in`, one order                    |

Tables 1–3 and 11–12 can be exercised on the `.in` side today (they are covered
by `tests/attribution.test.mjs` and `tests/browser/analytics.spec.ts` for
everything up to the click). Cases 4–10 require the `.com` change and are
therefore **pending**, not claimed.

## 7. Owner decisions needed before this is built

1. Confirm native WooCommerce Order Attribution is acceptable as the base, or ask
   for the custom field as well.
2. Approve the exact order meta keys and where they show in the admin.
3. Confirm who reads the report and how often, so the report is built once.
4. Confirm the consent tool's coverage for any new cookie (none is proposed).
