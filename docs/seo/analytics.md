# Analytics — status, shipped configuration and proposal

## Status today

| Surface               | Measurement                       | Note                                                                                     |
| --------------------- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| `mariyasnaturals.in`  | **none**                          | No GA4 property, no GTM container, no approved Measurement ID. Correct as of this build. |
| `mariyasnaturals.com` | Google Tag Manager `GTM-PKMJ49G9` | Belongs to the store. Not read, not reused, not modified by this site.                   |

Because no Measurement ID has been approved, the site ships a **disabled**
configuration rather than an invented one. `src/components/Analytics.astro`:

- reads `PUBLIC_ANALYTICS_MEASUREMENT_ID` at build time;
- if unset (default) it loads **no** third-party script and makes **no** network
  request;
- if the owner later supplies a `G-…` id, the same file loads gtag.js and the
  events below start flowing, with no template change.

With or without an ID, the component records events on the page's own
`window.dataLayer` array. That array has no network attached; it exists so the
event stream can be inspected in devtools today and wired to a tag later.

## Events

| Event                    | Fires when                            | Parameters (all non-personal)                               |
| ------------------------ | ------------------------------------- | ----------------------------------------------------------- |
| `product_view`           | a product detail page loads           | `page_type=product`, `page_language`, `page_path`           |
| `outbound_product_click` | any purchase CTA is clicked           | `product_id`, `product_store_id`, `product_sku`, `link_url` |
| `outbound_store_click`   | a shop/category/promo link is clicked | `link_url`                                                  |
| `whatsapp_click`         | the footer WhatsApp link is clicked   | `link_type=whatsapp`                                        |
| `language_select`        | a language link is clicked            | `target_language`                                           |
| `outbound_click`         | any other off-site link               | `link_url`, `link_host`                                     |

Every event also carries `page_language` and `page_path`.

No name, address, phone number, email or free-text query is ever included. The
care assistant's input is not instrumented at all.

An `outbound_product_click` is a **visit to the store**. It is not a purchase, not
an add-to-cart and not revenue, and it must not be reported as any of those: this
site cannot see what happens after the click, and the click is on a link that
leaves the origin.

## Proposal (owner decision)

1. Create a GA4 property for `mariyasnaturals.in` only, with a new data stream; do
   not reuse the store's property or container.
2. Approve the Measurement ID, then build with
   `PUBLIC_ANALYTICS_MEASUREMENT_ID=G-XXXXXXXXXX`.
3. In GA4, mark `outbound_product_click` as a conversion _only if_ the owner wants
   to optimise for store visits; keep purchases out of this property, since the
   store's own container already measures them.
4. Add the consent statement to the privacy page before the tag goes live, and
   confirm the cookie banner requirement with the owner.
5. Keep `mariyasnaturals.com` (GTM-PKMJ49G9) untouched.

Until steps 1–2 happen, the shipped configuration stays off and this site remains
script-free.
