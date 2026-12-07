# WooCommerce attribution — implementation brief for the `.com` developer

**Status: handover only. Nothing on `mariyasnaturals.com` was changed from this
repository.** No WooCommerce, checkout, payment, Ads, Meta or GTM change was made,
and none of this should be applied without the owner's approval.

This brief is copy-ready: it assumes no knowledge of the `.in` site beyond what is
written here.

---

## Context

`mariyasnaturals.in` is a static discovery site. Purchases are completed on the
existing WooCommerce store `www.mariyasnaturals.com`.

A visit that starts on `.in` reaches the store with two extra query parameters on
the product link:

```
https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/?mn_source=static_in&mn_ref=MN-IN-200ML
```

| Parameter   | Meaning                                    | Values                                           |
| ----------- | ------------------------------------------ | ------------------------------------------------ |
| `mn_source` | the visit started on the `.in` static site | always `static_in`                               |
| `mn_ref`    | which pack / entry point was clicked       | `MN-IN`, `MN-IN-200ML`, `MN-IN-500ML`, or absent |

Nothing personal is ever in these parameters: a constant and a pack name. They are
added only to customer-facing purchase links; canonicals, sitemaps, hreflang and
structured data stay clean.

**Published measurement configuration (both sites):**

- GA4 account `303609122`, property `564470913` ("Mariyas Naturals - New website")
- Web stream `16351726550` ("Mariyas Naturals - website")
- Measurement ID **`G-1X77JJDQ9E`**
- GTM container `GTM-PSX2JPXX`, **Version 2 "Mariyas IN-COM Cross-Domain
  Tracking"**, published 2026-12-07 19:24 IST
- Exact-match cross-domain domains: `mariyasnaturals.in`,
  `www.mariyasnaturals.in`, `mariyasnaturals.com`, `www.mariyasnaturals.com`
- Google Ads container `GTM-PKMJ49G9` and server container `GTM-K3MJQL4T` exist
  and are out of scope; do not modify them as part of this work.

The `.in` site loads `gtag.js` directly with `G-1X77JJDQ9E` after consent, and
does **not** load `GTM-PSX2JPXX`.

---

## 1. Audit the tag on the store

- Confirm `G-1X77JJDQ9E` is installed on the store — through `GTM-PSX2JPXX` or
  directly — and that it fires on every page, not twice.
- Confirm the store's Google tag and the container do not both create a second
  `page_view` for the same page.
- Record the evidence (Tag Assistant screenshots, container version, date).

Deliverable: one paragraph stating where the tag lives and whether it fires once.

## 2. Audit the existing purchase events before adding anything

- List every purchase-like event currently sent (`purchase`, WooCommerce GA
  integration events, any GTM tag firing on the thank-you page).
- For each: event name, parameters, trigger, and the source (plugin / GTM tag /
  theme).
- Identify duplicates: two `purchase` events for one order is a reporting defect
  that must be fixed **before** adding attribution.

Deliverable: a table of existing events with duplicates marked.

## 3. Verify WooCommerce Order Attribution

- Is **Order Attribution** (WooCommerce 8.5+) enabled?
- Does it already record the source of orders (referrer, `utm_*`)?
- Does it show anything for an order that started on `.in`?

If native attribution already answers "did this order start on the `.in` site?",
say so, and reduce the rest of this work to steps 5–7 and 15–17.

## 4. Capture `mn_source` / `mn_ref` — privacy-conscious, additive

- Read the parameters on any front-end request.
- Accept only `mn_source = static_in`; validate `mn_ref` against
  `/^MN-IN(-[A-Z0-9]{1,12})?$/`, otherwise store `MN-IN`.
- Persist in the **WooCommerce session** (server-side). Do not overwrite an
  existing value with an empty one.
- Do not overwrite the store's own acquisition records
  (`_wc_order_attribution_*`, `utm_*`, `gclid`). Add, never replace.
- Do not add a tracking cookie. If a persistent cookie is judged necessary, it
  must be disclosed in the store's cookie policy and covered by its consent tool.

## 5. Preserve attribution through cart, checkout, payment and confirmation

Test and fix, in this order:

1. add to cart → cart page;
2. cart in a second tab;
3. checkout page load;
4. **payment gateway redirect** (Razorpay/PayPal: leave the site and return);
5. thank-you / order-received page;
6. COD checkout (no redirect at all).

Rule: copy the values into the order **at order creation**, before any redirect.

## 6. Save it in order metadata

| Meta key           | Example         | Notes                                      |
| ------------------ | --------------- | ------------------------------------------ |
| `_mn_source`       | `static_in`     | add, never overwrite                       |
| `_mn_ref`          | `MN-IN-200ML`   | validated                                  |
| `_mn_landing_path` | `/ml/hair-oil/` | first page of the session, no query string |
| `_mn_language`     | `ml`            | page language at first touch               |

