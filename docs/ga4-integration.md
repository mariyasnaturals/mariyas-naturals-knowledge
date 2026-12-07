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
- **No duplicate tag.** `loadTag()` returns immediately once `state.tagLoaded`
  is true, so the script is injected once per page; the script is also marked
  with `data-analytics-tag`, which the browser spec counts.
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
tagLoaded, sentInitial, dropped, events }` so a reviewer can inspect state in
devtools. There is no `queue`: `dropped` counts what was refused, and `events`
holds only what was actually delivered (or, in an unmeasured build, pushed to
`dataLayer`).

## 2. Consent, and why the tag is not even loaded before it

Two gates decide whether a page may measure at all:

1. **Build gate** — `PUBLIC_ANALYTICS_MEASUREMENT_ID` must equal the published ID
   `G-1X77JJDQ9E` exactly (a merely well-formed `G-` value is refused, so a typo
   cannot silently create a second, unmonitored property) and
   `ACTIVATION.approved` must be true. An unset value (CI, staging, a fresh
   clone) builds a site with no tag, no banner and no identifier.
2. **Host gate** — only `mariyasnaturals.in` and `www.mariyasnaturals.in` may
   send. `www.mariyasnaturals.cloud`, `*.pages.dev`, `localhost` and the test
   runner are refused, so staging and automated runs cannot write into the
   production property. `PUBLIC_ANALYTICS_DEBUG=true` is a local-only review flag
   that the test build uses; it is never set in a release build.

Neither gate is a substitute for consent. The third gate is the visitor:

- **Before a choice, no tag is loaded at all.** No request to
  `googletagmanager.com`, no cookie, nothing. An interaction raised in that state
  is **discarded**: it is counted in `state.dropped` and neither sent, stored, nor
  replayed later. There is no queue to flush, so a later "Allow" cannot report a
  click the visitor made while undecided.
- **Allow** → the tag loads once, consent defaults are set (`analytics_storage:
granted`; `ad_storage`, `ad_user_data`, `ad_personalization` denied), `config`
  runs once, and the **current** page is recorded: one `page_view`, plus
  `product_view` on a product page. Nothing earlier is replayed, and a later
  change of mind cannot produce a second `page_view`.
- **No, thank you** → no tag, no request, no cookie. The click that dismissed the
  banner is not reported either. The choice is remembered in `localStorage`
  (`mariyas-analytics-consent`, versioned) — a local preference, not a cookie —
  and a reload respects it.
- **Withdraw** → "Cookie settings" in the footer reopens the banner; choosing
  "No, thank you" calls `gtag('consent','update', {…denied})`, deletes the
  `_ga*` cookies it can reach, and stops further event dispatch on that page.
- **Re-grant** → the same banner, "Allow measurement": the tag is already loaded,
  so nothing is injected a second time; the component re-issues
  `gtag('consent','update', { analytics_storage: 'granted' })` and interaction
  reporting resumes, with still exactly one `page_view` for the page.
- **The tag script stays loaded after withdrawal.** A loaded script cannot be
  unloaded safely. What stops is measurement: the consent state is `denied`,
  dispatch stops, and the cookies are cleared. The no-pre-consent guarantee
  applies before the _first_ choice; after a withdrawal the honest description is
  "measurement is denied and stopped", not "the tag was never there". The privacy
  notice words it that way.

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

Every purchase CTA on the site reports as `outbound_product_click` with the
product fields: product pages, catalogue cards, the living-gallery spotlights, the
Ritual Finder result buttons (tagged at runtime by the same resolver, with the SKU
joined from the catalogue) and the mobile offer tile. The care assistant's
suggested listing reports as a product click with the catalogue id and the official
name; its index carries no SKU, so `product_sku` is empty there — a documented
limitation, not an unmeasured click.

`mn_ref` is delivered as its own **event parameter**, not only inside
`destination_url`. It is taken from the link, validated against the known pack
reference format (`MN-XX-…`), and omitted when it does not match; `mn_source` is
only ever emitted with the value `static_in`. So a click can be reported by
product even before a session segment joins it to the store.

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

## 6. Enhanced measurement and stream settings (assessment, no change made)

The stream is shared with `www.mariyasnaturals.com`, so every switch in
Admin → Data streams → Enhanced measurement changes the store's collection as
well. **None of them was changed in this round**, and none may be changed from
this repository. What follows is the assessment the owner asked for, with the
`.com` impact stated, followed by the one recommendation that needs a decision.

### What fires automatically on the `.in` site today

| Automatic event              | Where it would come from here                                                   | Overlap with the site's own events                                     |
| ---------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `page_view`                  | Automatic page views are **off** (`send_page_view: false`); one is sent by hand | None — exactly one per page                                            |
| `scroll` (90%)               | Long product, awards and certification pages                                    | None                                                                   |
| `click` (outbound)           | WhatsApp links, `mailto:`, social links                                         | `whatsapp_click` also fires for WhatsApp — same interaction, two names |
| `file_download`              | None on the static site (PDFs are not linked directly)                          | None                                                                   |
| `form_start` / `form_submit` | The care-assistant question box only                                            | None; the site never reads the text                                    |
| `video_*`                    | The hero film, if played                                                        | None                                                                   |

**Clicks to `www.mariyasnaturals.com` are not counted by enhanced measurement** —
GA4 suppresses outbound clicks to domains in the stream's cross-domain list. That
is exactly why the site sends `outbound_product_click` and
`outbound_store_click` itself. So the duplication risk is limited to WhatsApp,
email and social links, where the automatic event is a different event name with
no product data.

### Recommendation

**Keep enhanced measurement as it is and do not add any automatic event to the
key events list.** Reasons:

- The store depends on the same switches. Turning "Outbound clicks" off to tidy
  the `.in` reports would remove the store's own outbound measurement — a shared
  change with an impact outside this release, and one this brief forbids.
- The overlap that remains is separable in reporting: WhatsApp interest is
  `whatsapp_click` (with `page_language`, `page_path`); the automatic `click`
  event carries no product or language parameter. Use the named events and
  ignore `click` where they overlap.
- Nothing here needs to change for the numbers in §8 to be computed correctly.

If the owner later decides the overlap is not acceptable, the switch to flip is
"Outbound clicks" in the shared stream, and it must be planned as a `.com`
change too — an owner action, not a static-site action. The same applies to
"Form interactions" (the care assistant's question box: the site never reads the
text, and GA4 would not collect it, but a `form_start` for a private question has
no value).

### Retention

GA4 standard properties default to **two months** for event data; longer periods
(14 months, for example) are an option the owner may choose. The default was
**not** changed in this round — this brief cannot change a shared property
setting, and the notice states the default while noting that a longer period could
be configured, so it stays true either way.

### Advertising signals

Leave Google Signals and Ads personalisation off. The site denies
`ad_storage`, `ad_user_data` and `ad_personalization` unconditionally, so
enabling them would produce empty audiences and contradict the notice.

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
6. **Withdrawal**: accept, then use "Cookie settings" → "No, thank you". Confirm
   `_ga`/`_ga_<container>` are gone from the browser's cookies, that later clicks
   do not arrive as events in Realtime, and note what the tag does report: the
   script stays loaded by design, so a consent-state update may still be visible
   in DebugView. Record what you observe rather than assuming silence — the
   privacy notice is worded for "denied and stopped", not "never contacted".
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

| Question                                            | Where                                                                                                                                                                                  |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organic sessions on `.in`                           | Reports → Acquisition → Traffic acquisition, filter `hostname = mariyasnaturals.in`, `Session default channel group = Organic Search`                                                  |
| New organic users                                   | same report, `New users` metric                                                                                                                                                        |
| Product views                                       | Explore: dimension `page_path`, metric `eventCount`, filter `eventName = product_view`                                                                                                 |
| Outbound purchasing clicks                          | filter `eventName = outbound_product_click`                                                                                                                                            |
| Outbound product click rate                         | **`outbound_product_click` ÷ eligible product views × 100**, per `page_path`. See the definition below — the denominator is not "all page views".                                      |
| Clicks by product                                   | dimension `Product SKU` (custom)                                                                                                                                                       |
| Clicks by language                                  | dimension `Page language` (custom)                                                                                                                                                     |
| Clicks by landing page                              | dimension `Landing page` (standard), filter `eventName = outbound_product_click`                                                                                                       |
| WhatsApp clicks                                     | filter `eventName = whatsapp_click`                                                                                                                                                    |
| Sessions that start on `.in` and continue on `.com` | Explore with a **session segment**: `hostname = mariyasnaturals.in` AND `eventName = outbound_product_click`; compare with sessions whose `hostname = www.mariyasnaturals.com`         |
| Purchases attributable to the `.in` journey         | see the caveat below                                                                                                                                                                   |
| Unique purchasing users                             | `Total users` metric in the same exploration, segmented on the purchase event — one row per user, not per event                                                                        |
| Ecommerce revenue                                   | Monetisation → Ecommerce purchases (must be sent by the store)                                                                                                                         |
| Order conversion rate                               | `conversions ÷ sessions` when the question is session-scoped; for a **user-level** conversion rate use **unique users with a purchase ÷ unique eligible users** in the same date range |

### How the outbound product click rate is defined

`outbound_product_click` fires wherever a purchase CTA exists. `product_view`
fires only on a product page. Dividing one total by the other mixes two
populations, and on a launch week the home page can push the ratio above 100%.
State the scope every time:

| Click origin                                             | Numerator             | Denominator (same scope, same date range)    |
| -------------------------------------------------------- | --------------------- | -------------------------------------------- |
| The product page's own "View Current Price & Buy Online" | that page's clicks    | that page's `product_view` count             |
| Home, catalogue, Ritual Finder, care-assistant links     | clicks from that path | `page_view` for that path (a click per view) |

Rules that follow from this:

- Never add clicks from mixed origins into one numerator and divide by
  `product_view`.
- Never divide a click count by a session count and call it a click-through
  rate; sessions are not views of the page carrying the link.
- A rate over 100% means the scope is wrong, not that visitors clicked twice.
- The rate measures interest in the store, not purchases. It is not a
  conversion rate and must not be reported as one.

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
