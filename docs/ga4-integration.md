# GA4 on the static site — integration, choices and verification (MN-TRACK-002)

`mariyasnaturals.in` now loads Google Analytics 4 **directly**, with the owner's
published Measurement ID, **only after the visitor consents**. The store's GTM
container is not loaded here and was not touched.

| Item                 | Value                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| GA4 account          | 303609122                                                                                                                            |
| GA4 property         | 564470913 — "Mariyas Naturals - New website"                                                                                         |
| Web stream           | 16351726550 — "Mariyas Naturals - website"                                                                                           |
| Measurement ID       | **`G-1X77JJDQ9E`**                                                                                                                   |
| GTM container        | `GTM-PSX2JPXX` — Version 2, "Mariyas IN-COM Cross-Domain Tracking", published 2026-12-07 19:24 IST — **not loaded by this site**     |
| Cross-domain domains | `mariyasnaturals.in`, `www.mariyasnaturals.in`, `mariyasnaturals.com`, `www.mariyasnaturals.com`                                     |
| Visitors on `.in`    | measured after consent, on `mariyasnaturals.in` and `www.mariyasnaturals.in` only                                                    |
| Events that leave    | `page_view`, `product_view`, `outbound_product_click`, `outbound_store_click`, `whatsapp_click`, `language_select`, `outbound_click` |

Everything in that table is asserted by `tests/analytics-config.test.mjs`, so the
documentation cannot drift from the code without a test failing.

## 1. One tag, one config, one `page_view`

The site loads **gtag.js directly**:

```
https://www.googletagmanager.com/gtag/js?id=G-1X77JJDQ9E
```

- **No second container.** `GTM-PSX2JPXX` belongs to the store; the Google Ads
  container `GTM-PKMJ49G9` and the server container `GTM-K3MJQL4T` are not
  referenced anywhere. `scripts/validate-analytics.mjs` fails the build if any of
  the three appears in the output.
- **No duplicate tag.** The loader sets `data-tag-loaded` state and a guard
  before injecting the script; a second call returns immediately.
  `tests/browser/analytics-enabled.spec.ts` asserts exactly one
  `script[data-analytics-tag]` and exactly one tag request per page.
- **No duplicate page views.** `config` is called with `send_page_view: false`,
  and the page sends exactly one `page_view` itself (plus `product_view` on a
  product page). The spec asserts exactly one `page_view` command per page, on
  the home page and on a product page, including after a consent click that was
  itself a page load later.
- **Real dispatch, not just an array.** With measurement enabled, every event is
  sent as `gtag('event', name, params)`. In a build with no Measurement ID the
  same events are still pushed to `window.dataLayer` for local inspection — that
  is the staging/rollback behaviour and it is what the older tests read.

`window.mariyasAnalytics` exposes `{ measurementId, enabled, allowed, consent,
tagLoaded, events, queue }` so a reviewer can inspect state in devtools.

## 2. Consent, and why the tag is not even loaded before it

Two gates decide whether a page may measure at all:

1. **Build gate** — `PUBLIC_ANALYTICS_MEASUREMENT_ID` must be a real `G-` ID and
   `ACTIVATION.approved` must be true. An unset value (CI, staging, a fresh
   clone) builds a site with no tag, no banner and no identifier.
2. **Host gate** — only `mariyasnaturals.in` and `www.mariyasnaturals.in` may
   send. `www.mariyasnaturals.cloud`, `*.pages.dev`, `localhost` and the test
   runner are refused, so staging and automated runs cannot write into the
   production property. `PUBLIC_ANALYTICS_DEBUG=true` is a local-only review flag
   that the test build uses; it is never set in a release build.

Neither gate is a substitute for consent. The third gate is the visitor:

- **Before a choice, no tag is loaded at all.** No request to
  `googletagmanager.com`, no cookie, nothing. Events raised in that state are held
  in memory (`state.queue`) and are **not** pushed to `dataLayer`, so a later tag
  load cannot replay them unnoticed.
- **Allow** → the tag loads, consent defaults are set (`analytics_storage:
granted`; `ad_storage`, `ad_user_data`, `ad_personalization` denied), `config`
  runs once, and the queued events are flushed.