Show them read-only in the order screen; optional filterable column.

## 7. Preserve the original acquisition source

`mn_source` is a **segment**, not a channel. A visitor who clicked a Google Ad,
landed on `.in` and then bought is one order: channel = Google Ads, segment =
`static_in`. Do not let the value overwrite the campaign, the referrer or the
`gclid`.

## 8. Product and language attribution

- At order creation, the order's line items already identify the product. Where a
  single `mn_ref` refers to one pack, confirm it matches the ordered product and
  record a mismatch instead of silently trusting it.
- Language: record `_mn_language` from the first `.in` page, not from checkout.
- Do not attempt to attribute an individual item inside a multi-item order unless
  the store's own data supports it.

## 9. Use supported APIs and stay HPOS-compatible

- Use `CRUD` (`$order->update_meta_data()` / `$order->save()`) or the documented
  `woocommerce_checkout_create_order` hook.
- Declare HPOS compatibility if shipping a plugin
  (`FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true)`).
- No direct SQL against `wp_postmeta` for orders.

## 10. Distinguish every order state

Report separately and never conflate:

- placed / pending payment
- processing
- on-hold (COD)
- paid (the only "revenue" for prepaid)
- cancelled
- failed
- refunded (full / partial)

A COD order is revenue when it is **paid**, not when it is placed.

## 11. transaction_id strategy and duplicate prevention

- Use the WooCommerce order ID (or the gateway transaction id) as `transaction_id`
  consistently — one choice, documented.
- One order = one purchase event. Guard against retried payment callbacks, page
  refreshes on the thank-you page, and multiple tabs.
- If a second event is unavoidable for partial refunds, use a distinct event name,
  never a second `purchase`.

## 12. Validate the purchase event

`currency: 'INR'`, `transaction_id`, `value` (order total), `tax`, `shipping`,
`items[]` with `item_id`, `item_name`, `price`, `quantity`. No PII, no address, no
payment data. Test in GA4 DebugView before enabling for everyone.

## 13. Payment-gateway redirects must not replace the source

A gateway return URL must not be treated as the acquisition source. Confirm the
original landing page, referrer and campaign survive the redirect — this is the
most common way attribution is lost in WooCommerce.

## 14. Regression-test the rest of the stack

After the change, verify: Google Ads conversion tracking, Meta Pixel, existing GTM
tags, WooCommerce Analytics, and any order-confirmation email. One broken
conversion tag costs more than the attribution is worth.

## 15. Reporting / export

- WooCommerce → Analytics → Orders: add `_mn_source` as a filterable field, or
- a weekly CSV export (order id, date, status, total, `_mn_source`, `_mn_ref`,
  `_mn_language`, channel group).
- Keep order metadata as the **system of record** for attribution; browser
  analytics is a second opinion, not the source of truth.

## 16. Do not rely on browser analytics alone

Cookies are cleared, blockers exist, and the cross-domain session can break.
The order metadata survives all of that. Reports should join GA4 (behaviour) to
orders (truth) rather than inferring one from the other.

## 17. Security, consent, compatibility, rollback

- **Security**: validate and sanitise both parameters; store only the allowlisted
  values; never echo them into an admin page unescaped; no capability changes.
- **Consent**: no new cookie without disclosure; do not read or store anything
  from the customer beyond what an order already requires.
- **Compatibility**: HPOS, WooCommerce Blocks checkout, the active payment
  gateways, and PHP version of the store.
- **Rollback**: ship as a small plugin (not a theme edit) that can be deactivated
  in one click; removing it must leave orders and reports intact.
- **Test cases** (run before go-live): a `.in` product click → order meta present;
  direct `.com` visit → no `mn_source`; existing `utm_*` → preserved; `gclid` →
  preserved; redirect gateway → preserved; COD → recorded as COD; refund →
  revenue excluded; retried callback → one order; consent refused → no persistent
  cookie and an unattributed order.

---

## What the `.in` side already guarantees

- `mn_source=static_in` on every customer-facing purchase CTA, via one resolver
  (`src/data/attribution.ts`), with `mn_ref` per pack.
- Existing `gclid` / `fbclid` / `utm_*` / `_gl` preserved, never overwritten.
- Exact product URL, WooCommerce product ID, SKU and pack size unchanged
  (3008 / 89552 / 200 ml, 3009 / 89553 / 500 ml).
- No tracking parameters in canonicals, sitemaps, hreflang or structured data.
- A click is never reported as a purchase from this side.

## What cannot be claimed until this work is done

- That any actual order, customer or rupee of revenue came from the `.in` site.
- That `.in` → `.com` is one session in GA4 for every journey — the `_gl` handoff
  is verified after upload (see `docs/ga4-integration.md` §7), and it is
  best-effort, not guaranteed.