- **No, thank you** → the queue is dropped, no tag is requested, no cookie is
  set. The choice is remembered in `localStorage` (`mariyas-analytics-consent`,
  versioned) — a local preference, not a cookie.
- **Withdraw** → "Cookie settings" in the footer reopens the banner; choosing
  "No, thank you" calls `gtag('consent','update', {…denied})`, deletes `_ga*`
  cookies for the domain and its parent, and stops further event dispatch on that
  page.

Advertising signals are denied unconditionally and are never switched on:
no Google Signals, no ad personalisation, no enhanced conversions, no
user-provided data.

## 3. Privacy notice and the text the visitor sees

`/[lang]/privacy/` (five languages) is new in this round because the banner needs
somewhere honest to point. It states what is measured, which cookies Google sets
after consent (`_ga`, `_ga_<container>`), what the cross-domain link means, that a
click to the store is not an order, that WhatsApp message content is never
measured, what is never sent, how to change or withdraw a choice, and how to
contact the owner. The wording lives in `src/data/privacy.ts`, next to the code it
describes; `tests/analytics-config.test.mjs` asserts each language names the
Measurement ID, the property, the store host, `_ga` and the contact details.

**Owner review is still required for the wording and the consent model** — see
§8. If the owner does not approve it, the release-blocking flag in
`src/data/analytics-config.ts` (`ACTIVATION.approved = false`) ships a site with
no measurement at all, which is a supported configuration and is tested.

## 4. Cross-domain linking

- The four published domains are passed to the linker exactly as configured
  (`linker.domains`), with `accept_incoming: true`.
- The page never rewrites, strips or fabricates `_gl`. The click handler is a
  capture-phase listener on `document`, calls no `preventDefault`, and runs no
  asynchronous navigation, so Google's own decoration and the browser's default
  navigation both proceed untouched. `tests/browser/analytics-enabled.spec.ts`
  clicks a link carrying a synthetic `_gl` value and asserts the href is
  unchanged and the default action was not cancelled.
- Destination parameters are preserved by the attribution resolver (MN-TRACK-001):
  `mn_source`, `mn_ref`, and any `gclid`/`fbclid`/`utm_*` already on the link.
  Nothing is copied from the originating page's query string.
- **No internal UTM tagging.** The site never adds `utm_*` to its own links, so
  the original Google Organic / Google Ads / social acquisition source is not
  overwritten.

**Local tests do not prove the live `_gl` handoff.** They prove the tag is
configured for it and that the page gets out of its way. The live proof is the
post-upload check in §7.

## 5. Events, and what they are not

| Event                    | When                    | Notes                                                           |
| ------------------------ | ----------------------- | --------------------------------------------------------------- |
| `page_view`              | every page, once        | `page_type`, sanitized `page_location`                          |
| `product_view`           | a product page          | `product_id`, `product_store_id`, `product_sku`, `product_name` |
| `outbound_product_click` | a purchase CTA          | the product fields, `link_url`, `destination_url`               |
| `outbound_store_click`   | shop root / promo link  | `link_url`, `destination_url`                                   |
| `whatsapp_click`         | any `wa.me` link        | `link_type`, `destination_url`                                  |
| `language_select`        | the language switcher   | `target_language`                                               |
| `outbound_click`         | any other off-site link | `link_url`, `destination_url`, `link_host`                      |

Every event carries `origin_site: mariyasnaturals.in`, `mn_source: static_in`,
`page_language`, `page_path` and a sanitized `page_location`.

Why the explicit outbound events: GA4 enhanced measurement **excludes** clicks to
domains in the stream's cross-domain list, so a click from `.in` to
`www.mariyasnaturals.com` is exactly the click Google will not count. The site
counts it itself, once.

What is never sent: names, email addresses, phone numbers, postal addresses,
checkout or payment data, WhatsApp message content, care-assistant questions.
Recorded URLs keep only the origin, the path and `mn_source`/`mn_ref`/`utm_*`;
the `page_location` sent to GA4 goes through the same sanitizer, so a query string
a visitor arrived with cannot leak. **A click is not a purchase**: no event here
carries `transaction_id`, `value`, `currency` or an e-commerce payload, and the
spec asserts their absence.

## 6. Recommended stream settings (owner, in GA4)

These are settings in the GA4 UI, not code. They are recommendations, not changes
made here.

- **Enhanced measurement — turn “Outbound clicks” OFF.** The site already sends
  `outbound_product_click`, `outbound_store_click` and `whatsapp_click`; leaving
  the automatic `click` event on would double-count the same interaction under two
  names. Cross-domain destinations are excluded automatically anyway, so the
  automatic event would only fire for WhatsApp, email and social links.
- **Enhanced measurement — turn “Form interactions” OFF.** The only form is the
  care assistant's question box. Its values are never read by the site, and GA4
  would not collect them either, but there is no reason to record a `form_start`
  for a private question.
- **Enhanced measurement — “Video engagement” is optional.** The hero film would
  produce `video_start`/`video_progress`; harmless, but noise.
- **Scrolls** and **page changes** can stay on; this is a multi-page site.
- **Data retention**: set deliberately (14 months is the GA4 default). The notice
  says "the period configured in the property", so whichever value is chosen stays
  true.
- **Google Signals / Ads personalisation**: leave off. The site denies the
  advertising consent signals, so enabling them would produce empty audiences.

## 7. Post-upload verification (owner, after the ZIP is deployed)

Local tests gate everything that can be gated offline. These steps prove delivery:

1. **Tag Assistant** (Chrome extension) → `https://mariyasnaturals.in/`: the tag
   `G-1X77JJDQ9E` should be _absent_ until you accept the banner, then present.
   No GTM container should appear.
2. **Realtime** in GA4 → property 564470913: after accepting, your own visit
   appears; `page_view` increments once per page (not twice); `hostname` is
   `mariyasnaturals.in`.
3. **DebugView**: with `?debug_mode=1` (or the Tag Assistant session), click a
   product CTA — one `outbound_product_click` with `product_sku`, `mn_ref` and a
   `destination_url` that keeps `mn_source=static_in`.
4. **Cross-domain**: click through to a product on `www.mariyasnaturals.com` and
   confirm one session, not two, with the landing page on `.in` and the purchase
   on `.com` (`hostname` becomes `www.mariyasnaturals.com`).
5. **No consent → no collection**: in a private window, refuse the banner, browse,
   and confirm nothing appears in Realtime.
6. **Withdrawal**: accept, then use "Cookie settings" → "No, thank you"; confirm
   `_ga` disappears from the browser's cookies and later clicks do not appear in
   Realtime.
7. **Search Console** (`sc-domain:mariyasnaturals.in`): submit
   `https://mariyasnaturals.in/sitemap-index.xml`, inspect `/en/`, `/ml/`,
   `/en/hair-oil/`, `/en/awards/`, `/en/certifications/`, `/en/privacy/` and one
   product page; expect **355** sitemap URLs and eventually **356** pages.

> A mocked network test is not proof of GA4 delivery. Steps 1–7 are.

## 8. Reporting configuration (owner, in GA4)

### Custom dimensions (event-scoped)

Register only these, in **Admin → Custom definitions → Create custom dimension**:

| Name            | Scope | Event parameter | Why                                                                            |
| --------------- | ----- | --------------- | ------------------------------------------------------------------------------ |
| `Origin site`   | Event | `origin_site`   | separates `.in` traffic from everything else                                   |
| `MN source`     | Event | `mn_source`     | `static_in` marker                                                             |
| `MN reference`  | Event | `mn_ref`        | `MN-IN`, `MN-IN-200ML`, `MN-IN-500ML`                                          |
| `Page language` | Event | `page_language` | EN / ML / HI / TA / KN (also derivable from the path, but explicit is cheaper) |
| `Product SKU`   | Event | `product_sku`   | joins clicks to catalogue rows                                                 |

Do **not** create dimensions for `product_id`, `product_name`, `destination_url`
or `page_path`: the first two are high-cardinality with no reporting value here,
`destination_url` belongs in the event payload for debugging only, and
`page_path` already exists as the standard `page_path`. Use the standard
`hostname`, `page_path`, `session_default_channel_group`, `eventName` and the
ecommerce reports wherever they fit.

### Report definitions

| Question                                            | Where                                                                                                                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Organic sessions on `.in`                           | Reports → Acquisition → Traffic acquisition, filter `hostname = mariyasnaturals.in`, `Session default channel group = Organic Search`                                          |
| New organic users                                   | same report, `New users` metric                                                                                                                                                |
| Product views                                       | Explore: dimension `page_path`, metric `eventCount`, filter `eventName = product_view`                                                                                         |
| Outbound purchasing clicks                          | filter `eventName = outbound_product_click`                                                                                                                                    |
| Product click-through rate                          | product views ÷ outbound product clicks, by `page_path`                                                                                                                        |
| Clicks by product                                   | dimension `Product SKU` (custom)                                                                                                                                               |
| Clicks by language                                  | dimension `Page language` (custom)                                                                                                                                             |
| Clicks by landing page                              | dimension `Landing page` (standard), filter `eventName = outbound_product_click`                                                                                               |
| WhatsApp clicks                                     | filter `eventName = whatsapp_click`                                                                                                                                            |
| Sessions that start on `.in` and continue on `.com` | Explore with a **session segment**: `hostname = mariyasnaturals.in` AND `eventName = outbound_product_click`; compare with sessions whose `hostname = www.mariyasnaturals.com` |
| Purchases attributable to the `.in` journey         | see the caveat below                                                                                                                                                           |
| Unique purchasing users                             | Users metric in the same exploration, after the purchase is seen                                                                                                               |
| Ecommerce revenue                                   | Monetisation → Ecommerce purchases (must be sent by the store)                                                                                                                 |
| Order conversion rate                               | conversions ÷ sessions in the same exploration                                                                                                                                 |

### The caveat that must be stated in any report

A purchase happens on `www.mariyasnaturals.com`, so **the purchase event's
`hostname` is `.com`**. An event-scoped `origin_site` parameter set on the `.in`
page does **not** automatically travel to a later purchase event. The reliable
pattern is a **session/sequence segment**:

1. `session_start` (or any event) with `hostname = mariyasnaturals.in`
2. followed in the same session by `purchase` with
   `hostname = www.mariyasnaturals.com`

Limits of that pattern, to be documented in the report itself:

- **Session-based**: it depends on the `_gl` handoff and on GA4 not starting a new
  session at the domain change (session timeout, a new campaign parameter, or a
  consent decision on the store can all break the join).
- **User-based**: cross-device journeys (phone → laptop) cannot be joined without
  Google Signals, which is deliberately off.
- A visitor who lands on `.in` and returns days later to buy directly on `.com`
  will usually not join at all.

Until the store records `mn_source` in order metadata
(`docs/woocommerce-developer-brief.md`), **no report can claim that an actual
purchase or its revenue came from `.in`**. Click events are the only end-to-end
signal that exists today, and a click is not a purchase.

### Key events and Ads

- The existing GA4 key events stay as they are; this round changed none.
- Do **not** import `outbound_product_click`, `outbound_store_click` or
  `whatsapp_click` into Google Ads as a primary purchase conversion. They are
  interest, not revenue.
- No Google Ads conversion setting was changed in this round.

## 9. Rollback

| Failure                                        | Action                                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Consent wording not approved                   | Set `ACTIVATION.approved = false` in `src/data/analytics-config.ts` and rebuild: no tag, no banner, no events.                                    |
| Measurement must stop immediately after deploy | Rebuild with `PUBLIC_ANALYTICS_MEASUREMENT_ID=` (empty) — the same "unmeasured" build the tests cover — and upload.                               |
| A wrong Measurement ID                         | Change the one value in `PUBLIC_ANALYTICS_MEASUREMENT_ID` / `PUBLISHED.measurementId`; nothing else reads it.                                     |
| GA4 property or stream deleted                 | The site keeps sending to a dead ID; no functional impact, but the banner should be removed with the activation flag until a new ID is published. |
